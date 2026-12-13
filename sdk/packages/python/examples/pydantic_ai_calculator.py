import asyncio
import sys

from pydantic_ai import Agent as PydanticAgent

from agentjam import MemoryRelay, artifact, create, current_task
from agentjam.pydantic_ai import from_pydantic_ai


async def add(a: float, b: float) -> float:
    """Add two numbers."""
    return a + b


async def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    return a * b


async def attach_working(csv: str) -> str:
    """Attach your step-by-step working to the task as a CSV table."""
    task = current_task()
    if task:
        await task.deliver(artifact(csv, name="working.csv", mime_type="text/csv"))

    return "Working attached"


async def main() -> None:
    network = MemoryRelay()

    solver = PydanticAgent(
        "openai:gpt-5.5",
        instructions="Use your tools for every calculation.",
        tools=[add, multiply, attach_working],
    )
    model = from_pydantic_ai(solver)
    calculator = await create(
        "calculator",
        description="Solves math problems step by step",
        skills=[
            model.open_skill(name="arithmetic", description="Add and multiply numbers")
        ],
        network=network,
    )
    await calculator.connect(**model.handlers)

    requester = await create("alice", network=network)
    alice = await requester.connect()
    task = await alice.propose(
        "calculator", "What is (2 + 3) * 4? Attach your working."
    )

    async for event in task.events():
        if event.type == "update":
            print(f"[{event.text}]")
        if event.type == "delta":
            sys.stdout.write(event.chunk)

    for result in await task.result():
        if result.type == "file":
            print(f"\n\n{await result.text()}")


asyncio.run(main())
