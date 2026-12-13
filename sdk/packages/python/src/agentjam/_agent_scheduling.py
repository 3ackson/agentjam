import asyncio
from collections.abc import Callable
from dataclasses import dataclass
from typing import assert_never

from agentjam._agent_access import AccessBroker
from agentjam._agent_judging import ProposalJudge
from agentjam._agent_support import VerdictEnvelope
from agentjam._errors import AgentJamError
from agentjam._protocol import (
    AcceptEnvelope,
    ErrorEnvelope,
    ProposeEnvelope,
    RejectEnvelope,
    Reply,
    RequireEnvelope,
    ScheduledEnvelope,
    ScheduleTaskDraft,
)
from agentjam._requests import Requester, construct_reply_error
from agentjam._types import ConnectionHolder, ProposalAction, StartedSchedule

MAX_STARTED = 5
"""The most schedules one task may start for its requester."""


@dataclass(frozen=True)
class OpenedSchedule:
    holder: ConnectionHolder
    skill: str


def construct_schedule_proposal(
    draft: ScheduleTaskDraft, id: str, executor: str, principal: str | None
) -> ProposeEnvelope:
    """Builds a schedule a task asks to start as its requester would propose it to this agent."""
    return ProposeEnvelope(
        id=id,
        sender=draft.to,
        to=executor,
        principal=principal,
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


def read_actions(verdict: VerdictEnvelope) -> list[ProposalAction]:
    """Returns the actions an accepted schedule waits on, or raises why the agent refused it."""
    match verdict:
        case AcceptEnvelope():
            return []

        case RequireEnvelope():
            return verdict.actions

        case RejectEnvelope():
            raise AgentJamError(verdict.reason)

        case ErrorEnvelope():
            raise construct_reply_error(verdict)

        case _:
            assert_never(verdict)


def adopt_scheduled(reply: Reply) -> ScheduledEnvelope:
    if isinstance(reply, ErrorEnvelope):
        raise construct_reply_error(reply)

    if not isinstance(reply, ScheduledEnvelope):
        raise AgentJamError(f"Expected task.scheduled, got {reply.type}")

    return reply


class TaskScheduler:
    """Starts the schedules a one-off task opens for its requester, judging each as a proposal from the requester first.

    Invariant: `opened` holds the schedules the relay accepted in the order it received them, so the n-th is the one
    whose id ends in `:schedule:<n>`.
    """

    def __init__(
        self,
        task: ProposeEnvelope,
        *,
        judge: ProposalJudge,
        requests: Requester,
        access: AccessBroker,
        stamp: Callable[[ProposeEnvelope], ProposeEnvelope],
    ) -> None:
        self._task = task
        self._judge = judge
        self._requests = requests
        self._access = access
        self._stamp = stamp
        self._lock = asyncio.Lock()
        self.opened: list[OpenedSchedule] = []

    async def schedule(self, draft: ScheduleTaskDraft) -> StartedSchedule:
        """Judges and starts a schedule the task opens, raising why this agent or the relay refused it."""
        async with self._lock:
            if len(self.opened) >= MAX_STARTED:
                raise AgentJamError(
                    f'Task "{self._task.id}" already started {MAX_STARTED} schedules'
                )

            id = f"{self._task.id}:schedule:{len(self.opened) + 1}"
            proposal = self._stamp(
                construct_schedule_proposal(
                    draft, id, self._task.to, self._task.principal
                )
            )
            judgment = await self._judge.judge(proposal)
            actions = read_actions(judgment.verdict)
            assert proposal.skill is not None, (
                f"Schedule {id} was accepted without a skill to run"
            )

            opened = OpenedSchedule(
                ConnectionHolder(requester=draft.to, id=id), proposal.skill
            )
            sent = draft.model_copy(
                update={"skill": proposal.skill, "actions": actions or None}
            )

            try:
                scheduled = await self._requests.request(sent, adopt_scheduled)
            except Exception:
                self.release(opened)
                raise

            assert scheduled.schedule_id == id, (
                f"The relay started schedule {scheduled.schedule_id} where {id} was expected"
            )
            self.opened.append(opened)

        return StartedSchedule(
            schedule_id=id,
            skill=scheduled.skill,
            requires_action=scheduled.requires_action,
        )

    def release(self, opened: OpenedSchedule) -> None:
        self._access.release(
            opened.holder, self._access.list_skill_sources(opened.skill)
        )

    def release_all(self) -> None:
        """Releases the accounts of every schedule the task opened, once the task ended without starting them."""
        for opened in self.opened:
            self.release(opened)
