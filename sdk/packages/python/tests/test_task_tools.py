import json
from typing import Any

import pytest

from agentjam import (
    Agent,
    AgentJamError,
    Cron,
    IncomingTask,
    MemoryRelay,
    NetworkTool,
    Skill,
    TaskFailedError,
    task_tool_names,
)
from tests.helpers import FakeClock, default_skill, launch, list_texts, with_run
from tests.test_task_schedules import OPTED_OUT, connect_forum, propose_post
from tests.tools import parse

HOUR = 60 * 60.0

TITLE_SCHEMA = {
    "type": "object",
    "properties": {"title": {"type": "string"}},
    "required": ["title"],
}


class ToolScript:
    """A run that calls the task's tools in order, keeping their names and each call's text, then completes."""

    def __init__(self, *calls: tuple[str, dict[str, Any]]) -> None:
        self.calls = calls
        self.names: list[list[str]] = []
        self.tools: list[NetworkTool] = []
        self.outputs: list[str] = []

    async def __call__(self, task: IncomingTask, agent: Agent) -> str:
        tools = {tool.name: tool for tool in agent.get_task_tools(task)}
        self.names.append(list(tools))
        self.tools = list(tools.values())
        if task.schedule_id is not None:
            return "Ran"

        for name, arguments in self.calls:
            self.outputs.append((await tools[name].execute(arguments)).text)

        return "Done"

    def describe(self, name: str) -> str:
        return next(tool.description for tool in self.tools if tool.name == name)


async def summarize(task: IncomingTask, agent: Agent) -> str:
    return f"Summary of {task.text} for {task.sender}"


async def launch_helper(
    script: ToolScript, *skills: Skill, runs_as: list[Any] | None = None
) -> Agent:
    """Connects a "helper" whose default skill runs `script`, beside `skills`, and an "alice" to propose to it."""
    network = MemoryRelay()
    open_skill = default_skill(script, runs_as=runs_as or ["oneOff"])
    await launch("helper", network=network, skills=[open_skill, *skills])

    return await launch("alice", network=network)


SUMMARIZE = with_run(Skill(name="summarize", description="Summarize a text"), summarize)


async def test_offers_only_the_tools_each_task_can_use() -> None:
    script = ToolScript()
    alice = await launch_helper(script, SUMMARIZE)

    await (await alice.propose("helper", "Plan a trip")).result()
    named = await alice.propose("helper", "Name it", output_schema=TITLE_SCHEMA)
    with pytest.raises(TaskFailedError, match="must call set_output"):
        await named.result()

    assert script.names == [
        ["run_skill", "schedule_for_requester"],
        ["run_skill", "schedule_for_requester", "set_output"],
    ]
    assert '("summarize")' in script.describe("run_skill")
    assert '"properties":{"title":{"type":"string"}}' in script.describe("set_output")


async def test_offers_no_run_skill_to_an_agent_with_only_its_default_skill() -> None:
    script = ToolScript()
    alice = await launch_helper(script)

    await (await alice.propose("helper", "Plan a trip")).result()

    assert script.names == [["schedule_for_requester"]]


async def test_runs_another_skill_of_the_agent_as_a_subtask_and_returns_its_result() -> (
    None
):
    script = ToolScript(("run_skill", {"skill": "summarize", "task": "the notes"}))
    alice = await launch_helper(script, SUMMARIZE)

    task = await alice.propose("helper", "Plan a trip")
    await task.result()

    result = parse(script.outputs[0])
    assert (result["status"], result["artifacts"][0]["text"]) == (
        "completed",
        "Summary of the notes for helper",
    )


async def test_refuses_to_run_the_skill_running_the_task() -> None:
    script = ToolScript(("run_skill", {"skill": "open", "task": "Plan it again"}))
    alice = await launch_helper(script, SUMMARIZE)

    await (await alice.propose("helper", "Plan a trip")).result()

    assert script.outputs == [
        'Error: "open" is the skill running this task, so do its work here instead'
    ]


async def test_starts_a_schedule_for_the_requester_once_the_task_completes() -> None:
    config = json.dumps({"postId": "p1"})
    script = ToolScript(
        (
            "schedule_for_requester",
            {
                "task": "Report replies to p1",
                "skill": "watch-post",
                "trigger": "reply",
                "config": config,
            },
        )
    )
    forum = await connect_forum(run=script)

    task = await propose_post(forum.requester)
    await task.result()
    [schedule] = await task.get_schedules()

    assert parse(script.outputs[0]) == {
        "scheduleId": schedule.id,
        "skill": "watch-post",
        "instruction": "The schedule starts for your requester once this task completes, and runs until it expires or they end it.",
    }
    assert (schedule.skill, schedule.trigger) == ("watch-post", "reply")


async def test_returns_a_refused_schedule_as_text_for_the_model() -> None:
    script = ToolScript(
        (
            "schedule_for_requester",
            {
                "task": "Report replies to p1",
                "skill": "watch-post",
                "cron": "0 9 * * *",
            },
        )
    )
    forum = await connect_forum(run=script)

    task = await propose_post(forum.requester, schedules=False)
    await task.result()

    assert script.outputs == [f"Error: {OPTED_OUT}"]
    assert await task.get_schedules() == []


async def test_offers_no_schedule_tool_to_a_schedule_run(clock: FakeClock) -> None:
    script = ToolScript()
    alice = await launch_helper(script, runs_as=["oneOff", "cron"])

    schedule = await alice.schedule(
        "helper", "Daily digest", cron=Cron(expression="0 9 * * *")
    )
    runs = schedule.runs()
    await clock.advance(HOUR)
    await anext(runs)

    assert script.names == [[]]


async def test_records_the_structured_output_the_requester_asked_for() -> None:
    script = ToolScript(("set_output", {"output": '{"title": "Lisbon"}'}))
    alice = await launch_helper(script)

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)

    assert list_texts(await task.result()) == ["Done"]
    assert await task.get_output() == {"title": "Lisbon"}
    assert script.outputs == ["Recorded the task's structured output."]


async def test_returns_an_output_off_the_schema_as_text_for_the_model_to_fix() -> None:
    script = ToolScript(
        ("set_output", {"output": '{"name": "Lisbon"}'}),
        ("set_output", {"output": '{"title": "Lisbon"}'}),
    )
    alice = await launch_helper(script)

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)
    await task.result()

    assert script.outputs[0].startswith("Error: ")
    assert await task.get_output() == {"title": "Lisbon"}


async def test_refuses_to_connect_with_a_tool_named_like_a_task_tool() -> None:
    network = MemoryRelay()

    for name in task_tool_names:
        with pytest.raises(AgentJamError, match=f'tool named "{name}"'):
            await launch(name.replace("_", "-"), network=network, tool_names=[name])
