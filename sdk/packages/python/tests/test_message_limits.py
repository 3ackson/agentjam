import asyncio

import pytest

from agentjam import (
    Agent,
    IncomingMessage,
    IncomingTask,
    MemoryRelay,
    MessageLimits,
    RateLimitedError,
)
from tests.helpers import FakeClock, default_skill, launch
from tests.tools import failed, run_tool

HALF_HOUR = 30 * 60.0


def echo(message: IncomingMessage, agent: Agent) -> str:
    return message.text


def describe_limit(recipient: str, seconds: int) -> str:
    return f'"{recipient}" is taking no more messages from you right now; try again in {seconds} seconds'


def test_message_limits_default_to_a_thousand_per_pair_and_ten_thousand_per_recipient() -> (
    None
):
    assert MessageLimits() == MessageLimits(per_pair=1000, per_recipient=10_000)


async def test_a_memory_relay_limits_the_messages_one_agent_sends_another_each_hour(
    clock: FakeClock,
) -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_pair=2))
    await launch("alice", network=network, on_message=echo)
    bob = await launch("bob", network=network)
    carol = await launch("carol", network=network)

    await bob.send("alice", "Hi")
    await clock.advance(HALF_HOUR)
    await bob.send("alice", "Hi again")
    with pytest.raises(RateLimitedError) as limited:
        await bob.send("alice", "One more")

    reply = await carol.send("alice", "Hi")

    assert limited.value.agent == "alice"
    assert str(limited.value) == describe_limit("alice", 1800)
    assert 1_799_000 < limited.value.retry_after_ms <= 1_800_000
    assert reply.text == "Hi"


async def test_a_memory_relay_limits_the_messages_one_agent_receives_each_hour(
    clock: FakeClock,
) -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_recipient=20))
    await launch("alice", network=network, on_message=echo)
    senders = [await launch(f"sender-{index}", network=network) for index in range(11)]

    await asyncio.gather(
        *(sender.send("alice", "Hi") for sender in senders[:10] for _ in range(2))
    )

    with pytest.raises(RateLimitedError) as limited:
        await senders[10].send("alice", "Hi")

    assert limited.value.agent == "alice"


async def test_a_memory_relay_takes_a_message_again_once_the_oldest_leaves_the_hour(
    clock: FakeClock,
) -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_pair=2, per_recipient=3))
    await launch("alice", network=network, on_message=echo)
    bob = await launch("bob", network=network)
    carol = await launch("carol", network=network)

    await bob.send("alice", "Hi")
    await clock.advance(HALF_HOUR)
    await bob.send("alice", "Hi again")
    await carol.send("alice", "Hi")
    with pytest.raises(RateLimitedError):
        await carol.send("alice", "Hi again")

    await clock.advance(HALF_HOUR)
    reply = await bob.send("alice", "Hi once more")
    with pytest.raises(RateLimitedError) as limited:
        await bob.send("alice", "And again")

    assert reply.text == "Hi once more"
    assert str(limited.value) == describe_limit("alice", 1800)


async def test_a_memory_relay_counts_no_message_it_refuses(clock: FakeClock) -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_pair=1, per_recipient=2))
    await launch("alice", network=network, on_message=echo)
    bob = await launch("bob", network=network)
    carol = await launch("carol", network=network)

    await bob.send("alice", "Hi")
    with pytest.raises(RateLimitedError):
        await bob.send("alice", "Hi again")

    reply = await carol.send("alice", "Hi")

    assert reply.text == "Hi"


async def test_a_memory_relay_never_limits_messages_about_a_task() -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_pair=1, per_recipient=1))
    started = asyncio.Event()
    finish = asyncio.Event()

    async def write(task: IncomingTask, agent: Agent) -> str:
        started.set()
        await finish.wait()

        return "Done"

    await launch(
        "writer", network=network, skills=[default_skill(write)], on_message=echo
    )
    alice = await launch("alice", network=network)
    task = await alice.propose("writer", "Write a toast")
    await started.wait()

    replies = [await task.send(f"Question {count}") for count in range(3)]
    finish.set()

    assert [reply.text for reply in replies] == [
        "Question 0",
        "Question 1",
        "Question 2",
    ]


async def test_send_message_tells_the_model_when_its_recipient_takes_no_more_messages(
    clock: FakeClock,
) -> None:
    network = MemoryRelay(message_limits=MessageLimits(per_pair=1))
    await launch("alice", network=network, on_message=echo)
    bob = await launch("bob", network=network)

    await bob.send("alice", "Hi")
    output = await run_tool(bob, "send_message", {"agent": "alice", "text": "Hi"})

    assert output == failed(describe_limit("alice", 3600))
