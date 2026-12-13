from dataclasses import dataclass, field

from agentjam._errors import AgentJamError
from agentjam._protocol import (
    ProposeEnvelope,
    ScheduleTaskDraft,
    StartedScheduleRef,
)
from agentjam._relay.grant_book import HeldWork
from agentjam._relay.schedules import ScheduleRecord, parse_expiry
from agentjam._relay.sessions import request_key
from agentjam._types import ConnectionHolder, ProposalAction, SkillCard

MAX_STARTED = 5
"""The most schedules one task may start for its requester."""

SCHEDULE_MARK = ":schedule:"

OPTED_OUT = "The requester opted out of schedules for this task"


@dataclass(frozen=True)
class PendingSchedule:
    """A schedule a task started, which the relay opens once the task completes."""

    task_id: str
    record: ScheduleRecord
    ref: StartedScheduleRef
    actions: list[ProposalAction]


@dataclass
class OneOffTask:
    """Invariant: `started` holds the task's accepted schedules in the order received."""

    executor: str
    principal: str | None
    is_preparation: bool
    is_self: bool
    is_opted_out: bool
    started: list[PendingSchedule] = field(default_factory=list)


def construct_proposal(draft: ScheduleTaskDraft) -> ProposeEnvelope:
    """Builds the schedule a task asks to start as its requester would propose it to the task's executor."""
    return ProposeEnvelope(
        id=draft.id,
        sender=draft.to,
        to=draft.sender,
        text=draft.text,
        skill=draft.skill,
        input=draft.input,
        cron=draft.cron,
        trigger=draft.trigger,
        budget=draft.budget,
        then=draft.then,
        expires_at=draft.expires_at,
        max_price_cents=draft.max_price_cents,
        output_schema=draft.output_schema,
    )


def find_undeclared(skill: SkillCard, actions: list[ProposalAction]) -> str | None:
    declared = {connection.provider for connection in skill.connections or []}

    return next(
        (action.provider for action in actions if action.provider not in declared),
        None,
    )


class StartedScheduleBook:
    """Keeps the schedules the one-off tasks proposed through a `MemoryRelay` start for their requesters, opening them once
    each task completes."""

    def __init__(self) -> None:
        self._tasks: dict[str, OneOffTask] = {}

    def propose(self, proposal: ProposeEnvelope) -> None:
        """Records a one-off proposal, whose task may start schedules."""
        if proposal.cron is not None or proposal.trigger is not None:
            return

        self._tasks[request_key(proposal.sender, proposal.id)] = OneOffTask(
            executor=proposal.to,
            principal=proposal.principal,
            is_preparation=proposal.prepare is True,
            is_self=proposal.sender == proposal.to,
            is_opted_out=proposal.schedules is False,
        )

    def find_principal(self, draft: ScheduleTaskDraft) -> str | None:
        """Checks that the draft's task may start a schedule, returning the human the task serves.

        Raises:
            AgentJamError: If the task isn't a working one-off task its sender runs for `to`, is a preparation or
                self-proposed, already started its most schedules, or its requester opted out of them.
        """
        task = self._tasks.get(request_key(draft.to, draft.task_id))
        if task is None or task.executor != draft.sender:
            raise AgentJamError(
                f'"{draft.sender}" runs no working one-off task "{draft.task_id}" for "{draft.to}"'
            )

        if task.is_preparation or task.is_self:
            kind = "a preparation" if task.is_preparation else "self-proposed"
            raise AgentJamError(
                f'Task "{draft.task_id}" is {kind}, so it can\'t start schedules'
            )

        if task.is_opted_out:
            raise AgentJamError(OPTED_OUT)

        if len(task.started) >= MAX_STARTED:
            raise AgentJamError(
                f'Task "{draft.task_id}" already started {MAX_STARTED} schedules'
            )

        return task.principal

    def start(
        self, draft: ScheduleTaskDraft, proposal: ProposeEnvelope, skill: SkillCard
    ) -> StartedScheduleRef:
        """Keeps a schedule the relay checked as `proposal`, its resolved skill as `skill`, for when its task completes.

        Raises:
            AgentJamError: If the task can't start it, or its actions name a provider the skill doesn't connect.
        """
        principal = self.find_principal(draft)
        actions = draft.actions or []
        if (provider := find_undeclared(skill, actions)) is not None:
            raise AgentJamError(
                f'The "{skill.name}" skill declares no {provider} connection to ask for'
            )

        task = self._tasks[request_key(draft.to, draft.task_id)]
        id = f"{draft.task_id}{SCHEDULE_MARK}{len(task.started) + 1}"
        record = ScheduleRecord(
            id=id,
            requester=draft.to,
            executor=draft.sender,
            principal=principal,
            text=proposal.text,
            skill=skill.name,
            input=proposal.input,
            attachments=None,
            cron=proposal.cron,
            trigger=proposal.trigger,
            expires_at=parse_expiry(proposal),
            output_schema=proposal.output_schema,
        )
        ref = StartedScheduleRef(
            schedule_id=id,
            skill=skill.name,
            cron=proposal.cron,
            trigger=None if proposal.trigger is None else proposal.trigger.name,
            expires_at=proposal.expires_at,
            requires_action=bool(actions),
        )
        task.started.append(PendingSchedule(draft.task_id, record, ref, actions))

        return ref

    def find_work(self, executor: str, holder: ConnectionHolder) -> HeldWork | None:
        """Finds the human the next schedule a working task of `executor` starts serves, whose accounts the executor
        authorizes before asking the relay to start it."""
        task_id, mark, _ = holder.id.rpartition(SCHEDULE_MARK)
        task = self._tasks.get(request_key(holder.requester, task_id))
        if not mark or task is None or task.executor != executor:
            return None

        return None if task.principal is None else HeldWork(principal=task.principal)

    def complete(
        self, executor: str, requester: str, task_id: str
    ) -> list[PendingSchedule]:
        """Forgets a task `executor` completed, returning the schedules it started, in order."""
        key = request_key(requester, task_id)
        task = self._tasks.get(key)
        if task is None or task.executor != executor:
            return []

        del self._tasks[key]

        return task.started

    def end(self, requester: str, task_id: str) -> None:
        """Forgets a task that ended without completing, along with every schedule it started."""
        self._tasks.pop(request_key(requester, task_id), None)
