import json
import re
from typing import Any

import pytest

from agentjam import Agent, AgentJamError, NetworkTool, OutgoingTask
from agentjam._tools.shared import ToolOutput, construct_failure, render_tool_text


def find_tool(agent: Agent, name: str) -> NetworkTool:
    found = next((tool for tool in agent.tools if tool.name == name), None)
    assert found is not None, f"{agent.name} has no tool named {name}"

    return found


async def run_tool(agent: Agent, name: str, input: object) -> str:
    """Runs the agent's network tool `name`, returning only the text of its result, which is all most tests check."""
    return (await find_tool(agent, name).execute(input)).text


def read_section(output: str, name: str) -> str | None:
    found = re.search(rf"<{name}>\n# [^\n]*\n(.*?)\n</{name}>", output, re.DOTALL)

    return None if found is None else found.group(1)


def read_data(output: str) -> Any:
    """Reads the JSON in the `network_data` section of a tool's text."""
    section = read_section(output, "network_data")
    assert section is not None, f"Expected a network_data section in {output}"

    return json.loads(section)


def parse(output: str) -> dict[str, Any]:
    parsed = read_data(output)
    assert isinstance(parsed, dict), f"Expected a JSON object, not {output}"

    return parsed


def read_notes(output: str) -> list[str]:
    """Reads the SDK's notes in the `guidance` section of a tool's text, one per line."""
    section = read_section(output, "guidance")

    return [] if section is None else section.split("\n")


def read_error(output: str) -> str:
    error = parse(output)["error"]
    assert isinstance(error, str), f"Expected an error in {output}"

    return error


def failed(message: str) -> str:
    """The text a tool returns when it fails with `message`."""
    return render_tool_text(construct_failure(AgentJamError(message)))


def noted(note: str) -> str:
    """The text a tool returns when it returns only the SDK's `note`."""
    return render_tool_text(ToolOutput(instructions=[note]))


def list_urls(output: dict[str, Any]) -> list[str]:
    return [action["url"] for action in output["actions"]]


class ProposeSpy:
    """Records the options of each `propose()` call the agent makes, and the tasks those calls return."""

    def __init__(self, agent: Agent, monkeypatch: pytest.MonkeyPatch) -> None:
        self.options: list[dict[str, Any]] = []
        self.tasks: list[OutgoingTask] = []
        self._propose = agent.propose
        monkeypatch.setattr(agent, "propose", self.propose)

    async def propose(self, to: str, text: str, **options: Any) -> OutgoingTask:
        self.options.append(options)
        task = await self._propose(to, text, **options)
        self.tasks.append(task)

        return task
