import re
from typing import Literal

import pytest
from pydantic import BaseModel

from agentjam import (
    Agent,
    AgentJamError,
    Cron,
    IncomingTask,
    InvalidInputError,
    JsonObject,
    JsonSchema,
    MemoryRelay,
    Proposal,
    Skill,
    SkillContext,
    TaskFailedError,
    Verdict,
    accept,
)
from agentjam._protocol import ProposeEnvelope, RecurEnvelope
from tests.helpers import (
    Run,
    default_skill,
    launch,
    start_first_runs_right_away,
    with_run,
)

LABEL_SCHEMA: JsonSchema = {
    "type": "object",
    "properties": {"label": {"type": "string"}},
    "required": ["label"],
}

DAILY = Cron(expression="0 9 * * *")


class Label(BaseModel):
    label: Literal["urgent", "later"]


CLASSIFY = Skill(name="classify", description="Classifies an email", output=Label)


async def launch_worker(run: Run, proposals: list[Proposal] | None = None) -> Agent:
    """Connects a "worker" with an open skill and a "classify" skill both running `run`, returning "alice"."""
    relay = MemoryRelay()

    def record(proposal: Proposal, context: SkillContext) -> Verdict:
        if proposals is not None:
            proposals.append(proposal)

        return accept()

    await launch(
        "worker",
        network=relay,
        skills=[default_skill(run), with_run(CLASSIFY, run)],
        on_proposal=record,
    )

    return await launch("alice", network=relay)


async def set_label(task: IncomingTask, agent: Agent) -> str:
    await task.set_output({"label": "urgent"})

    return "Labeled"


async def test_hands_the_proposal_and_task_the_requesters_schema_and_the_requester_its_output() -> (
    None
):
    proposals: list[Proposal] = []
    schemas: list[JsonSchema | None] = []

    async def label(task: IncomingTask, agent: Agent) -> str:
        schemas.append(task.output_schema)

        return await set_label(task, agent)

    alice = await launch_worker(label, proposals)

    task = await alice.propose("worker", "Label it", output_schema=LABEL_SCHEMA)

    assert await task.get_output() == {"label": "urgent"}
    assert [proposal.output_schema for proposal in proposals] == [LABEL_SCHEMA]
    assert schemas == [LABEL_SCHEMA]


async def test_falls_back_to_the_skills_own_output_schema() -> None:
    proposals: list[Proposal] = []
    schemas: list[JsonSchema | None] = []

    async def label(task: IncomingTask, agent: Agent) -> str:
        schemas.append(task.output_schema)

        return await set_label(task, agent)

    alice = await launch_worker(label, proposals)

    task = await alice.propose("worker", "Classify it", skill="classify")

    assert await task.get_output(CLASSIFY) == Label(label="urgent")
    assert proposals[0].output_schema is not None
    assert proposals[0].output_schema["properties"]["label"]["enum"] == [
        "urgent",
        "later",
    ]
    assert schemas == [proposals[0].output_schema]


async def test_has_no_output_schema_when_neither_the_requester_nor_the_skill_set_one() -> (
    None
):
    proposals: list[Proposal] = []
    schemas: list[JsonSchema | None] = []

    def record(task: IncomingTask, agent: Agent) -> str:
        schemas.append(task.output_schema)

        return "Done"

    alice = await launch_worker(record, proposals)

    task = await alice.propose("worker", "Do it")
    await task.result()

    assert [proposal.output_schema for proposal in proposals] == [None]
    assert schemas == [None]


