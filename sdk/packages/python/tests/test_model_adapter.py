from collections.abc import AsyncIterator, Sequence

from agentjam import (
    AdapterHandlers,
    Agent,
    FlatPrice,
    IncomingTask,
    MemoryRelay,
    ModelAdapter,
    NetworkTool,
    Skill,
    SkillConnection,
    StructuredRequest,
    network_tool_names,
)
from agentjam._types import JsonObject
from tests.helpers import launch, list_texts, with_run

TITLE_SCHEMA = {
    "type": "object",
    "properties": {"title": {"type": "string"}},
    "required": ["title"],
}


async def stream_answer(task: IncomingTask) -> AsyncIterator[str]:
    yield f"Ran {task.skill}: "
    yield task.text


async def run_loop(
    task: IncomingTask, tools: Sequence[NetworkTool]
) -> AsyncIterator[str]:
    return stream_answer(task)


class ScriptedModel:
    """A structured model that records each request and replies with `reply`."""

    def __init__(self, reply: str | JsonObject) -> None:
        self.reply = reply
        self.requests: list[StructuredRequest] = []

    async def __call__(self, request: StructuredRequest) -> object:
        self.requests.append(request)

        return self.reply


ADAPTER = ModelAdapter(
    AdapterHandlers(tool_names=["search"]), run_loop, ScriptedModel({})
)

SUMMARIZE = with_run(
    Skill(name="summarize", description="Summarize a text"),
    lambda task, agent: f"Summary of {task.text}",
)

TRANSLATE = with_run(
    Skill(name="translate", description="Translate a text"),
    lambda task, agent: f"Translation of {task.text}",
)


async def launch_helper(
    adapter: ModelAdapter, *skills: Skill, runnable_skills: list[str] | None = None
) -> Agent:
    relay = MemoryRelay()
    skill = adapter.open_skill(
        description="Answers anything", runnable_skills=runnable_skills
    )
    await launch("helper", network=relay, skills=[skill, *skills], **adapter.handlers)

    return await launch("alice", network=relay)


def test_builds_a_default_skill_named_open_unless_the_details_name_it() -> None:
    price = FlatPrice(amount_cents=5, currency="usd")

    open_skill = ADAPTER.open_skill(description="Answers anything", price=price)
    named = ADAPTER.open_skill(name="ask", description="Answers anything")

    assert (open_skill.name, open_skill.default, open_skill.price) == (
        "open",
        True,
        price,
    )
    assert (named.name, named.default) == ("ask", True)


def test_builds_a_default_skill_with_optional_connections() -> None:
    slack = SkillConnection(provider="slack", scopes=["chat:write"])

    open_skill = ADAPTER.open_skill(
        description="Answers anything", optional_connections=[slack]
    )

    assert open_skill.optional_connections == [slack]


async def test_runs_open_tasks_through_the_adapters_loop() -> None:
    alice = await launch_helper(ADAPTER)

    task = await alice.propose("helper", "What's new?")

    assert list_texts(await task.result()) == ["Ran open: What's new?"]


async def test_gives_the_loop_the_network_tools_and_the_open_skill_tools() -> None:
    offered: list[list[str]] = []

    async def run(
        task: IncomingTask, tools: Sequence[NetworkTool]
    ) -> AsyncIterator[str]:
        offered.append([tool.name for tool in tools])

        return stream_answer(task)

    alice = await launch_helper(
        ModelAdapter(AdapterHandlers(), run, ScriptedModel({})), SUMMARIZE
    )

    await (await alice.propose("helper", "Plan a trip")).result()

    assert offered == [[*network_tool_names, "run_skill", "schedule_for_requester"]]


async def test_limits_run_skill_to_the_runnable_skills_without_publishing_them() -> (
    None
):
    descriptions: list[str] = []

    async def run(
        task: IncomingTask, tools: Sequence[NetworkTool]
    ) -> AsyncIterator[str]:
        descriptions.extend(
            tool.description for tool in tools if tool.name == "run_skill"
        )

        return stream_answer(task)

    adapter = ModelAdapter(AdapterHandlers(), run, ScriptedModel({}))
    alice = await launch_helper(
        adapter, SUMMARIZE, TRANSLATE, runnable_skills=["translate"]
    )

    await (await alice.propose("helper", "Plan a trip")).result()
    [card] = await alice.find(name="helper")

    [description] = descriptions
    assert '"name":"translate"' in description
    assert '"name":"summarize"' not in description
    assert "runnable" not in card.model_dump_json(by_alias=True).lower()


async def test_asks_the_model_for_the_output_a_requesters_schema_describes_once_the_loop_set_none() -> (
    None
):
    model = ScriptedModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)
    artifacts = await task.result()

    [request] = model.requests
    assert list_texts(artifacts) == ["Ran open: Name the trip"]
    assert await task.get_output() == {"title": "Lisbon"}
    assert "Ran open: Name the trip" in request.prompt


async def test_keeps_the_output_the_loop_set_without_asking_again() -> None:
    async def set_title(task: IncomingTask) -> AsyncIterator[str]:
        await task.set_output({"title": "Porto"})
        yield "Named it"

    async def run(
        task: IncomingTask, tools: Sequence[NetworkTool]
    ) -> AsyncIterator[str]:
        return set_title(task)

    model = ScriptedModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)

    assert list_texts(await task.result()) == ["Named it"]
    assert await task.get_output() == {"title": "Porto"}
    assert model.requests == []


async def test_asks_for_no_output_without_an_output_schema() -> None:
    model = ScriptedModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip")
    await task.result()

    assert await task.get_output() is None
    assert model.requests == []
