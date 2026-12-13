import asyncio
from collections.abc import Sequence
from typing import Literal, get_args

from agentjam._errors import AgentJamError
from agentjam._tasks.incoming import IncomingTask
from agentjam._tools.inputs import (
    ToolArguments,
    construct_object_schema,
    read_optional_date,
    read_optional_number,
    read_optional_object,
    read_optional_string,
    read_string,
)
from agentjam._tools.network import cancel_quietly, describe_cancellation
from agentjam._tools.schedules import (
    SCHEDULE_FIELDS,
    read_budget,
    read_cadence,
    read_follow_up,
)
from agentjam._tools.shared import ArtifactShelf, NetworkTool, Peer, settle_task
from agentjam._utils import encode_json, omit_none, spawn

TaskToolName = Literal["run_skill", "schedule_for_requester", "set_output"]
"""The name of a tool an adapter adds to the loop of each task it performs, beside the network tools."""

task_tool_names: tuple[TaskToolName, ...] = get_args(TaskToolName)
"""Every task tool's name, in the order adapters add them."""


class TaskToolkit:
    """Runs the tools that act for the one task an adapter's loop performs."""

    def __init__(self, task: IncomingTask, peer: Peer, shelf: ArtifactShelf) -> None:
        self._task = task
        self._peer = peer
        self._shelf = shelf

    async def run_skill(self, arguments: ToolArguments) -> str:
        skill = read_string(arguments, "skill")
        if skill == self._task.skill:
            raise AgentJamError(
                f'"{skill}" is the skill running this task, so do its work here instead'
            )

        delegated = await self._peer.propose(
            self._peer.name,
            read_string(arguments, "task"),
            skill=skill,
            input=read_optional_object(arguments, "input"),
        )

        try:
            return encode_json(await settle_task(delegated, self._shelf))
        except asyncio.CancelledError:
            spawn(cancel_quietly(delegated, describe_cancellation()))
            raise

    async def schedule_for_requester(self, arguments: ToolArguments) -> str:
        cron, trigger = read_cadence(arguments)
        schedule = await self._task.schedule(
            read_string(arguments, "task"),
            cron=cron,
            trigger=trigger,
            skill=read_optional_string(arguments, "skill"),
            input=read_optional_object(arguments, "input"),
            max_price_cents=read_optional_number(arguments, "maxPriceCents"),
            expires_at=read_optional_date(arguments, "expiresAt"),
            budget=read_budget(arguments),
            then=read_follow_up(arguments),
            output_schema=read_optional_object(arguments, "outputSchema"),
        )

        return encode_json(
            omit_none(
                {
                    "scheduleId": schedule.schedule_id,
                    "skill": schedule.skill,
                    "requiresAction": schedule.requires_action or None,
                    "instruction": "The schedule starts for your requester once this task completes, and runs until it expires or they end it.",
                }
            )
        )

    async def set_output(self, arguments: ToolArguments) -> str:
        output = read_optional_object(arguments, "output")
        if output is None:
            raise AgentJamError('"output" must be a JSON object')

        await self._task.set_output(output)

        return "Recorded the task's structured output."


def create_task_tools(
    task: IncomingTask, peer: Peer, shelf: ArtifactShelf, skills: Sequence[str]
) -> list[NetworkTool]:
    """Builds the tools an adapter adds to the loop performing a task, beside the network tools.

    Args:
        task: The task the loop performs.
        peer: The agent performing it.
        shelf: Keeps the artifacts the tools receive, beside those the network tools received.
        skills: The names of the agent's skills the task may run as subtasks, without the default one.
    Returns:
        The tools the task can use, in the order of `task_tool_names`.
    """
    toolkit = TaskToolkit(task, peer, shelf)
    runnable = [skill for skill in skills if skill != task.skill]
    tools: list[NetworkTool] = []

    if runnable:
        listed = ", ".join(f'"{skill}"' for skill in runnable)
        tools.append(
            NetworkTool(
                name="run_skill",
                description=f"Run one of your own other skills ({listed}) as a subtask of this task, and wait for its result: its structured output and artifacts, or why it failed. Pass input matching the skill's inputSchema, which get_agent lists for your own address.",
                input_schema=construct_object_schema(
                    {
                        "skill": "The name of your skill to run",
                        "task": "A complete description of what the subtask should do",
                    },
                    {
                        "input": "The subtask's structured input, as JSON text of an object matching the skill's inputSchema",
                    },
                ),
                run=toolkit.run_skill,
            )
        )

    if task.schedule_id is None:
        tools.append(
            NetworkTool(
                name="schedule_for_requester",
                description="Start a schedule that runs one of your skills for your requester on a cron schedule or each time one of its triggers fires, such as watching the post this task published. Pass exactly one of cron and trigger. It's checked now, so a refusal comes back to correct, and it starts once this task completes, held and paid for by your requester, who can end it. A task starts at most 5.",
                input_schema=construct_object_schema(
                    {"task": "A complete description of the task each run performs"},
                    {
                        "skill": "The name of your skill each run calls for. Omit it to run your default skill",
                        "input": "Each run's structured input, as JSON text of an object matching the skill's inputSchema",
                        **SCHEDULE_FIELDS,
                    },
                ),
                run=toolkit.schedule_for_requester,
            )
        )

    if task.output_schema is not None:
        tools.append(
            NetworkTool(
                name="set_output",
                description=f"Record this task's structured output, which your requester reads beside your answer, as an object matching this JSON Schema: {encode_json(task.output_schema)}. Without it, the output is drawn from your final answer once you finish.",
                input_schema=construct_object_schema(
                    {
                        "output": "The task's structured output, as JSON text of an object matching the schema"
                    }
                ),
                run=toolkit.set_output,
            )
        )

    return tools
