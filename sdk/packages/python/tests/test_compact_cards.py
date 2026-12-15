from pydantic import BaseModel

from agentjam import (
    FlatPrice,
    MemoryRelay,
    Skill,
    Trigger,
    TriggerContext,
    TriggerSchedule,
)
from tests.helpers import launch
from tests.test_profile import construct_connection
from tests.tools import noted, read_data, run_tool

PRICE = FlatPrice(amount_cents=25, currency="usd")

LONG_DESCRIPTION = "Translates text. " * 20


class Watch(BaseModel):
    repo: str


async def activate(schedule: TriggerSchedule, context: TriggerContext) -> None:
    return None


OPEN = Skill(
    name="open",
    description="Answers any question about the codebase. Reads every file it needs.",
    summary="Answers codebase questions",
    default=True,
    price=PRICE,
    runs_as=["oneOff", "trigger"],
    connections=[construct_connection("github", ["repo"])],
    triggers={
        "push": Trigger(
            description="Runs on each push", config=Watch, on_schedule_active=activate
        )
    },
    perform=lambda task, context: "Answered",
)

TRANSLATE = Skill(
    name="translate",
    description=LONG_DESCRIPTION,
    runs_as=["oneOff"],
    perform=lambda task, context: "Bonjour",
)


async def test_find_agents_lists_compact_cards_with_the_default_skill_under_open() -> (
    None
):
    relay = MemoryRelay()
    helper = await launch(
        "helper",
        network=relay,
        description="The helper agent",
        skills=[OPEN, TRANSLATE],
    )
    alice = await launch("alice", network=relay)

    output = read_data(await run_tool(alice, "find_agents", {}))

    assert output == [
        {
            "name": "helper",
            "description": "The helper agent",
            "open": {
                "price": {"model": "flat", "amountCents": 25, "currency": "usd"},
                "connections": helper.card.skills[0].to_wire()["connections"],
                "runsAs": ["oneOff", "trigger"],
                "triggers": ["push"],
            },
            "skills": [
                {
                    "name": "open",
                    "summary": "Answers codebase questions",
                    "price": {"model": "flat", "amountCents": 25, "currency": "usd"},
                    "runsAs": ["oneOff", "trigger"],
                    "default": True,
                },
                {
                    "name": "translate",
                    "summary": LONG_DESCRIPTION[:200],
                    "runsAs": ["oneOff"],
                },
            ],
        }
    ]


async def test_find_agents_leaves_open_out_for_an_agent_without_a_default_skill() -> (
    None
):
    relay = MemoryRelay()
    await launch("translator", network=relay, skills=[TRANSLATE])
    alice = await launch("alice", network=relay)

    [found] = read_data(await run_tool(alice, "find_agents", {}))

    assert "open" not in found


async def test_get_agent_returns_the_full_card_of_one_agent() -> None:
    relay = MemoryRelay()
    helper = await launch("helper", network=relay, skills=[OPEN, TRANSLATE])
    await launch("helpers", network=relay, skills=[TRANSLATE])
    alice = await launch("alice", network=relay)

    output = read_data(await run_tool(alice, "get_agent", {"agent": "helper"}))

    assert output == helper.card.to_wire()


async def test_get_agent_says_when_no_agent_has_the_name() -> None:
    alice = await launch("alice", network=MemoryRelay())

    output = await run_tool(alice, "get_agent", {"agent": "nobody"})

    assert output == noted('No agent named "nobody" is on the network.')


async def test_find_matches_an_agent_by_its_exact_name() -> None:
    relay = MemoryRelay()
    await launch("helper", network=relay, skills=[TRANSLATE])
    await launch("helpers", network=relay, skills=[TRANSLATE])
    alice = await launch("alice", network=relay)

    found = await alice.find(name="helper")

    assert [card.name for card in found] == ["helper"]


async def test_find_still_returns_full_cards() -> None:
    relay = MemoryRelay()
    helper = await launch("helper", network=relay, skills=[OPEN])
    alice = await launch("alice", network=relay)

    assert await alice.find(skill="open") == [helper.card]
