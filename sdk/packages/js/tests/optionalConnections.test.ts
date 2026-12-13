import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fromAISDK } from "../src/adapters/ai.js";
import type { ActionRequest, Skill } from "../src/index.js";
import {
  accept,
  AgentJamError,
  create,
  MemoryRelay,
  secretConnection,
} from "../src/index.js";
import { githubConnection } from "../src/platforms/github.js";
import { googleConnection } from "../src/platforms/google.js";
import {
  card,
  flush,
  idTokenOf,
  join,
  launch,
  type LaunchOptions,
  openCard,
} from "./helpers.js";
import { ScriptedRelay } from "./scriptedRelay.js";

const gmail = "https://www.googleapis.com/auth/gmail.readonly";

const google = googleConnection({
  scopes: [gmail],
  clientId: "client-id",
  clientSecret: "client-secret",
  redirectUri: "https://executor.example/oauth/callback",
});

const github = githubConnection({
  scopes: ["repo"],
  clientId: "client-id",
  clientSecret: "client-secret",
  redirectUri: "https://executor.example/oauth/callback",
});

const research = {
  name: "research",
  description: "Researches a topic, reading your mail when it helps",
  connections: [github],
  optionalConnections: [google],
} satisfies Skill;

const urlOf = ({ actions }: ActionRequest, provider = "google") => {
  const action = actions.find((candidate) => candidate.provider === provider);
  if (!action) throw new Error(`Expected a ${provider} action`);

  return new URL(action.url);
};

/** The callback URL the provider redirects the human to after they open the request's link. */
const approve = (request: ActionRequest, provider = "google") =>
  `/oauth/callback?code=code-1&state=${urlOf(request, provider).searchParams.get("state")}`;

/** Connects a "researcher" whose skill needs GitHub and may use Google, and an "alice" that hears what her human must do. */
const setup = async (researcher: Partial<LaunchOptions> = {}) => {
  const relay = new ScriptedRelay();
  const requests: ActionRequest[] = [];
  const heard: PromiseWithResolvers<ActionRequest>[] = [];
  const nth = (index: number) => (heard[index] ??= Promise.withResolvers());
  let taken = 0;

  await launch({
    name: "researcher",
    network: relay,
    skills: [research],
    run: async () => "Researched",
    ...researcher,
  });

  const requester = await launch({
    name: "alice",
    network: relay,
    onActionRequired: (request) => {
      nth(requests.length).resolve(request);
      requests.push(request);
    },
  });

  const next = () => nth(taken++).promise;
  return { relay, requester, requests, next };
};

const proposeResearch = (
  requester: Awaited<ReturnType<typeof setup>>["requester"],
) =>
  requester.propose("researcher", "Research rate limits", {
    skill: "research",
  });

const fetch = vi.fn<typeof globalThis.fetch>();

