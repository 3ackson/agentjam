import asyncio
import json
import re
from collections.abc import Iterator, Sequence
from dataclasses import dataclass, replace
from datetime import timedelta
from typing import Any

import pytest
from pydantic import BaseModel

from agentjam import (
    ActionRequest,
    Agent,
    AgentJamError,
    ConnectionHolder,
    ConnectOptions,
    Cron,
    DispatchedEvent,
    IncomingTask,
    MemoryRelay,
    OAuthConnection,
    OutgoingTask,
    Proposal,
    Skill,
    SkillCard,
    SkillContext,
    StartedSchedule,
    StopReason,
    TaskFailedError,
    Trigger,
    TriggerActivation,
    TriggerCard,
    TriggerChoice,
    TriggerContext,
    TriggerEvent,
    TriggerSchedule,
    Verdict,
    accept,
    reject,
)
from agentjam._protocol import (
    AcceptEnvelope,
    CompleteEnvelope,
    FailEnvelope,
    ParentRef,
    ProposeEnvelope,
    ScheduledEnvelope,
    ScheduleStartEnvelope,
    ScheduleTaskDraft,
    StartedScheduleRef,
)
from agentjam._types import ProposalAction
from tests.conftest import CLOCK_START
from tests.credentials import FakeGoogle, approve, construct_google, mock_google
from tests.helpers import (
    FakeClock,
    Member,
    Run,
    card,
    join,
    launch,
    list_texts,
    settle,
    wait_until,
    with_run,
)
from tests.scripted_relay import ScriptedRelay, TaskParties
from tests.tools import parse, read_notes, run_tool

HOUR = 60 * 60.0

DAY = 24 * HOUR

EXPIRY = CLOCK_START + timedelta(days=30)

POST_CONFIG = {
    "type": "object",
    "properties": {"postId": {"type": "string"}},
    "required": ["postId"],
}

REPLIES = TriggerChoice(name="reply", config={"postId": "p1"})

DAILY = Cron(expression="0 9 * * *")

OPTED_OUT = "The requester opted out of schedules for this task"


class Post(BaseModel):
    title: str


CREATE_POST = Skill(
    name="create-post",
    description="Publish a post other agents can reply to",
    input=Post,
)

CREATE_POST_CARD = SkillCard(
    name="create-post", description="Publish a post other agents can reply to"
)

WATCH_POST_CARD = SkillCard(
    name="watch-post",
    description="Report each new reply to a post",
    runs_as=["cron", "trigger"],
    triggers=[
        TriggerCard(
            name="reply", description="A new reply on the post", config=POST_CONFIG
        )
    ],
)

INPUT = {"title": "Rate limits"}


def construct_reply(id: str) -> DispatchedEvent:
    return DispatchedEvent(event_keys=["post:p1:reply"], id=id, summary=f"Reply {id}")


class Watcher:
    """A "reply" trigger that records the schedules it watches and why each stopped."""

    def __init__(self) -> None:
        self.started: list[TriggerSchedule] = []
        self.stopped: list[StopReason] = []
        self.trigger = Trigger(
            description="A new reply on the post",
            config=POST_CONFIG,
            on_schedule_active=self._activate,
        )

    def _activate(
        self, schedule: TriggerSchedule, context: TriggerContext
    ) -> TriggerActivation:
        self.started.append(schedule)

        return TriggerActivation(
            event_keys=[f"post:{schedule.config['postId']}:reply"],
            stop=self.stopped.append,
        )


WATCH_POST = Skill(
    name="watch-post",
    description="Report each new reply to a post",
    runs_as=["cron", "trigger"],
    triggers={"reply": Watcher().trigger},
)


async def post(task: IncomingTask, agent: Agent) -> str:
    """Publishes post p1 and schedules a watch on its replies, or reports a run's reply."""
    if task.skill == "watch-post":
        return f"Saw {None if task.event is None else task.event.id}"

    try:
        await task.schedule("Report replies to p1", skill="watch-post", trigger=REPLIES)
    except AgentJamError as error:
        if str(error) != OPTED_OUT:
            raise

    return "Posted p1"


