import json
from collections.abc import AsyncIterator

import pytest

from agentjam import (
    AdapterHandlers,
    Agent,
    FlatPrice,
    IncomingTask,
    MemoryRelay,
    ModelAdapter,
    SkillConnection,
    StructuredRequest,
    TaskFailedError,
)
from agentjam._types import JsonObject
from tests.helpers import launch, list_texts

TITLE_SCHEMA = {
    "type": "object",
    "properties": {"title": {"type": "string"}},
    "required": ["title"],
}


async def stream_answer(task: IncomingTask, agent: Agent) -> AsyncIterator[str]:
    yield f"{agent.name} ran {task.skill}: "
    yield task.text


async def run_loop(task: IncomingTask, agent: Agent) -> AsyncIterator[str]:
    return stream_answer(task, agent)


class StructuredModel:
    """A structured call that records each request and replies with `reply`."""

    def __init__(self, reply: str | JsonObject) -> None:
        self.reply = reply
        self.requests: list[StructuredRequest] = []

    async def __call__(self, request: StructuredRequest) -> str | JsonObject:
        self.requests.append(request)

        return self.reply


ADAPTER = ModelAdapter(
    AdapterHandlers(tool_names=["search"]), run_loop, StructuredModel({})
)


async def launch_helper(adapter: ModelAdapter) -> Agent:
    relay = MemoryRelay()
    skill = adapter.open_skill(description="Answers anything")
    await launch("helper", network=relay, skills=[skill], **adapter.handlers)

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
    relay = MemoryRelay()
    skill = ADAPTER.open_skill(description="Answers anything", summary="Answers")
    await launch("helper", network=relay, skills=[skill], **ADAPTER.handlers)
    alice = await launch("alice", network=relay)

    task = await alice.propose("helper", "What's new?")

    assert list_texts(await task.result()) == ["helper ran open: What's new?"]


async def test_asks_the_model_for_the_output_a_requesters_schema_describes_once_the_loop_set_none() -> (
    None
):
    model = StructuredModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)
    artifacts = await task.result()

    [request] = model.requests
    assert list_texts(artifacts) == ["helper ran open: Name the trip"]
    assert await task.get_output() == {"title": "Lisbon"}
    assert (request.schema, request.name) == (TITLE_SCHEMA, "output")
    assert request.prompt == (
        f"<task>{json.dumps('Name the trip')}</task>\n"
        f"<answer>{json.dumps('helper ran open: Name the trip')}</answer>"
    )


async def test_parses_a_structured_reply_the_model_gave_as_json_text() -> None:
    model = StructuredModel('{"title": "Lisbon"}')
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)
    await task.result()

    assert await task.get_output() == {"title": "Lisbon"}


async def test_keeps_the_output_the_loop_set_without_asking_again() -> None:
    async def set_title(task: IncomingTask, agent: Agent) -> AsyncIterator[str]:
        await task.set_output({"title": "Porto"})
        yield "Named it"

    async def run(task: IncomingTask, agent: Agent) -> AsyncIterator[str]:
        return set_title(task, agent)

    model = StructuredModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)

    assert list_texts(await task.result()) == ["Named it"]
    assert await task.get_output() == {"title": "Porto"}
    assert model.requests == []


async def test_asks_for_no_output_without_an_output_schema() -> None:
    model = StructuredModel({"title": "Lisbon"})
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip")
    await task.result()

    assert await task.get_output() is None
    assert model.requests == []


async def test_fails_the_task_when_the_structured_reply_isnt_a_json_object() -> None:
    model = StructuredModel("[1, 2]")
    alice = await launch_helper(ModelAdapter(AdapterHandlers(), run_loop, model))

    task = await alice.propose("helper", "Name the trip", output_schema=TITLE_SCHEMA)

    with pytest.raises(TaskFailedError, match="isn't a JSON object"):
        await task.result()