beforeEach(() => {
  fetch.mockReset();
  fetch.mockImplementation(async () =>
    Response.json({
      access_token: "access-1",
      expires_in: 3600,
      id_token: idTokenOf({ sub: "1234" }),
    }),
  );
  vi.stubGlobal("fetch", fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("optional connections", () => {
  it("show on the skill's card, marked optional", async () => {
    const { requester } = await setup();

    const [found] = await requester.find({ skill: "research" });

    expect(found?.skills).toEqual([
      {
        name: "research",
        description: research.description,
        connections: [
          { provider: "github", scopes: { default: ["repo"] } },
          {
            provider: "google",
            scopes: { default: [gmail] },
            optional: true,
          },
        ],
      },
      openCard,
    ]);
  });

  it("aren't asked for before a task starts", async () => {
    const { requester, next } = await setup();

    const task = await proposeResearch(requester);
    const request = await next();

    expect(request.actions.map(({ provider }) => provider)).toEqual(["github"]);
    expect(task.actions).toHaveLength(1);
  });

  it("ask the human once a task reads one they haven't connected, then hand it the token", async () => {
    const { requester, next } = await setup({
      run: async (task) => `Token ${await task.credentials(google)}`,
    });

    const task = await proposeResearch(requester);
    await github.callback(approve(await next(), "github"));
    const request = await next();
    await google.callback(approve(request));

    expect(request).toMatchObject({
      peer: "researcher",
      proposalId: task.id,
      actions: [
        {
          kind: "oauth",
          provider: "google",
          reason: expect.stringContaining("google"),
        },
      ],
    });
    await expect(task.result()).resolves.toMatchObject([
      { text: "Token access-1" },
    ]);
  });

  it("ask only once for a task that reads one several times", async () => {
    const { requester, requests, next } = await setup({
      run: async (task) => {
        const tokens = await Promise.all([
          task.credentials(google),
          task.account(google),
        ]);

        return `Read ${tokens.length}`;
      },
    });

    const task = await proposeResearch(requester);
    await github.callback(approve(await next(), "github"));
    await google.callback(approve(await next()));
    await task.result();

    expect(requests).toHaveLength(2);
  });

  it("aren't asked for again once the human connected them", async () => {
    const { requester, requests, next } = await setup({
      run: async (task) => `Token ${await task.credentials(google)}`,
    });
    const first = await proposeResearch(requester);
    await github.callback(approve(await next(), "github"));
    await google.callback(approve(await next()));
    await first.result();

    const second = await proposeResearch(requester);

    await expect(second.result()).resolves.toMatchObject([
      { text: "Token access-1" },
    ]);
    expect(requests).toHaveLength(2);
  });

  it("send a secret connection's requests once its human connected it", async () => {
    const statuspage = secretConnection({ provider: "statuspage" });
    const relay = new MemoryRelay({
      secrets: { statuspage: { baseUrl: "https://statuspage.test" } },
    });
    await launch({
      name: "reporter",
      network: relay,
      skills: [
        {
          name: "report",
          description: "Reports incidents",
          optionalConnections: [statuspage],
        },
      ],
      run: async (task) => {
        const response = await task.connectionFetch(statuspage)("/incidents");

        return `Status ${response.status}`;
      },
    });
    const requester = await launch({ name: "alice", network: relay });

    const task = await requester.propose("reporter", "Report", {
      skill: "report",
    });

    await expect(task.result()).resolves.toMatchObject([
      { text: "Status 200" },
    ]);
  });

  it("are asked for up front once the skill's accept() requires them", async () => {
    const { requester, next } = await setup({
      skills: [{ ...research, consider: () => accept({ require: [google] }) }],
    });

    await proposeResearch(requester);
    const request = await next();

    expect(request.actions.map(({ provider }) => provider)).toEqual([
      "github",
      "google",
    ]);
  });

  it("are asked for up front once onProposal requires them", async () => {
    const { requester, next } = await setup({
      onProposal: () => accept({ require: [google] }),
    });

    await proposeResearch(requester);
    const request = await next();

    expect(request.actions.map(({ provider }) => provider)).toEqual([
      "github",
      "google",
    ]);
  });

  it("can't be required unless the skill lists them as optional", async () => {
    const { requester } = await setup({
      skills: [{ ...research, consider: () => accept({ require: [github] }) }],
    });

    await expect(proposeResearch(requester)).rejects.toThrow(
      'The "research" skill has no optional github connection, so accept() can\'t require it',
    );
  });

  it("are refused in both lists of one skill", async () => {
    const both = { ...research, optionalConnections: [github] };

    await expect(
      launch({
        name: "researcher",
        network: new MemoryRelay(),
        skills: [both],
      }),
    ).rejects.toThrow(
      new AgentJamError(
        'The "research" skill lists its github connection more than once, so it can\'t be both required and optional',
      ),
    );
  });

  it("are refused in both lists of a skill passed only to connect()", async () => {
    const handle = await create({
      name: "researcher",
      network: new MemoryRelay(),
      skills: [research],
    });

    await expect(
      handle.connect({
        skills: [{ ...research, optionalConnections: [github] }],
      }),
    ).rejects.toThrow(
      new AgentJamError(
        'The "research" skill lists its github connection in both connections and optionalConnections',
      ),
    );
  });

  it("stay required once a screen accepts the proposal", async () => {
    const { requester, next } = await setup({
      onProposal: () => accept({ require: [google] }),
      screen: { judge: () => ({ fit: "full", reason: "Fits", missing: [] }) },
    });

    await proposeResearch(requester);
    const request = await next();

    expect(request.actions.map(({ provider }) => provider)).toEqual([
      "github",
      "google",
    ]);
  });

  it("are left off an accept() that requires none", () => {
    expect(accept({ require: [] })).toEqual({ accepted: true });
  });

  it("are published by an adapter's default skill", () => {
    const { openSkill: build } = fromAISDK({
      model: new MockLanguageModelV4(),
    });

    expect(
      build({ description: "Takes any task", optionalConnections: [google] }),
    ).toMatchObject({ optionalConnections: [google] });
  });
});

describe("the memory relay", () => {
  it("refuses a card listing a provider among both a skill's connections and its optional ones", async () => {
    const relay = new MemoryRelay();
    const connection = { provider: "google", scopes: { default: [gmail] } };

    const created = relay.create("researcher", {
      description: "Researches",
      skills: [
        {
          name: "research",
          description: "Researches",
          connections: [connection, { ...connection, optional: true }],
        },
      ],
    });

    await expect(created).rejects.toThrow(
      'The "research" skill lists its google connection more than once',
    );
  });

  it("lets a schedule a task starts ask for an optional connection", async () => {
    const relay = new MemoryRelay();
    const researcher = await join(
      relay,
      card("researcher", [
        {
          name: "research",
          description: "Researches",
          runsAs: ["oneOff", "cron"],
          connections: [
            {
              provider: "google",
              scopes: { default: [gmail] },
              optional: true,
            },
          ],
        },
      ]),
    );
    const alice = await join(relay, card("alice"));
    await alice.connection.send({
      type: "task.propose",
      id: "first",
      to: "researcher",
      text: "Research",
      skill: "research",
    });
    await flush();
    await researcher.connection.send({
      type: "task.accept",
      id: "accept",
      to: "alice",
      replyTo: "first",
    });

    await researcher.connection.send({
      type: "task.schedule",
      id: "start",
      to: "alice",
      taskId: "first",
      text: "Research daily",
      skill: "research",
      cron: { expression: "0 9 * * *" },
      actions: [
        { kind: "oauth", provider: "google", url: "https://google.example" },
      ],
    });
    await flush();

    expect(researcher.inbox.at(-1)).toMatchObject({
      type: "task.scheduled",
      requiresAction: true,
    });
  });
});