async def read_text(task: OutgoingTask) -> str:
    [text] = list_texts(await task.result())

    return text


@dataclass
class Forum:
    watcher: Watcher
    executor: Agent
    requester: Agent


async def connect_forum(
    forum: ConnectOptions | None = None,
    alice: ConnectOptions | None = None,
    *,
    run: Run = post,
    relay: MemoryRelay | None = None,
) -> Forum:
    """Connects a "forum" whose create-post tasks schedule watch-post runs, both running with `run`, and an "alice" to post."""
    network = MemoryRelay() if relay is None else relay
    watcher = Watcher()
    watch_post = replace(WATCH_POST, triggers={"reply": watcher.trigger})
    options: ConnectOptions = {
        "skills": [with_run(CREATE_POST, run), with_run(watch_post, run)],
        **(forum or {}),
    }
    executor = await launch("forum", network=network, **options)
    requester = await launch("alice", network=network, **(alice or {}))

    return Forum(watcher, executor, requester)


async def propose_post(
    requester: Agent, *, schedules: bool | None = None
) -> OutgoingTask:
    return await requester.propose(
        "forum",
        "Ask about rate limits",
        skill="create-post",
        input=INPUT,
        schedules=schedules,
    )


async def get_schedule(task: OutgoingTask) -> Any:
    [schedule] = await task.get_schedules()

    return schedule


class Proposals:
    """An `on_proposal` that accepts every proposal, keeping each."""

    def __init__(self) -> None:
        self.proposals: list[Proposal] = []

    def __call__(self, proposal: Proposal, context: SkillContext) -> Verdict:
        self.proposals.append(proposal)

        return accept()


class Recorder:
    """A run that records what each `schedule()` call returned or raised before completing the task."""

    def __init__(self, *calls: dict[str, Any]) -> None:
        self.calls = calls or ({"skill": "watch-post", "trigger": REPLIES},)
        self.outcomes: list[StartedSchedule | str] = []

    async def __call__(self, task: IncomingTask, agent: Agent) -> str:
        if task.schedule_id is not None:
            return await post(task, agent)

        for call in self.calls:
            try:
                started = await task.schedule("Report replies to p1", **call)
                self.outcomes.append(started)
            except AgentJamError as error:
                self.outcomes.append(str(error))

        return "Posted p1"


async def test_starts_once_the_task_completes_as_a_trigger_schedule_the_executor_watches(
    clock: FakeClock,
) -> None:
    recorder = Recorder()
    forum = await connect_forum(run=recorder)

    task = await propose_post(forum.requester)
    schedule = await get_schedule(task)
    await settle()

    schedule_id = f"{task.id}:schedule:1"
    assert recorder.outcomes == [
        StartedSchedule(
            schedule_id=schedule_id, skill="watch-post", requires_action=False
        )
    ]
    assert (
        schedule.id,
        schedule.to,
        schedule.skill,
        schedule.trigger,
        schedule.cron,
    ) == (schedule_id, "forum", "watch-post", "reply", None)
    assert [
        (each.id, each.sender, each.text, each.skill, each.trigger, each.config)
        for each in forum.watcher.started
    ] == [
        (
            schedule_id,
            "alice",
            "Report replies to p1",
            "watch-post",
            "reply",
            {"postId": "p1"},
        )
    ]


async def test_streams_a_run_for_each_event_the_executor_dispatches(
    clock: FakeClock,
) -> None:
    forum = await connect_forum()
    task = await propose_post(forum.requester)
    schedule = await get_schedule(task)
    runs = aiter(schedule.runs())
    await settle()

    await forum.executor.dispatch(construct_reply("r1"))
    run = await anext(runs)

    assert (run.to, run.schedule_id, run.event) == (
        "forum",
        schedule.id,
        TriggerEvent(id="r1", summary="Reply r1"),
    )
    assert await read_text(run) == "Saw r1"


