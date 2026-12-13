import json

import pytest

from agentjam import (
    Agent,
    AgentJamError,
    IncomingTask,
    MemoryRelay,
    StructuredRequest,
    TaskFailedError,
    set_structured_output,
)
from agentjam._types import JsonObject
from tests.helpers import default_skill, launch

TITLE_SCHEMA = {
    "type": "object",
    "properties": {"title": {"type": "string"}},
    "required": ["title"],
}


class ScriptedModel:
    """A structured model that records each request and replies with `reply`."""

    def __init__(self, reply: object) -> None:
        self.reply = reply
        self.requests: list[StructuredRequest] = []

    async def __call__(self, request: StructuredRequest) -> object:
        self.requests.append(request)

        return self.reply


class Namer:
    """A run that sets the task's structured output from its answer, keeping what each call returned or raised."""

    def __init__(self, model: ScriptedModel) -> None:
        self.model = model
        self.results: list[JsonObject | str | None] = []

    async def __call__(self, task: IncomingTask, agent: Agent) -> str:
        try:
            output = await set_structured_output(task, "Lisbon it is", self.model)
            self.results.append(output)
        except AgentJamError as error:
            self.results.append(str(error))

        return "Lisbon it is"


async def launch_namer(namer: Namer) -> Agent:
    """Connects a "namer" whose default skill runs `namer`, and an "alice" to propose to it."""
    network = MemoryRelay()
    await launch("namer", network=network, skills=[default_skill(namer)])

    return await launch("alice", network=network)


async def test_sets_and_returns_the_output_the_model_draws_from_the_answer() -> None:
    model = ScriptedModel({"title": "Lisbon"})
    namer = Namer(model)
    alice = await launch_namer(namer)

    task = await alice.propose("namer", "Name the trip", output_schema=TITLE_SCHEMA)
    await task.result()

    [request] = model.requests
    assert namer.results == [{"title": "Lisbon"}]
    assert await task.get_output() == {"title": "Lisbon"}
    assert request.prompt == (
        f"<task>{json.dumps('Name the trip')}</task>\n"
        f"<answer>{json.dumps('Lisbon it is')}</answer>"
    )
    assert (request.schema, request.name, request.is_strict) == (
        TITLE_SCHEMA,
        "output",
        False,
    )
    assert request.system.startswith("You turn the answer an agent gave to a task")


async def test_parses_a_reply_the_model_gave_as_json_text() -> None:
    alice = await launch_namer(Namer(ScriptedModel('{"title": "Lisbon"}')))

    task = await alice.propose("namer", "Name the trip", output_schema=TITLE_SCHEMA)
    await task.result()

    assert await task.get_output() == {"title": "Lisbon"}


async def test_returns_none_without_asking_the_model_when_the_task_has_no_schema() -> (
    None
):
    model = ScriptedModel({"title": "Lisbon"})
    namer = Namer(model)
    alice = await launch_namer(namer)

    await (await alice.propose("namer", "Name the trip")).result()

    assert namer.results == [None]
    assert model.requests == []


@pytest.mark.parametrize("reply", ["Lisbon", "[1, 2]", ["Lisbon"]])
async def test_refuses_a_reply_that_isnt_a_json_object(reply: object) -> None:
    namer = Namer(ScriptedModel(reply))
    alice = await launch_namer(namer)

    task = await alice.propose("namer", "Name the trip", output_schema=TITLE_SCHEMA)
    with pytest.raises(TaskFailedError):
        await task.result()

    assert namer.results == ["The model's structured output isn't a JSON object"]
