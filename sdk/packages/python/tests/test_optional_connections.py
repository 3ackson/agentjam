import asyncio
from collections.abc import Callable, Iterator
from typing import Any

import httpx
import pytest

from agentjam import (
    ActionRequest,
    Agent,
    AgentJamError,
    ConnectionCard,
    DeclaredConnection,
    IncomingTask,
    MemoryRelay,
    Proposal,
    ProposalAction,
    SecretStub,
    Skill,
    SkillConnection,
    SkillContext,
    TaskCommittedError,
    Verdict,
    accept,
    create,
)
from agentjam._agent_access import OPTIONAL_ACCESS
from agentjam._connections import CredentialSource
from agentjam.grafana import grafana_connection
from tests.credentials import (
    FakeGoogle,
    Setup,
    approve,
    await_first_run,
    construct_google,
    mock_google,
    propose_inbox,
    read_text,
    read_url,
    schedule_inbox,
    setup,
)
from tests.helpers import (
    Run,
    launch,
    list_texts,
    start_first_runs_right_away,
    with_run,
)
from tests.scripted_relay import ScriptedRelay
from tests.sources import ConnectedSource

GITHUB = ConnectedSource("github", ["repo"])


@pytest.fixture(autouse=True)
def google_api() -> Iterator[FakeGoogle]:
    start_first_runs_right_away()

    with mock_google() as fake:
        yield fake


def construct_optional_inbox(
    connection: DeclaredConnection, **fields: Any
) -> Skill[Any, Any]:
    return Skill(
        name="inbox",
        description="Summarizes your inbox",
        optional_connections=[connection],
        **fields,
    )


def read_token(connection: CredentialSource) -> Run:
    async def read(task: IncomingTask, agent: Agent) -> str:
        return f"Token {await task.credentials(connection)}"

    return read


async def setup_optional(run: Run | None = None) -> Setup:
    """Sets up an "inbox" executor whose skill lists Google as an optional connection and runs with `run`, which
    defaults to reading Google's token."""
    google = construct_google()
    inbox = construct_optional_inbox(google)

    return await setup(google, skills=[with_run(inbox, run or read_token(google))])


def construct_considering(
    *require: DeclaredConnection,
) -> Callable[[Proposal, SkillContext], Verdict]:
    def consider(proposal: Proposal, context: SkillContext) -> Verdict:
        return accept(require=list(require))

    return consider


async def test_advertises_optional_connections_as_optional_on_the_skills_card() -> None:
    skill = Skill(
        name="triage",
        description="Triages email",
        connections=[SkillConnection(provider="gmail", scopes=["read"])],
        optional_connections=[SkillConnection(provider="slack", scopes=["chat"])],
    )

    handle = await create("inbox", network=MemoryRelay(), skills=[skill])
    [card] = handle.card.skills

    assert card.connections == [
        ConnectionCard(provider="gmail", scopes={"default": ["read"]}),
        ConnectionCard(provider="slack", scopes={"default": ["chat"]}, optional=True),
    ]
    assert card.to_wire()["connections"][1] == {
        "provider": "slack",
        "scopes": {"default": ["chat"]},
        "optional": True,
    }


async def test_refuses_a_skill_that_declares_a_provider_both_required_and_optional() -> (
    None
):
    skill = Skill(
        name="triage",
        description="Triages email",
        connections=[SkillConnection(provider="gmail", scopes=["read"])],
        optional_connections=[SkillConnection(provider="gmail", scopes=["send"])],
    )

    with pytest.raises(
        AgentJamError,
        match=r'^The "triage" skill declares its gmail connection more than once',
    ):
        await create("inbox", network=MemoryRelay(), skills=[skill])


async def test_starts_a_task_without_asking_for_an_optional_connection_it_never_reads() -> (
    None
):
    started = await setup_optional(lambda task, agent: "Done")

    task = await propose_inbox(started.requester)

    assert read_text(await task.result()) == "Done"
    assert started.requests == []


async def test_asks_for_an_optional_connection_the_first_time_a_task_reads_it_then_goes_on() -> (
    None
):
    started = await setup_optional()

    task = await propose_inbox(started.requester)
    request = await started.next()
    required = ProposalAction(
        kind="oauth",
        provider="google",
        url=str(read_url(request)),
        reason=OPTIONAL_ACCESS,
    )

    assert request == ActionRequest(
        peer="inbox", proposal_id=task.id, actions=[required]
    )
    assert task.actions == [required]

    await started.google.callback(approve(request))

    assert read_text(await task.result()) == "Token access-1"
    assert task.actions == []


async def test_asks_once_per_task_however_often_it_reads_an_optional_connection() -> (
    None
):
    google = construct_google()

    async def perform(task: IncomingTask, agent: Agent) -> str:
        account = await task.account(google)
        token = await task.credentials(google)

        return f"{account.id if account else None} {token}"

    started = await setup(
        google, skills=[with_run(construct_optional_inbox(google), perform)]
    )

    task = await propose_inbox(started.requester)
    await started.google.callback(approve(await started.next()))

    assert read_text(await task.result()) == "1234 access-1"
    assert len(started.requests) == 1