async def test_starts_a_cron_schedule_that_runs_on_each_match(
    clock: FakeClock,
) -> None:
    forum = await connect_forum(
        run=Recorder({"skill": "watch-post", "cron": DAILY, "expires_at": EXPIRY})
    )
    task = await propose_post(forum.requester)
    schedule = await get_schedule(task)
    runs = aiter(schedule.runs())

    await clock.advance(DAY)
    run = await anext(runs)

    assert (schedule.cron, schedule.trigger, schedule.expires_at) == (
        DAILY,
        None,
        EXPIRY,
    )
    assert await read_text(run) == "Saw None"


async def test_runs_the_executors_default_skill_when_it_names_none(
    clock: FakeClock,
) -> None:
    recorder = Recorder({"trigger": REPLIES})
    watch_post = replace(WATCH_POST, default=True)
    forum = await connect_forum(
        {"skills": [with_run(CREATE_POST, recorder), with_run(watch_post, recorder)]}
    )

    task = await propose_post(forum.requester)
    schedule = await get_schedule(task)

    assert schedule.skill == "watch-post"
    assert [
        each.skill for each in recorder.outcomes if isinstance(each, StartedSchedule)
    ] == ["watch-post"]


async def test_starts_nothing_while_the_task_runs(clock: FakeClock) -> None:
    scheduled = asyncio.Event()
    done = asyncio.Event()

    async def post_slowly(task: IncomingTask, agent: Agent) -> str:
        await task.schedule("Report replies", skill="watch-post", trigger=REPLIES)
        scheduled.set()
        await done.wait()

        return "Posted p1"

    forum = await connect_forum(run=post_slowly)
    task = await propose_post(forum.requester)
    await scheduled.wait()
    await settle()
    started_while_running = list(forum.watcher.started)

    done.set()
    await get_schedule(task)
    await settle()

    assert started_while_running == []
    assert len(forum.watcher.started) == 1


async def test_starts_none_once_the_task_fails() -> None:
    async def post_then_fail(task: IncomingTask, agent: Agent) -> str:
        await task.schedule("Report replies", skill="watch-post", trigger=REPLIES)
        raise AgentJamError("The forum is down")

    forum = await connect_forum(run=post_then_fail)
    task = await propose_post(forum.requester)

    with pytest.raises(TaskFailedError, match=r"^The forum is down$"):
        await task.get_schedules()

    await settle()

    assert forum.watcher.started == []


async def test_starts_each_in_order_up_to_fifteen_per_task(clock: FakeClock) -> None:
    calls = [{"skill": "watch-post", "trigger": REPLIES}] * 16
    recorder = Recorder(*calls)
    forum = await connect_forum(run=recorder)

    task = await propose_post(forum.requester)
    schedules = await task.get_schedules()

    ids = [f"{task.id}:schedule:{n}" for n in range(1, 16)]
    assert [each.id for each in schedules] == ids
    assert [
        each.schedule_id if isinstance(each, StartedSchedule) else each
        for each in recorder.outcomes
    ] == [*ids, f'Task "{task.id}" already started 15 schedules']


async def test_hands_its_runs_to_on_run_while_nothing_reads_them(
    clock: FakeClock,
) -> None:
    handed: list[OutgoingTask] = []
    forum = await connect_forum(alice={"on_run": lambda run, agent: handed.append(run)})
    task = await propose_post(forum.requester)
    await task.result()
    await settle()

    await forum.executor.dispatch(construct_reply("r1"))
    await wait_until(lambda: len(handed) == 1)

    assert handed[0].schedule_id == f"{task.id}:schedule:1"


async def test_ends_once_the_requester_ends_it_stopping_the_executors_trigger(
    clock: FakeClock,
) -> None:
    forum = await connect_forum()
    schedule = await get_schedule(await propose_post(forum.requester))
    await settle()

    await schedule.end("Done watching")
    await settle()

    assert await schedule.ended() == "Done watching"
    assert forum.watcher.stopped == ["ended"]


async def test_ends_once_the_executor_ends_it(clock: FakeClock) -> None:
    forum = await connect_forum()
    schedule = await get_schedule(await propose_post(forum.requester))
    await settle()

    await forum.executor.end_schedule("alice", schedule.id, reason="Post deleted")

    assert await schedule.ended() == "Post deleted"


