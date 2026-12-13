from dataclasses import replace

import pytest
from pydantic import BaseModel

from agentjam import (
    AgentJamError,
    AttachmentMatch,
    AttachmentRequirement,
    AttachmentRequirements,
    IncomingTask,
    MemoryRelay,
    ProfileUpdate,
    Skill,
    SkillCard,
    SkillContext,
    SkillRequiredError,
    TaskRejectedError,
    connect,
    create,
)
from agentjam._protocol import ProposeEnvelope
from agentjam._skill_checks import assert_skill_cards, find_proposed_skill
from tests.helpers import ManualRelay, deliver_soon, launch, list_texts

OPEN = Skill(
    name="open",
    description="Answers any question. Keeps it short.",
    summary="Answers questions",
    default=True,
    perform=lambda task, context: f"{task.skill}: {task.text}",
)

TRANSLATE = Skill(
    name="translate",
    description="Translates text to French. Fast.",
    perform=lambda task, context: "Bonjour",
)

ATTACHMENTS = AttachmentRequirements(
    must_include={
        "brief": AttachmentRequirement(
            description="The brief", any_of=[AttachmentMatch(extension=".pdf")]
        )
    }
)


class Topic(BaseModel):
    topic: str


class OptionalTopic(BaseModel):
    topic: str | None = None


def construct_card(name: str, **fields: object) -> SkillCard:
    return SkillCard.model_validate(
        {"name": name, "description": f"The {name} skill", **fields}
    )


@pytest.mark.parametrize(
    ("skills", "problem"),
    [
        (
            [construct_card("a", default=True), construct_card("b", default=True)],
            'An agent has at most one default skill, but "a", "b" each set default',
        ),
        (
            [construct_card("a", default=True, visibility="private")],
            'The "a" skill is private, so it can\'t be the default skill',
        ),
        (
            [
                construct_card(
                    "a",
                    default=True,
                    inputSchema={
                        "type": "object",
                        "properties": {"topic": {"type": "string"}},
                        "required": ["topic"],
                    },
                )
            ],
            'The "a" skill is the default skill, so its input schema must accept {}',
        ),
        (
            [construct_card("a", default=True, attachments=ATTACHMENTS)],
            'The "a" skill is the default skill, so it can\'t require attachments',
        ),
        (
            [construct_card("a", summary="")],
            'The "a" skill\'s summary must be 1 to 200 characters',
        ),
        (
            [construct_card("a", summary="x" * 201)],
            'The "a" skill\'s summary must be 1 to 200 characters',
        ),
    ],
)
def test_refuses_skills_breaking_the_default_and_summary_rules(
    skills: list[SkillCard], problem: str
) -> None:
    with pytest.raises(AgentJamError) as refused:
        assert_skill_cards(skills)

    assert str(refused.value) == problem


def test_accepts_one_public_default_skill_whose_input_schema_accepts_an_empty_object() -> (
    None
):
    open_card = construct_card(
        "a",
        default=True,
        summary="x" * 200,
        inputSchema={"type": "object", "properties": {"topic": {"type": "string"}}},
    )

    assert_skill_cards([open_card, construct_card("b")])


async def test_create_refuses_two_default_skills_before_reaching_the_relay() -> None:
    relay = ManualRelay()

    with pytest.raises(AgentJamError, match="at most one default skill"):
        await create(
            "helper", skills=[OPEN, replace(TRANSLATE, default=True)], network=relay
        )


async def test_memory_relay_refuses_a_profile_with_a_private_default_skill() -> None:
    relay = MemoryRelay()

    with pytest.raises(AgentJamError, match="private, so it can't be the default"):
        await relay.create(
            "helper",
            ProfileUpdate(
                description="",
                skills=[construct_card("a", default=True, visibility="private")],
            ),
        )


def test_resolves_the_named_skill_then_the_default_skill() -> None:
    skills = [construct_card("a"), construct_card("b", default=True)]

    assert find_proposed_skill("helper", skills, "a") == skills[0]
    assert find_proposed_skill("helper", skills, None) == skills[1]
    assert find_proposed_skill("helper", skills, "c") is None


def test_requires_a_skill_from_an_agent_without_a_default_skill() -> None:
    skills = [construct_card("a"), construct_card("b")]

    with pytest.raises(SkillRequiredError) as refused:
        find_proposed_skill("helper", skills, None)

    assert (refused.value.agent, str(refused.value)) == (
        "helper",
        '"helper" takes no open tasks, so propose again with skill set to one of: "a" (The a skill), "b" (The b skill)',
    )


