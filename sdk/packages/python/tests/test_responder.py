import base64

from agentjam import (
    AnswerRequest,
    FlatPrice,
    MemoryRelay,
    MeteredPrice,
    Skill,
    TypicalCents,
    responder,
)
from agentjam._protocol import RecappedArtifactRef, TaskRecapRef
from tests.helpers import default_skill, launch, with_run
from tests.scripted_relay import ScriptedRelay

CARD = """# greeter

Greets people and translates what they say

## Skills

- **open** (default): Greets anyone by name. Free.
- **translate**: Translates text between languages. 5¢ per task.
- **scrape**: Scrapes a web page. Metered, typically 10 to 40¢ per task.

## Proposing tasks

Propose a task to "greeter" without a skill to run open, its default skill, or name one of its other skills."""

RECAP = """# Task t1

Asked by alice: Draft a post
Skill: draft
Status: failed
Error: Ran out of ideas

## Latest updates

- Outlining

## Results

- **notes.txt** (file)
- **post**: Post 1"""


def finish(task: object, agent: object) -> str:
    return "Done"


GREETER_SKILLS = [
    with_run(
        Skill(
            name="open",
            description="Greets anyone by name, in any language",
            summary="Greets anyone by name",
            default=True,
        ),
        finish,
    ),
    with_run(
        Skill(
            name="translate",
            description="Translates text between languages",
            price=FlatPrice(amount_cents=5),
        ),
        finish,
    ),
    with_run(
        Skill(
            name="scrape",
            description="Scrapes a web page",
            price=MeteredPrice(typical_cents=TypicalCents(low=10, high=40)),
        ),
        finish,
    ),
    with_run(
        Skill(name="tune", description="Tunes itself", visibility="private"), finish
    ),
]


def construct_recap(task_id: str) -> TaskRecapRef:
    """A recap of a failed post draft with its notes, as a relay keeps it."""
    notes = base64.b64encode(b"notes").decode()

    return TaskRecapRef(
        task_id=task_id,
        requester="alice",
        text="Draft a post",
        skill="draft",
        status="failed",
        error="Ran out of ideas",
        updates=["Outlining"],
        artifacts=[
            RecappedArtifactRef(
                artifact_id="notes",
                kind="file",
                name="notes.txt",
                mime_type="text/plain",
                url=f"data:text/plain;base64,{notes}",
                size=5,
            ),
            RecappedArtifactRef(
                artifact_id="post", kind="text", key="post", text="Post 1"
            ),
        ],
        history=[],
        created_at="2026-01-05T08:00:00.000Z",
        ended_at="2026-01-05T08:01:00.000Z",
    )


async def test_replies_with_the_agents_public_card_and_how_to_propose_to_it() -> None:
    network = MemoryRelay()
    await launch(
        "greeter",
        network=network,
        description="Greets people and translates what they say",
        skills=GREETER_SKILLS,
        on_message=responder(),
    )
    bob = await launch("bob", network=network)

    reply = await bob.send("greeter", "What do you do?")

    assert reply.text == CARD


async def test_names_the_skills_to_propose_for_an_agent_without_a_default_skill() -> (
    None
):
    network = MemoryRelay()
    skills = [
        with_run(Skill(name="translate", description="Translates text"), finish),
        with_run(Skill(name="summarize", description="Summarizes text"), finish),
    ]
    await launch(
        "linguist",
        network=network,
        description="Works with text",
        skills=skills,
        on_message=responder(),
    )
    bob = await launch("bob", network=network)

    reply = await bob.send("linguist", "What do you do?")

    assert reply.text.endswith(
        '"linguist" takes no open tasks, so name one of its skills when you propose one: translate, summarize.'
    )
    assert "- **translate**: Translates text. Free." in reply.text


async def test_says_an_agent_without_skills_takes_no_tasks() -> None:
    network = MemoryRelay()
    await launch(
        "idle", network=network, description="Does nothing", on_message=responder()
    )
    bob = await launch("bob", network=network)

    reply = await bob.send("idle", "What do you do?")

    assert reply.text == (
        '# idle\n\nDoes nothing\n\n## Proposing tasks\n\n"idle" offers no skills, so it takes no tasks.'
    )


async def test_replies_to_a_message_about_a_task_with_its_recap() -> None:
    network = ScriptedRelay()
    await launch(
        "writer",
        network=network,
        skills=[default_skill(finish)],
        on_message=responder(),
    )
    alice = await launch("alice", network=network)
    task = await alice.propose("writer", "Draft a post")
    await task.result()

    network.recap_next(construct_recap("t1"))
    reply = await alice.send("writer", "How did it go?", task_id=task.id)

    assert reply.text == RECAP


async def test_asks_a_model_to_answer_from_the_card_the_notes_and_the_conversation() -> (
    None
):
    network = MemoryRelay()
    requests: list[AnswerRequest] = []

    async def answer(request: AnswerRequest) -> str:
        requests.append(request)

        return f"Answer {len(requests)}"

    await launch(
        "greeter",
        network=network,
        description="Greets people and translates what they say",
        skills=GREETER_SKILLS,
        on_message=responder(answer, notes="Replies within a minute"),
    )
    bob = await launch("bob", network=network)

    first = await bob.send("greeter", "Do you speak French?")
    second = await bob.send(
        "greeter", "How much is it?", conversation_id=first.conversation_id
    )

    prompt = requests[1].prompt

    assert [first.text, second.text] == ["Answer 1", "Answer 2"]
    assert requests[0].system == requests[1].system
    assert "call each skill by its name on the card" in requests[0].system
    assert CARD in prompt
    assert "Tunes itself" not in prompt
    assert "Replies within a minute" in prompt
    assert prompt.index("Do you speak French?") < prompt.index("Answer 1")
    assert prompt.index("Answer 1") < prompt.index("How much is it?")


async def test_asks_a_model_about_a_task_with_its_recap() -> None:
    network = ScriptedRelay()
    requests: list[AnswerRequest] = []

    def answer(request: AnswerRequest) -> str:
        requests.append(request)

        return "It failed for lack of ideas"

    await launch(
        "writer",
        network=network,
        skills=[default_skill(finish)],
        on_message=responder(answer),
    )
    alice = await launch("alice", network=network)
    task = await alice.propose("writer", "Draft a post")
    await task.result()

    network.recap_next(construct_recap("t1"))
    reply = await alice.send("writer", "How did it go?", task_id=task.id)

    [request] = requests

    assert reply.text == "It failed for lack of ideas"
    assert "Ran out of ideas" in request.prompt
    assert "How did it go?" in request.prompt