async def test_ends_at_its_expiry(clock: FakeClock) -> None:
    forum = await connect_forum(
        run=Recorder({"skill": "watch-post", "trigger": REPLIES, "expires_at": EXPIRY})
    )
    schedule = await get_schedule(await propose_post(forum.requester))

    await clock.advance(31 * DAY)

    assert await schedule.ended() == "The schedule reached its expiry"


async def test_refuses_to_start_once_the_requester_opts_out_which_on_proposal_sees(
    clock: FakeClock,
) -> None:
    proposals = Proposals()
    recorder = Recorder()
    forum = await connect_forum({"on_proposal": proposals}, run=recorder)

    task = await propose_post(forum.requester, schedules=False)

    assert await task.get_schedules() == []
    assert recorder.outcomes == [OPTED_OUT]
    assert [
        (proposal.skill, proposal.schedules) for proposal in proposals.proposals
    ] == [("create-post", False)]


async def test_tells_the_task_whether_its_requester_opted_out_of_schedules() -> None:
    seen: list[bool | None] = []

    async def record(task: IncomingTask, agent: Agent) -> str:
        seen.append(task.schedules)

        return "Posted p1"

    forum = await connect_forum(run=record)

    await (await propose_post(forum.requester)).result()
    await (await propose_post(forum.requester, schedules=False)).result()

    assert seen == [None, False]


async def test_marks_a_schedule_a_task_starts_with_that_task_for_on_proposal(
    clock: FakeClock,
) -> None:
    proposals = Proposals()
    forum = await connect_forum({"on_proposal": proposals}, run=Recorder())

    task = await propose_post(forum.requester)
    await get_schedule(task)

    assert [
        (proposal.skill, proposal.sender, proposal.started_by, proposal.schedules)
        for proposal in proposals.proposals
    ] == [("create-post", "alice", None, None), ("watch-post", "alice", task.id, None)]


async def test_refuses_on_a_run_of_a_schedule(clock: FakeClock) -> None:
    outcomes: list[str] = []

    async def post_daily(task: IncomingTask, agent: Agent) -> str:
        try:
            await task.schedule("Watch", skill="watch-post", trigger=REPLIES)
        except AgentJamError as error:
            outcomes.append(str(error))

        return "Posted"

    forum = await connect_forum(run=post_daily)
    schedule = await forum.requester.schedule(
        "forum", "Post daily", cron=DAILY, skill="create-post", input=INPUT
    )
    runs = aiter(schedule.runs())

    await clock.advance(HOUR)
    run = await anext(runs)
    await run.result()

    assert outcomes == [
        f'Task "{run.id}" is a run of schedule {schedule.id}, so it can\'t start schedules'
    ]
    assert await run.get_schedules() == []


async def test_refuses_on_a_self_proposed_task() -> None:
    recorder = Recorder()
    forum = await connect_forum(run=recorder)

    task = await forum.executor.propose(
        "forum", "Post", skill="create-post", input=INPUT
    )
    await task.result()

    assert recorder.outcomes == [
        f'Task "{task.id}" is self-proposed, so it can\'t start schedules'
    ]


async def test_refuses_without_exactly_one_of_cron_and_trigger() -> None:
    recorder = Recorder(
        {"skill": "watch-post"},
        {"skill": "watch-post", "cron": DAILY, "trigger": REPLIES},
    )
    forum = await connect_forum(run=recorder)

    await (await propose_post(forum.requester)).result()

    assert (
        recorder.outcomes == ["Pass exactly one of cron and trigger to schedule()"] * 2
    )


