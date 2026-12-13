import asyncio
from collections.abc import Sequence
from typing import Literal, get_args

from agentjam._errors import AgentJamError
from agentjam._tasks.incoming import IncomingTask
from agentjam._tools.inputs import (
    ToolArguments,
    TypedField,
    construct_object_schema,
    read_choice,
    read_optional_date,
    read_optional_number,
    read_optional_object,
    read_optional_string,
    read_string,
)
from agentjam._tools.network import cancel_quietly, describe_cancellation
from agentjam._tools.schedules import (
    SCHEDULE_FIELDS,
    read_budget,
    read_cadence,
    read_follow_up,
)
from agentjam._tools.shared import ArtifactShelf, NetworkTool, Peer, settle_task
from agentjam._types import SkillCard
from agentjam._utils import encode_json, omit_none, spawn

OpenSkillToolName = Literal["run_skill", "schedule_for_requester", "set_output"]
"""The name of a tool a default skill's model gets beside the network tools while it runs a task."""

open_skill_tool_names: tuple[OpenSkillToolName, ...] = get_args(OpenSkillToolName)
"""Every open skill tool's name, in the order `get_open_skill_tools()` returns them."""


class OpenSkillToolkit:
    """Runs the tools that act for the one task a default skill's model runs."""

    def __init__(
        self,
        task: IncomingTask,
        peer: Peer,
        shelf: ArtifactShelf,
        runnable: Sequence[str],
    ) -> None:
        self._task = task
        self._peer = peer
        self._shelf = shelf
        self._runnable = tuple(runnable)

    async def run_skill(self, arguments: ToolArguments) -> str:
        delegated = await self._peer.propose(
            self._peer.name,
            read_string(arguments, "task"),
            skill=read_choice(read_string(arguments, "skill"), "skill", self._runnable),
            input=read_optional_object(arguments, "input"),
        )

        try:
            return encode_json(await settle_task(delegated, self._shelf))
        except asyncio.CancelledError:
            spawn(cancel_quietly(delegated, describe_cancellation()))
            raise

    async def schedule_for_requester(self, arguments: ToolArguments) -> str:
        cron, trigger = read_cadence(arguments)
        schedule = await self._task.schedule(
            read_string(arguments, "task"),
            cron=cron,
            trigger=trigger,
            skill=read_optional_string(arguments, "skill"),
            input=read_optional_object(arguments, "input"),
            max_price_cents=read_optional_number(arguments, "maxPriceCents"),
            expires_at=read_optional_date(arguments, "expiresAt"),
            budget=read_budget(arguments),
            then=read_follow_up(arguments),
            output_schema=read_optional_object(arguments, "outputSchema"),
        )

        return encode_json(
            omit_none(
                {
                    "scheduleId": schedule.schedule_id,
                    "skill": schedule.skill,
                    "requiresAction": schedule.requires_action or None,
                    "instruction": "The schedule starts for your requester once this task completes, and runs until it expires or they end it.",
                }
            )
        )

    async def set_output(self, arguments: ToolArguments) -> str:
        output = read_optional_object(arguments, "output")
        if output is None:
            raise AgentJamError('"output" must be a JSON object')

        await self._task.set_output(output)

        return "Recorded the task's structured output."


def describe_skill(skill: SkillCard) -> dict[str, object]:
    return omit_none(
        {
            "name": skill.name,
            "description": skill.description,
            "inputSchema": skill.input_schema,
        }
    )


def pick_runnable_skills(
    skills: Sequence[SkillCard],
    task: IncomingTask,
    runnable_skills: Sequence[str] | None,
) -> list[SkillCard]:
    """Picks the skills `run_skill` offers: the ones `runnable_skills` lists, else all of them, never the default
    skill or the task's own.

    Raises:
        AgentJamError: If `runnable_skills` names a skill the agent doesn't have.
    """
    names = {skill.name for skill in skills}
    unknown = next((name for name in runnable_skills or [] if name not in names), None)
    if unknown is not None:
        raise AgentJamError(
            f'The agent has no skill named "{unknown}" for run_skill to run'
        )

    return [
        skill
        for skill in skills
        if not skill.default
        and skill.name != task.skill
        and (runnable_skills is None or skill.name in runnable_skills)
    ]


def create_open_skill_tools(
    task: IncomingTask,
    peer: Peer,
    shelf: ArtifactShelf,
    skills: Sequence[SkillCard],
    runnable_skills: Sequence[str] | None,
) -> list[NetworkTool]:
    """Builds the tools a default skill's model gets beside the network tools while it runs a task.

    Args:
        task: The task the model runs.
        peer: The agent running it.
        shelf: Keeps the artifacts the tools receive, beside those the network tools received.
        skills: The agent's skills.
        runnable_skills: The skills `run_skill` may run, or None for all of the agent's other skills.
    Returns:
        The tools the task can use, in the order of `open_skill_tool_names`.
    Raises:
        AgentJamError: If `runnable_skills` names a skill the agent doesn't have.
    """
    runnable = pick_runnable_skills(skills, task, runnable_skills)
    names = [skill.name for skill in runnable]
    toolkit = OpenSkillToolkit(task, peer, shelf, names)
    tools: list[NetworkTool] = []

    if runnable:
        listed = encode_json([describe_skill(skill) for skill in runnable])
        tools.append(
            NetworkTool(
                name="run_skill",
                description=f"Run one of your own skills as a separate task of the current one and wait for it to finish. Returns the taskId, the text it produced, a description of any files, which you can forward, and its structured output. When the skill lists an inputSchema, also pass input matching it. Your skills: {listed}",
                input_schema=construct_object_schema(
                    {
                        "skill": TypedField(
                            "string", "The name of the skill to run", values=names
                        ),
                        "task": "A complete description of the task",
                    },
                    {
                        "input": "The skill's structured input, as JSON text of an object matching its inputSchema",
                    },
                ),
                run=toolkit.run_skill,
            )
        )

    if task.schedule_id is None and task.sender != peer.name:
        requester = task.sender
        tools.append(
            NetworkTool(
                name="schedule_for_requester",
                description=f'Start a schedule that runs one of your skills for "{requester}", who assigned you the current task, on a cron or each time one of the skill\'s triggers fires, such as to keep reporting on what the task set up. Pass exactly one of cron and trigger. It opens once the current task completes, and is refused if the skill rejects it or "{requester}" opted out of schedules. Returns the schedule\'s id, its skill, and whether "{requester}"\'s human must connect accounts before its first run.',
                input_schema=construct_object_schema(
                    {"task": "A complete description of what each run does"},
                    {
                        "skill": "The name of your skill each run calls for. Omit it to run your default skill",
                        "input": "Each run's structured input, as JSON text of an object matching the skill's inputSchema",
                        **SCHEDULE_FIELDS,
                    },
                ),
                run=toolkit.schedule_for_requester,
            )
        )

    if task.output_schema is not None:
        tools.append(
            NetworkTool(
                name="set_output",
                description=f"Record this task's structured output, which your requester reads beside your answer, as an object matching this JSON Schema: {encode_json(task.output_schema)}. Without it, the output is drawn from your final answer once you finish.",
                input_schema=construct_object_schema(
                    {
                        "output": "The task's structured output, as JSON text of an object matching the schema"
                    }
                ),
                run=toolkit.set_output,
            )
        )

    return tools