async def test_hands_out_an_optional_connection_the_human_already_connected_without_asking() -> (
    None
):
    inbox = construct_optional_inbox(GITHUB)
    started = await setup(skills=[with_run(inbox, read_token(GITHUB))])

    task = await propose_inbox(started.requester)

    assert read_text(await task.result()) == "Token token"
    assert started.requests == []


async def test_asks_a_runs_human_for_an_optional_connection_through_its_schedule() -> (
    None
):
    started = await setup_optional()

    schedule = await schedule_inbox(started.requester)
    first_run = await_first_run(schedule)
    request = await started.next()
    run = await first_run

    assert (request.peer, request.proposal_id) == ("inbox", run.id)
    assert [(each.provider, each.reason) for each in request.actions] == [
        ("google", OPTIONAL_ACCESS)
    ]

    await started.google.callback(approve(request))

    assert read_text(await run.result()) == "Token access-1"

    await schedule.end()


async def test_fails_a_committed_task_that_reads_an_optional_connection_its_human_never_connected() -> (
    None
):
    google = construct_google()

    async def perform(task: IncomingTask, agent: Agent) -> str:
        await task.commit()

        return f"Token {await task.credentials(google)}"

    inbox = construct_optional_inbox(google, irreversible=True)
    started = await setup(google, skills=[with_run(inbox, perform)])
    started.relay.refuse_next(
        "connection.required", TaskCommittedError("The task was committed")
    )

    task = await propose_inbox(started.requester)

    with pytest.raises(AgentJamError, match="The task was committed"):
        await task.result()


async def test_requires_the_optional_connections_consider_accepts_with_before_the_task_starts() -> (
    None
):
    google = construct_google()
    performed: list[str] = []

    async def perform(task: IncomingTask, agent: Agent) -> str:
        performed.append(task.id)

        return f"Token {await task.credentials(google)}"

    inbox = construct_optional_inbox(google, consider=construct_considering(google))
    started = await setup(google, skills=[with_run(inbox, perform)])

    task = await propose_inbox(started.requester)
    request = await started.next()

    assert request == ActionRequest(
        peer="inbox",
        proposal_id=task.id,
        actions=[
            ProposalAction(kind="oauth", provider="google", url=str(read_url(request)))
        ],
    )
    assert performed == []

    await started.google.callback(approve(request))

    assert read_text(await task.result()) == "Token access-1"
    assert len(started.requests) == 1


async def test_requires_the_optional_connections_on_proposal_accepts_with() -> None:
    google = construct_google()

    def gate(proposal: Proposal, context: SkillContext) -> Verdict:
        return accept(require=[google])

    inbox = construct_optional_inbox(google)
    started = await setup(
        google, skills=[with_run(inbox, read_token(google))], on_proposal=gate
    )

    task = await propose_inbox(started.requester)
    request = await started.next()

    assert [(each.provider, each.reason) for each in request.actions] == [
        ("google", None)
    ]

    await started.google.callback(approve(request))

    assert read_text(await task.result()) == "Token access-1"


@pytest.mark.parametrize(
    ("skill", "provider"),
    [
        (
            lambda google: Skill(
                name="inbox",
                description="Summarizes your inbox",
                connections=[google],
                consider=construct_considering(google),
            ),
            "google",
        ),
        (
            lambda google: construct_optional_inbox(
                google, consider=construct_considering(GITHUB)
            ),
            "github",
        ),
    ],
)
async def test_refuses_to_require_a_connection_that_isnt_one_of_the_skills_optional_ones(
    skill: Any, provider: str
) -> None:
    google = construct_google()
    started = await setup(google, skills=[with_run(skill(google), read_token(google))])

    with pytest.raises(
        AgentJamError,
        match=rf'The "inbox" skill has no optional {provider} connection, so accept\(\) can\'t require it',
    ):
        await propose_inbox(started.requester)


async def test_sends_requests_through_an_optional_secret_connection_the_human_set_up() -> (
    None
):
    grafana = grafana_connection()
    answered = asyncio.get_running_loop().create_future()

    def answer(request: httpx.Request) -> httpx.Response:
        answered.set_result(str(request.url))

        return httpx.Response(200, text="ok")

    async def search(task: IncomingTask, agent: Agent) -> str:
        response = await task.connection_fetch(grafana)("/api/search")

        return f"{response.status_code} {response.text}"

    relay = ScriptedRelay(secrets={"grafana": SecretStub(fetch=answer)})
    investigate = Skill(
        name="investigate",
        description="Investigates an alert",
        optional_connections=[grafana],
    )

    await launch("factory", network=relay, skills=[with_run(investigate, search)])
    requester = await launch("alice", network=relay)

    task = await requester.propose("factory", "Why?", skill="investigate")

    assert list_texts(await task.result()) == ["200 ok"]
    assert await answered == "https://grafana.test/api/search"