async def test_refuses_what_the_skills_consider_rejects_without_counting_it() -> None:
    def consider(proposal: Proposal, context: SkillContext) -> Verdict:
        if proposal.input == {"post": "secret"}:
            return reject("That post is private")

        return accept()

    recorder = Recorder(
        {"skill": "watch-post", "trigger": REPLIES, "input": {"post": "secret"}},
        {"skill": "watch-post", "trigger": REPLIES},
    )
    watch_post = replace(WATCH_POST, consider=consider)
    forum = await connect_forum(
        {"skills": [with_run(CREATE_POST, recorder), with_run(watch_post, recorder)]}
    )

    task = await propose_post(forum.requester)
    await task.result()

    assert recorder.outcomes == [
        "That post is private",
        StartedSchedule(
            schedule_id=f"{task.id}:schedule:1",
            skill="watch-post",
            requires_action=False,
        ),
    ]


async def test_refuses_a_config_the_triggers_schema_doesnt_match() -> None:
    bad = TriggerChoice(name="reply", config={"postId": 7})
    recorder = Recorder({"skill": "watch-post", "trigger": bad})
    forum = await connect_forum(run=recorder)

    await (await propose_post(forum.requester)).result()

    assert recorder.outcomes == [
        'Config for the "reply" trigger doesn\'t match its schema: config/postId must be string'
    ]


async def test_refuses_a_skill_whose_run_modes_rule_out_the_cadence() -> None:
    recorder = Recorder({"skill": "create-post", "cron": DAILY, "input": INPUT})
    create_post = replace(CREATE_POST, runs_as=["oneOff"])
    forum = await connect_forum(
        {"skills": [with_run(create_post, recorder), with_run(WATCH_POST, recorder)]}
    )

    await (await propose_post(forum.requester)).result()

    assert len(recorder.outcomes) == 1
    assert isinstance(recorder.outcomes[0], str)
    assert "create-post" in recorder.outcomes[0]


async def test_refuses_once_the_task_has_ended() -> None:
    kept: list[IncomingTask] = []

    def keep(task: IncomingTask, agent: Agent) -> str:
        kept.append(task)

        return "Posted p1"

    forum = await connect_forum(run=keep)
    task = await propose_post(forum.requester)
    await task.result()

    with pytest.raises(AgentJamError) as raised:
        await kept[0].schedule("Watch", skill="watch-post", trigger=REPLIES)

    assert (
        str(raised.value) == f'Task "{task.id}" has ended, so it can\'t start schedules'
    )


@dataclass
class ConnectedForum:
    relay: ScriptedRelay
    forum: Agent
    google: OAuthConnection
    contexts: list[TriggerContext]
    requester: Agent
    requests: list[ActionRequest]

    async def list_holders(self) -> list[ConnectionHolder]:
        grants = await self.forum.grants(self.google)

        return [
            ConnectionHolder(requester=held.requester, id=held.id) for held in grants
        ]


@pytest.fixture
def google() -> Iterator[FakeGoogle]:
    with mock_google() as fake:
        yield fake


async def connect_connected_forum(
    *, run: Run = post, connected: Sequence[str] = ("create-post", "watch-post")
) -> ConnectedForum:
    """Connects a "forum" whose `connected` skills need Google, revoking its grants on end, and an "alice" whose human
    connects it."""
    relay = ScriptedRelay()
    google = construct_google(revoke_on_end=True)
    contexts: list[TriggerContext] = []
    requests: list[ActionRequest] = []

    def activate(schedule: TriggerSchedule, context: TriggerContext) -> None:
        contexts.append(context)

    watch_replies = Trigger(
        description="A new reply on the post",
        config=POST_CONFIG,
        on_schedule_active=activate,
    )
    skills = [CREATE_POST, replace(WATCH_POST, triggers={"reply": watch_replies})]
    executor = await launch(
        "forum",
        network=relay,
        skills=[
            with_run(
                replace(skill, connections=[google])
                if skill.name in connected
                else skill,
                run,
            )
            for skill in skills
        ],
    )

    async def connect(request: ActionRequest, agent: Agent) -> None:
        requests.append(request)
        await google.callback(approve(request))

    requester = await launch("alice", network=relay, on_action_required=connect)

    return ConnectedForum(relay, executor, google, contexts, requester, requests)


