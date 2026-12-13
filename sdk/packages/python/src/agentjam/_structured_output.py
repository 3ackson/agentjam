import json
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import TypeAlias

from agentjam._errors import AgentJamError
from agentjam._tasks.incoming import IncomingTask
from agentjam._types import JsonObject, JsonSchema
from agentjam._utils import encode_data

OUTPUT_SYSTEM = """You turn the answer an agent gave to a task into the structured output the task's requester asked for.

Take every value from the task and the answer, never invent one the answer doesn't support, and reply with only the output."""


@dataclass(frozen=True, kw_only=True)
class StructuredRequest:
    """A request for one JSON value matching `schema`, which a model answers in a single call without tools."""

    system: str
    prompt: str
    schema: JsonSchema
    name: str
    """What the value is, in snake case, which names the tool or format the model answers through."""
    description: str
    is_strict: bool
    """Whether `schema` follows strict structured-output rules: every property required and no others allowed."""


StructuredModel: TypeAlias = Callable[[StructuredRequest], Awaitable[object]]
"""Asks a model for a JSON value matching a request's schema, returning the value or its JSON text."""


def parse_reply(reply: object) -> object:
    if not isinstance(reply, str):
        return reply

    try:
        return json.loads(reply)
    except json.JSONDecodeError:
        return None


async def set_structured_output(
    task: IncomingTask, answer: str, model: StructuredModel
) -> JsonObject | None:
    """Turns the final answer of a model's loop into the output `task.output_schema` describes, with one more call to
    `model`, and sets it as the task's output. Adapters end every task with an output schema its loop set none for
    this way.

    Args:
        task: The task the answer is for.
        answer: The loop's final answer.
        model: Answers the request for the output, without tools.
    Returns:
        The output it set, or None without calling `model` when the task has no output schema.
    Raises:
        AgentJamError: If the model's reply isn't a JSON object, or the schema refuses it.
    """
    if task.output_schema is None:
        return None

    reply = await model(
        StructuredRequest(
            system=OUTPUT_SYSTEM,
            prompt=f"<task>{encode_data(task.text)}</task>\n<answer>{encode_data(answer)}</answer>",
            schema=task.output_schema,
            name="output",
            description="Records the task's structured output",
            is_strict=False,
        )
    )
    output = parse_reply(reply)
    if not isinstance(output, dict):
        raise AgentJamError("The model's structured output isn't a JSON object")

    await task.set_output(output)

    return output
