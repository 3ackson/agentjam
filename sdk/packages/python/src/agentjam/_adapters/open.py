from collections.abc import (
    AsyncIterable,
    AsyncIterator,
    Awaitable,
    Callable,
    Mapping,
    Sequence,
)
from typing import TYPE_CHECKING, Any, Required, TypeAlias

from typing_extensions import TypedDict, Unpack

from agentjam._agent_options import AdapterHandlers
from agentjam._artifacts import artifact
from agentjam._structured_output import StructuredModel, set_structured_output
from agentjam._tasks.incoming import IncomingTask, TaskOutput
from agentjam._tools.shared import NetworkTool
from agentjam._types import (
    DeclaredConnection,
    Delegate,
    DelegatePicker,
    InputSchema,
    Price,
    RunMode,
    Skill,
    Trigger,
)

if TYPE_CHECKING:
    from agentjam._agent import Agent
    from agentjam._types import Consider

TaskLoop: TypeAlias = Callable[
    [IncomingTask, Sequence[NetworkTool]], Awaitable[AsyncIterable[str]]
]
"""Runs a task through an adapter's tool loop with the tools its model gets beside its own, returning the text of its
answer as it streams."""

DEFAULT_SKILL = "open"


class OpenSkillDetails(TypedDict, total=False):
    """What `open_skill()` builds the default skill from, named as `Skill` names them."""

    description: Required[str]
    name: str
    """The skill's name. Defaults to "open"."""
    summary: str | None
    runs_as: Sequence[RunMode] | None
    price: Price | None
    triggers: Mapping[str, Trigger] | None
    irreversible: bool
    revisions: int | None
    resumable: bool
    connections: Sequence[DeclaredConnection] | None
    optional_connections: Sequence[DeclaredConnection] | None
    input: InputSchema[Any] | None
    """The skill's input schema, which must accept `{}`."""
    output: InputSchema[Any] | None
    delegates: "list[Delegate] | DelegatePicker[Any] | None"
    consider: "Consider[Any, Any] | None"


class ModelAdapter:
    """What an adapter returns: the handlers to spread into `connect()`, and `open_skill()` to build the agent's
    default skill, whose tasks the adapter's model runs."""

    def __init__(
        self, handlers: AdapterHandlers, run: TaskLoop, structure: StructuredModel
    ) -> None:
        """Wraps an adapter's tool loop and structured model.

        Args:
            handlers: The tool names, screen and `on_message` to spread into `connect()`.
            run: Runs each task through the model's tool loop.
            structure: Asks the model for the output a task's schema describes, once a loop ends without setting it.
        """
        self.handlers = handlers
        """The tool names, screen and `on_message` to spread into `connect()`."""
        self._run = run
        self._structure = structure

    def open_skill(
        self,
        *,
        runnable_skills: Sequence[str] | None = None,
        **details: Unpack[OpenSkillDetails],
    ) -> Skill[Any, Any, Any]:
        """Builds the agent's default skill, which runs the tasks, schedules and follow-ups that name no skill.

        Its model gets the network tools and the open skill tools `agent.get_open_skill_tools()` returns, and a task
        with an output schema its loop set none for ends with one more call to the model, for that output.

        Args:
            runnable_skills: The skills `run_skill` may run, such as the ones the model can't do itself. Defaults to
                all of the agent's other skills. The skill's card doesn't list them.
            **details: The skill's description, along with any of its other fields, such as its `name` or `price`.
        Returns:
            The skill, to create the agent with and pass to `connect()`.
        """
        named: OpenSkillDetails = {"name": DEFAULT_SKILL, **details}

        return Skill(
            **named,
            default=True,
            perform=lambda task, context: self._perform(
                task, context.agent, runnable_skills
            ),
        )

    async def _perform(
        self, task: IncomingTask, agent: "Agent", runnable_skills: Sequence[str] | None
    ) -> TaskOutput:
        tools = [*agent.tools, *agent.get_open_skill_tools(task, runnable_skills)]
        answer = await self._run(task, tools)
        if task.output_schema is None:
            return artifact(answer)

        chunks: list[str] = []
        await task.deliver(artifact(collect_chunks(answer, chunks)))
        if task.output is None:
            await set_structured_output(task, "".join(chunks), self._structure)

        return None


async def collect_chunks(
    answer: AsyncIterable[str], chunks: list[str]
) -> AsyncIterator[str]:
    async for chunk in answer:
        chunks.append(chunk)
        yield chunk