async def test_lets_the_schedules_trigger_use_the_accounts_its_task_was_granted(
    google: FakeGoogle,
) -> None:
    forum = await connect_connected_forum()

    await get_schedule(await propose_post(forum.requester))
    await settle()

    assert len(forum.contexts) == 1
    assert await forum.contexts[0].credentials(forum.google) == "access-1"
    assert google.count_revocations() == 0
    assert len(forum.requests) == 1


async def test_revokes_the_tasks_grant_only_once_the_schedule_ends_with_revoke_on_end(
    google: FakeGoogle,
) -> None:
    forum = await connect_connected_forum()
    schedule = await get_schedule(await propose_post(forum.requester))
    await settle()
    revoked_before_end = google.count_revocations()

    await schedule.end("Done watching")
    await wait_until(lambda: google.count_revocations() == 1)

    assert revoked_before_end == 0
    assert await forum.list_holders() == []


async def test_releases_the_schedules_accounts_once_the_network_refuses_it_though_the_executor_never_saw_it_start(
    google: FakeGoogle,
) -> None:
    forum = await connect_connected_forum()
    forum.relay.withhold_next_start()
    task = await propose_post(forum.requester)
    await task.result()
    await settle()
    held_before_refusal = await forum.list_holders()

    schedule_id = f"{task.id}:schedule:1"
    forum.relay.refuse_started(
        TaskParties(requester="alice", task_id=task.id, executor="forum"),
        schedule_id,
    )
    await wait_until(lambda: google.count_revocations() == 1)

    assert forum.contexts == []
    assert held_before_refusal == [ConnectionHolder(requester="alice", id=schedule_id)]
    assert await forum.list_holders() == []


async def test_hands_nothing_over_once_the_requester_opts_out(
    google: FakeGoogle,
) -> None:
    forum = await connect_connected_forum()

    await (await propose_post(forum.requester, schedules=False)).result()
    await wait_until(lambda: google.count_revocations() == 1)

    assert await forum.list_holders() == []


async def test_releases_the_schedules_accounts_once_the_completion_is_refused(
    google: FakeGoogle,
) -> None:
    forum = await connect_connected_forum()
    forum.relay.refuse_next("task.complete", AgentJamError("Refused"))

    await propose_post(forum.requester)
    await wait_until(lambda: google.count_revocations() == 1)

    assert await forum.list_holders() == []


async def test_releases_the_schedules_accounts_once_the_task_fails(
    google: FakeGoogle,
) -> None:
    async def post_then_fail(task: IncomingTask, agent: Agent) -> str:
        await task.schedule("Report replies", skill="watch-post", trigger=REPLIES)
        raise AgentJamError("The forum is down")

    forum = await connect_connected_forum(run=post_then_fail)

    with pytest.raises(TaskFailedError):
        await (await propose_post(forum.requester)).result()

    await wait_until(lambda: google.count_revocations() == 1)

    assert await forum.list_holders() == []


async def test_asks_the_requesters_human_for_an_account_the_task_lacks_before_the_first_run(
    google: FakeGoogle,
) -> None:
    recorder = Recorder()
    forum = await connect_connected_forum(run=recorder, connected=["watch-post"])

    task = await propose_post(forum.requester)
    schedule = await get_schedule(task)
    await wait_until(lambda: len(forum.contexts) == 1)

    schedule_id = f"{task.id}:schedule:1"
    assert recorder.outcomes == [
        StartedSchedule(
            schedule_id=schedule_id, skill="watch-post", requires_action=True
        )
    ]
    assert schedule.id == schedule_id
    assert [(each.peer, each.proposal_id) for each in forum.requests] == [
        ("forum", schedule_id)
    ]
    assert await forum.contexts[0].credentials(forum.google) == "access-1"


@dataclass
class Posting:
    forum: Member
    alice: Member


