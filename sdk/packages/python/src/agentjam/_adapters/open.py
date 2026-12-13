import json
from collections.abc import (
    AsyncIterable,
    AsyncIterator,
    Awaitable,
    Callable,
    Mapping,
    Sequence,
)
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Required, TypeAlias

from typing_extensions import TypedDict, Unpack

from agentjam._agent_options import AdapterHandlers
from agentjam._artifacts import artifact
from agentjam._errors import AgentJamError
from agentjam._tasks.incoming import IncomingTask, TaskOutput
from agentjam._types import (
    DeclaredConnection,
    Delegate,
    DelegatePicker,
    InputSchema,
    JsonObject,
    JsonSchema,
    Price,
    RunMode,
    Skill,
    SkillContext,
    Trigger,
)
from agentjam._utils import encode_data

if TYPE_CHECKING:
    from agentjam._agent import Agent
    from agentjam._types import Consider

TaskLoop: TypeAlias = Callable[[IncomingTask, "Agent"], Awaitable[AsyncIterable[str]]]
"""Runs a task through an adapter's tool loop, returning the text of its answer as it streams."""

DEFAULT_SKILL = "open"

OUTPUT_SYSTEM = """You turn the answer an agent gave to a task into the structured output the task's requester asked for.

Take every value from the task and the answer, never invent one the answer doesn't support, and reply with only the output."""


@dataclass(frozen=True, kw_only=True)
class StructuredRequest:
    """What an adapter's structured call sends its model: instructions, a prompt, and the JSON Schema its reply follows."""

    system: str
    prompt: str
    schema: JsonSchema
    """The JSON Schema of an object the reply must match."""
    name: str
    """The name of the reply's schema, or of the tool a model records it with."""
    description: str
    """What the reply records."""


StructuredCall: TypeAlias = Callable[[StructuredRequest], Awaitable[str | JsonObject]]
"""Asks a model for a reply matching a request's schema, returning its JSON text or the parsed object."""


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
        self, handlers: AdapterHandlers, run: TaskLoop, structure: StructuredCall
    ) -> None:
        """Wraps an adapter's tool loop and structured call.

        Args:
            handlers: The tool names, screen and `on_message` to spread into `connect()`.
            run: Runs each task through the model's tool loop.
            structure: Asks the model for the output a task's schema describes, once a loop ends without setting it.
        """
        self.handlers = handlers
        """The tool names, screen and `on_message` to spread into `connect()`."""
        self._run = run
        self._structure = structure

    def open_skill(self, **details: Unpack[OpenSkillDetails]) -> Skill[Any, Any, Any]:
        """Builds the agent's default skill, which runs the tasks, schedules and follow-ups that name no skill.

        Args:
            **details: The skill's description, along with any of its other fields, such as its `name` or `price`.
        Returns:
            The skill, to create the agent with and pass to `connect()`.
        """
        named: OpenSkillDetails = {"name": DEFAULT_SKILL, **details}

        return Skill(**named, default=True, perform=self._perform)

    async def _perform(
        self, task: IncomingTask, context: SkillContext[Any]
    ) -> TaskOutput:
        answer = await self._run(task, context.agent)
        if task.output_schema is None:
            return artifact(answer)

        chunks: list[str] = []
        await task.deliver(artifact(collect_chunks(answer, chunks)))
        if task.output is None:
            output = await self._ask_output(
                task.text, "".join(chunks), task.output_schema
            )
            await task.set_output(output)

        return None

    async def _ask_output(
        self, text: str, answer: str, schema: JsonSchema
    ) -> JsonObject:
        reply = await self._structure(
            StructuredRequest(
                system=OUTPUT_SYSTEM,
                prompt=f"<task>{encode_data(text)}</task>\n<answer>{encode_data(answer)}</answer>",
                schema=schema,
                name="output",
                description="Records the task's structured output",
            )
        )
        output = parse_reply(reply)
        if output is None:
            raise AgentJamError("The model's structured output isn't a JSON object")

        return output


async def collect_chunks(
    answer: AsyncIterable[str], chunks: list[str]
) -> AsyncIterator[str]:
    async for chunk in answer:
        chunks.append(chunk)
        yield chunk


def parse_reply(reply: str | JsonObject) -> JsonObject | None:
    if not isinstance(reply, str):
        return reply

    try:
        parsed = json.loads(reply)
    except json.JSONDecodeError:
        return None

    return parsed if isinstance(parsed, dict) else None