@pytest.mark.parametrize(
    ("skill", "output", "problem"),
    [
        (
            None,
            {"label": 3},
            "Output for the task doesn't match its requester's schema: output/label must be string",
        ),
        (
            "classify",
            {"label": "spam"},
            'Output for the "classify" skill doesn\'t match its schema: output/label must be equal to one of the allowed values',
        ),
    ],
)
async def test_set_output_refuses_a_value_its_task_schema_doesnt_match(
    skill: str | None, output: JsonObject, problem: str
) -> None:
    refusals: list[AgentJamError] = []

    async def label(task: IncomingTask, agent: Agent) -> None:
        try:
            await task.set_output(output)
        except AgentJamError as error:
            refusals.append(error)
            raise

    alice = await launch_worker(label)

    task = await alice.propose(
        "worker",
        "Label it",
        skill=skill,
        output_schema=None if skill else LABEL_SCHEMA,
    )

    with pytest.raises(TaskFailedError, match=f"^{re.escape(problem)}$"):
        await task.result()

    assert [str(error) for error in refusals] == [problem]


async def test_set_output_refuses_a_value_for_a_task_without_an_output_schema() -> None:
    alice = await launch_worker(set_label)

    task = await alice.propose("worker", "Label it")

    with pytest.raises(
        TaskFailedError,
        match=r"^The task has no output schema, so it can't set output$",
    ):
        await task.result()


async def test_fails_a_task_that_completes_without_the_output_its_requester_asked_for() -> (
    None
):
    alice = await launch_worker(lambda task, agent: "Done")

    task = await alice.propose("worker", "Label it", output_schema=LABEL_SCHEMA)

    with pytest.raises(
        TaskFailedError,
        match=r"^The requester set an output schema, so the task must call set_output\(\) before it completes$",
    ):
        await task.result()


async def test_refuses_an_output_schema_for_a_skill_with_its_own() -> None:
    alice = await launch_worker(set_label)

    with pytest.raises(AgentJamError) as refused:
        await alice.propose(
            "worker", "Classify it", skill="classify", output_schema=LABEL_SCHEMA
        )

    assert type(refused.value) is AgentJamError
    assert str(refused.value) == 'The "classify" skill has its own output schema'


@pytest.mark.parametrize(
    ("schema", "problem"),
    [
        ({"type": "string"}, 'The output schema must have the root type "object"'),
        (
            {"type": "object", "properties": {"label": {"type": 5}}},
            "The output schema isn't valid JSON Schema: ",
        ),
    ],
)
async def test_refuses_an_output_schema_that_isnt_a_valid_object_schema(
    schema: JsonSchema, problem: str
) -> None:
    alice = await launch_worker(set_label)

    with pytest.raises(InvalidInputError) as proposed:
        await alice.propose("worker", "Label it", output_schema=schema)

    with pytest.raises(InvalidInputError) as scheduled:
        await alice.schedule("worker", "Label it", cron=DAILY, output_schema=schema)

    assert proposed.value.agent == "worker"
    assert str(proposed.value).startswith(problem)
    assert str(scheduled.value).startswith(problem)


async def test_hands_each_run_of_a_schedule_its_requesters_output_schema() -> None:
    start_first_runs_right_away()
    schemas: list[JsonSchema | None] = []

    async def label(task: IncomingTask, agent: Agent) -> str:
        schemas.append(task.output_schema)

        return await set_label(task, agent)

    alice = await launch_worker(label)

    schedule = await alice.schedule(
        "worker", "Label each email", cron=DAILY, output_schema=LABEL_SCHEMA
    )
    run = await anext(aiter(schedule.runs()))

    assert await run.get_output() == {"label": "urgent"}
    assert schemas == [LABEL_SCHEMA]


def test_sends_the_output_schema_on_proposals_and_runs_as_output_schema() -> None:
    proposal = ProposeEnvelope(
        id="p", to="worker", text="Label it", output_schema=LABEL_SCHEMA
    )
    run = RecurEnvelope(
        id="r",
        to="worker",
        schedule_id="s",
        task_id="s:1",
        run=1,
        text="Label it",
        output_schema=LABEL_SCHEMA,
    )

    assert proposal.to_wire()["outputSchema"] == LABEL_SCHEMA
    assert run.to_wire()["outputSchema"] == LABEL_SCHEMA