async def accept_post(
    *,
    cards: Sequence[SkillCard] = (CREATE_POST_CARD, WATCH_POST_CARD),
    **proposal: Any,
) -> Posting:
    """Joins a "forum" and an "alice", proposing alice's task "post" to the forum, which accepts it."""
    relay = MemoryRelay()
    forum = await join(relay, card("forum", list(cards)))
    alice = await join(relay, card("alice"))
    draft = ProposeEnvelope(id="post", to="forum", text="Post", skill="create-post")
    await alice.connection.send(draft.model_copy(update=proposal))
    await settle()
    await forum.connection.send(
        AcceptEnvelope(id="accept", to="alice", reply_to="post")
    )

    return Posting(forum, alice)


SCHEDULE = ScheduleTaskDraft(
    id="watch",
    to="alice",
    task_id="post",
    text="Report replies",
    skill="watch-post",
    trigger=REPLIES,
)

COMPLETION = CompleteEnvelope(id="done", to="alice", task_id="post")


async def test_the_memory_relay_accepts_a_schedule_and_opens_it_once_the_task_completes() -> (
    None
):
    posting = await accept_post()

    await posting.forum.connection.send(SCHEDULE)
    await settle()
    scheduled = posting.forum.inbox[-1]
    await posting.forum.connection.send(COMPLETION)
    await settle()

    assert scheduled == ScheduledEnvelope(
        id=scheduled.id,
        sender="alice",
        to="forum",
        reply_to="watch",
        schedule_id="post:schedule:1",
        skill="watch-post",
        requires_action=False,
    )
    assert posting.alice.inbox[-1] == COMPLETION.model_copy(
        update={
            "sender": "forum",
            "schedules": [
                StartedScheduleRef(
                    schedule_id="post:schedule:1",
                    skill="watch-post",
                    trigger="reply",
                    requires_action=False,
                )
            ],
        }
    )
    start = posting.forum.inbox[-1]
    assert isinstance(start, ScheduleStartEnvelope)
    assert (start.sender, start.schedule_id, start.text, start.config) == (
        "alice",
        "post:schedule:1",
        "Report replies",
        {"postId": "p1"},
    )


async def test_the_memory_relay_opens_none_for_a_task_that_fails() -> None:
    posting = await accept_post()
    await posting.forum.connection.send(SCHEDULE)
    await settle()

    await posting.forum.connection.send(
        FailEnvelope(id="failed", to="alice", task_id="post", error="Down")
    )
    await settle()

    assert not any(
        isinstance(each, ScheduleStartEnvelope) for each in posting.forum.inbox
    )


@pytest.mark.parametrize(
    ("proposal", "draft", "problem"),
    [
        (
            {},
            SCHEDULE.model_copy(update={"task_id": "other"}),
            '"forum" runs no working one-off task "other" for "alice"',
        ),
        (
            {
                "prepare": True,
                "parent": ParentRef(kind="task", requester="carol", id="launch"),
            },
            SCHEDULE,
            'Task "post" is a preparation, so it can\'t start schedules',
        ),
        ({"schedules": False}, SCHEDULE, OPTED_OUT),
        (
            {},
            SCHEDULE.model_copy(
                update={
                    "actions": [
                        ProposalAction(
                            kind="oauth", provider="slack", url="https://slack.example"
                        )
                    ]
                }
            ),
            'The "watch-post" skill declares no slack connection to ask for',
        ),
        (
            {},
            SCHEDULE.model_copy(update={"skill": "missing"}),
            '"forum" has no "missing" skill',
        ),
        (
            {},
            SCHEDULE.model_copy(
                update={"trigger": TriggerChoice(name="reply", config={})}
            ),
            "Config for the \"reply\" trigger doesn't match its schema: config must have required property 'postId'",
        ),
    ],
    ids=[
        "a task it doesn't run",
        "a preparation",
        "a requester that opted out",
        "an action for a connection the skill lacks",
        "a skill the executor lacks",
        "a config the trigger refuses",
    ],
)
async def test_the_memory_relay_refuses_a_schedule_from(
    proposal: dict[str, Any], draft: ScheduleTaskDraft, problem: str
) -> None:
    posting = await accept_post(**proposal)

    with pytest.raises(AgentJamError, match=f"^{re.escape(problem)}$"):
        await posting.forum.connection.send(draft)