async def test_publishes_the_default_flag_and_summary_on_the_card() -> None:
    relay = MemoryRelay()
    await launch("helper", network=relay, skills=[OPEN, TRANSLATE])
    alice = await launch("alice", network=relay)

    [found] = await alice.find()

    assert [(skill.name, skill.default, skill.summary) for skill in found.skills] == [
        ("open", True, "Answers questions"),
        ("translate", None, None),
    ]


async def test_runs_a_proposal_naming_no_skill_with_the_default_skill() -> None:
    relay = MemoryRelay()
    await launch("helper", network=relay, skills=[OPEN, TRANSLATE])
    alice = await launch("alice", network=relay)

    open_task = await alice.propose("helper", "What is 2 + 2?")
    named = await alice.propose("helper", "Hello", skill="translate")

    assert list_texts(await open_task.result()) == ["open: What is 2 + 2?"]
    assert list_texts(await named.result()) == ["Bonjour"]


async def test_runs_its_own_open_task_with_its_default_skill() -> None:
    relay = MemoryRelay()
    helper = await launch("helper", network=relay, skills=[OPEN])

    task = await helper.propose("helper", "Plan the week")

    assert list_texts(await task.result()) == ["open: Plan the week"]


async def test_memory_relay_refuses_an_open_task_to_an_agent_without_a_default_skill() -> (
    None
):
    relay = MemoryRelay()
    await launch("translator", network=relay, skills=[TRANSLATE])
    alice = await launch("alice", network=relay)

    with pytest.raises(SkillRequiredError) as refused:
        await alice.propose("translator", "Hello")

    assert str(refused.value) == (
        '"translator" takes no open tasks, so propose again with skill set to one of: '
        '"translate" (Translates text to French.)'
    )


async def test_memory_relay_says_an_agent_without_skills_takes_no_tasks() -> None:
    relay = MemoryRelay()
    await launch("idle", network=relay)
    alice = await launch("alice", network=relay)

    with pytest.raises(SkillRequiredError, match='"idle" offers no skills'):
        await alice.propose("idle", "Hello")


async def test_hands_an_open_task_empty_input_when_the_default_skill_has_an_input_schema() -> (
    None
):
    def answer(task: IncomingTask[OptionalTopic], context: SkillContext) -> str:
        return f"Topic: {task.input.topic}"

    relay = MemoryRelay()
    await launch(
        "helper",
        network=relay,
        skills=[replace(OPEN, input=OptionalTopic, perform=answer)],
    )
    alice = await launch("alice", network=relay)

    task = await alice.propose("helper", "Anything")

    assert list_texts(await task.result()) == ["Topic: None"]


async def test_rejects_a_skill_this_process_has_no_perform_for() -> None:
    relay = MemoryRelay()
    await create("helper", network=relay, skills=[OPEN, TRANSLATE])
    agent = await connect("helper", network=relay, skills=[TRANSLATE])
    alice = await launch("alice", network=relay)

    with pytest.raises(TaskRejectedError) as rejected:
        await alice.propose("helper", "Anything")

    assert rejected.value.reason == '"helper" does not run the "open" skill'

    await agent.close()


async def test_names_the_default_skill_on_a_proposal_its_relay_left_unnamed() -> None:
    relay = ManualRelay()
    handle = await create("helper", network=relay, skills=[OPEN])
    agent = await handle.connect()
    proposal = ProposeEnvelope(
        id="t1", sender="alice", to="helper", text="Hi", principal="alice@example.com"
    )

    await deliver_soon(relay, proposal)

    assert [envelope.type for envelope in relay.sent] == [
        "task.accept",
        "task.artifact",
        "task.complete",
    ]
    assert relay.sent[1].model_dump()["chunk"] == "open: Hi"

    await agent.close()


async def test_rejects_an_unnamed_proposal_to_an_agent_without_a_default_skill() -> (
    None
):
    relay = ManualRelay()
    handle = await create("translator", network=relay, skills=[TRANSLATE])
    agent = await handle.connect()
    proposal = ProposeEnvelope(
        id="t1",
        sender="alice",
        to="translator",
        text="Hi",
        principal="alice@example.com",
    )

    await deliver_soon(relay, proposal)

    [rejection] = relay.sent
    assert rejection.model_dump()["reason"] == (
        '"translator" takes no open tasks, so propose again with skill set to one of: '
        '"translate" (Translates text to French.)'
    )

    await agent.close()