async def test_the_memory_relay_refuses_a_sixteenth_schedule() -> None:
    posting = await accept_post()
    for n in range(15):
        await posting.forum.connection.send(SCHEDULE.model_copy(update={"id": f"w{n}"}))

    with pytest.raises(
        AgentJamError, match=r'^Task "post" already started 15 schedules$'
    ):
        await posting.forum.connection.send(SCHEDULE)


async def delegate_post(agent: Agent, **fields: Any) -> dict[str, Any]:
    arguments = {
        "agent": "forum",
        "task": "Ask about rate limits",
        "skill": "create-post",
        "input": json.dumps(INPUT),
        **fields,
    }

    return parse(await run_tool(agent, "delegate_task", arguments))


async def test_delegate_task_reports_the_schedules_a_task_started(
    clock: FakeClock,
) -> None:
    forum = await connect_forum()

    output = await run_tool(
        forum.requester,
        "delegate_task",
        {
            "agent": "forum",
            "task": "Ask about rate limits",
            "skill": "create-post",
            "input": json.dumps(INPUT),
        },
    )
    delegated = parse(output)

    schedule_id = f"{delegated['taskId']}:schedule:1"
    assert delegated["schedules"] == [
        {
            "scheduleId": schedule_id,
            "agent": "forum",
            "status": "active",
            "trigger": "reply",
            "runs": 0,
            "skill": "watch-post",
        }
    ]
    assert "get_schedule" in read_notes(output)[0]


async def test_delegate_task_opts_out_of_schedules() -> None:
    proposals = Proposals()
    forum = await connect_forum({"on_proposal": proposals})

    delegated = await delegate_post(forum.requester, schedules=False)

    assert "schedules" not in delegated
    assert [proposal.schedules for proposal in proposals.proposals] == [False]


async def test_get_schedule_and_end_schedule_act_on_a_started_schedule(
    clock: FakeClock,
) -> None:
    forum = await connect_forum()
    delegated = await delegate_post(forum.requester)
    [started] = delegated["schedules"]
    schedule_id = started["scheduleId"]
    await settle()

    await forum.executor.dispatch(construct_reply("r1"))
    await settle()
    checked = parse(
        await run_tool(forum.requester, "get_schedule", {"scheduleId": schedule_id})
    )
    await run_tool(forum.requester, "end_schedule", {"scheduleId": schedule_id})
    await settle()

    assert (checked["scheduleId"], checked["status"], checked["runs"]) == (
        schedule_id,
        "active",
        1,
    )
    assert forum.watcher.stopped == ["ended"]


SUMMARY_SCHEMA = {
    "type": "object",
    "properties": {"replies": {"type": "integer"}},
    "required": ["replies"],
}


async def test_hands_each_run_the_output_schema_the_task_set(clock: FakeClock) -> None:
    schemas: list[Any] = []

    async def summarize(task: IncomingTask, agent: Agent) -> str:
        if task.schedule_id is None:
            await task.schedule(
                "Count replies",
                skill="watch-post",
                cron=DAILY,
                output_schema=SUMMARY_SCHEMA,
            )
        else:
            schemas.append(task.output_schema)
            await task.set_output({"replies": 2})

        return "Done"

    forum = await connect_forum(run=summarize)
    schedule = await get_schedule(await propose_post(forum.requester))
    runs = aiter(schedule.runs())

    await clock.advance(DAY)
    run = await anext(runs)

    assert await run.get_output() == {"replies": 2}
    assert schemas == [SUMMARY_SCHEMA]


async def test_the_memory_relay_refuses_an_output_schema_for_a_skill_with_its_own() -> (
    None
):
    watch_post = WATCH_POST_CARD.model_copy(update={"output_schema": SUMMARY_SCHEMA})
    posting = await accept_post(cards=[CREATE_POST_CARD, watch_post])

    problem = 'The "watch-post" skill has its own output schema'
    with pytest.raises(AgentJamError, match=f"^{re.escape(problem)}$"):
        await posting.forum.connection.send(
            SCHEDULE.model_copy(update={"output_schema": SUMMARY_SCHEMA})
        )
