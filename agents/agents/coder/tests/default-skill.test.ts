import { ModelServices } from "@agentjam/lib-models";
import {
  FakeMcpServer,
  MOCK_FINISH_REASON,
  MOCK_USAGE,
  readToolData,
  type FakeMcpTool,
} from "@agentjam/lib-testing";
import {
  artifact,
  create,
  MemoryRelay,
  type Agent,
  type IncomingTask,
} from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AGENT_NAME,
  EXPLORE_REPOSITORY_SKILL_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  MAINTAIN_REPOSITORY_SKILL_NAME,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { implementChangeInputSchema } from "../src/agent/skills/implementChange.js";
import { GITHUB_MCP_URL } from "../src/catalog/constants.js";
import { GitHubServices } from "../src/github/services.js";
import {
  ANSWER_FILE_PATH,
  MAX_REQUESTER_CALLS,
  PULL_REQUEST_BODY_FILE_PATH,
  PULL_REQUEST_FILE_PATH,
} from "../src/pi/constants.js";
import type { RequesterCall } from "../src/pi/types.js";
import { RequesterToolServices } from "../src/requesterTools/services.js";
import { CATALOG_DIRECTORY, REPO_DIRECTORY } from "../src/sandbox/constants.js";
import { CodingSandbox } from "../src/sandbox/services.js";
import type { CodingRunResult } from "../src/sandbox/types.js";
import {
  fakeSandbox,
  REPOSITORY,
  textArtifact,
  USER,
  type FakeSandbox,
} from "./fakes.js";

vi.mock("../src/connections/constants.js", () => ({
  githubOAuth: {
    provider: "github-app",
    scopes: [],
    authorize: async () => undefined,
    token: async () => "gh-test-token",
    release: async () => {},
    watch: () => () => {},
  },
}));

vi.mock("../src/checkpoints/commands.js");

vi.mock("../src/conversations/commands.js");

vi.mock("../src/credentials/commands.js");

vi.mock("../src/reviews/commands.js");

vi.mock("../src/sandbox/services.js", () => ({
  CodingSandbox: {
    supportsModel: vi.fn(),
    boot: vi.fn(),
    reconnect: vi.fn(),
    adopt: vi.fn(),
  },
}));

vi.mock("../src/snapshots/services.js", () => ({
  RepoSnapshotServices: {
    claim: async () => undefined,
    replace: async () => {},
  },
}));

const REQUEST = "Trim coupon codes in https://github.com/acme/widgets";

const PULL_REQUEST_URL = "https://github.com/acme/widgets/pull/12";

const REPOSITORY_REF = { owner: "acme", name: "widgets" };

const CATALOG_TOOL_NAMES = ["searchTools", "callTool"];

const NETWORK_TOOL_NAMES = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

const HELPER_NAME = "helper";

const summarize = (part: string): RequesterCall => ({
  tool: "delegateTask",
  input: {
    agent: HELPER_NAME,
    skill: "Summarize",
    task: `Summarize the ${part}`,
    wait: false,
  },
});

const WEEKLY_UPKEEP: RequesterCall = {
  tool: "scheduleForRequester",
  input: {
    skill: MAINTAIN_REPOSITORY_SKILL_NAME,
    task: "Take one piece of upkeep each week",
    input: JSON.stringify({ repository: "acme/widgets" }),
    cron: "0 6 * * 1",
  },
};

const EXPLORE_COUPONS: RequesterCall = {
  tool: "runSkill",
  input: {
    skill: EXPLORE_REPOSITORY_SKILL_NAME,
    task: "Where are coupons applied?",
    input: JSON.stringify({ repository: "acme/widgets" }),
  },
};

let network: MemoryRelay;
let requester: Agent;
let coder: Agent;
let sandbox: FakeSandbox;

const constructModel = (text: string) =>
  new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doGenerate: async () => ({
      content: [{ type: "text", text }],
      finishReason: MOCK_FINISH_REASON,
      usage: MOCK_USAGE,
      warnings: [],
    }),
  });

const constructRun = (call?: RequesterCall): CodingRunResult => ({
  summary: "",
  failure: undefined,
  commitCount: 0,
  question: undefined,
  call,
  gate: undefined,
});

const LIST_ISSUES_CALL: RequesterCall = {
  tool: "callTool",
  input: {
    name: "github-app.list_issues",
    input: JSON.stringify({ owner: "acme", repo: "widgets" }),
  },
};

const startGitHub = async (
  call: Extract<FakeMcpTool, { call: unknown }>["call"],
) => {
  const github = await FakeMcpServer.start({
    tools: [
      {
        name: "list_issues",
        description: "Lists a repository's issues",
        inputSchema: { type: "object" },
        call,
      },
    ],
  });

  const realFetch = globalThis.fetch;

  vi.stubGlobal("fetch", (input: string | URL, init?: RequestInit) =>
    realFetch(String(input).replace(GITHUB_MCP_URL, github.url), init),
  );

  return github;
};

const getWrittenFiles = () => sandbox.writeFiles.mock.calls.flat(2);

const getBootedToolNames = (boot = 0) =>
  vi
    .mocked(CodingSandbox.boot)
    .mock.calls[boot]?.[0].requesterTools.map(({ name }) => name);

beforeEach(async () => {
  vi.resetAllMocks();

  sandbox = fakeSandbox(
    {
      [PULL_REQUEST_FILE_PATH]: { title: "Trim coupon codes" },
      [PULL_REQUEST_BODY_FILE_PATH]: "Trims coupon codes.",
      [ANSWER_FILE_PATH]: "Coupons are applied in src/coupons.ts.",
    },
    { commitCount: 1 },
  );

  vi.mocked(CodingSandbox.supportsModel).mockResolvedValue(true);

  vi.mocked(CodingSandbox.boot).mockResolvedValue(
    sandbox as unknown as CodingSandbox,
  );

  vi.spyOn(GitHubServices, "waitForAccess").mockResolvedValue(REPOSITORY);
  vi.spyOn(GitHubServices, "getUser").mockResolvedValue(USER);

  vi.spyOn(GitHubServices, "createPullRequest").mockResolvedValue({
    number: 12,
    url: PULL_REQUEST_URL,
  });

  network = new MemoryRelay();

  const handle = await create({
    name: AGENT_NAME,
    network,
    ...AgentServices.profile(),
  });

  coder = await handle.connect({ skills: AgentServices.skills });
  requester = await (await create({ name: "alice", network })).connect();
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await requester.close();
  await coder.close();
});

describe("The coder's default skill", () => {
  it("is Implement Change, which tells a requester what to send and takes empty input", () => {
    const defaults = AgentServices.skills.filter((skill) => skill.default);

    expect(defaults).toEqual([
      expect.objectContaining({
        name: IMPLEMENT_CHANGE_SKILL_NAME,
        summary: expect.stringContaining("repository"),
      }),
    ]);

    expect(defaults[0]?.visibility).toBeUndefined();
    expect(implementChangeInputSchema.safeParse(undefined).success).toBe(true);
  });

  it("changes the repository an open task links in its text", async () => {
    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    const artifacts = await task.result();

    expect(GitHubServices.waitForAccess).toHaveBeenCalledWith(
      expect.anything(),
      "gh-test-token",
      REPOSITORY_REF,
      "push",
    );

    expect(textArtifact(artifacts, "pull-request.md")).toContain(
      `Opened ${PULL_REQUEST_URL}`,
    );
  });

  it("keeps changing an open task's repository in follow-ups that don't link it", async () => {
    vi.spyOn(GitHubServices, "findOpenPullRequest").mockResolvedValue(
      undefined,
    );

    const opened = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await opened.result();

    const followUp = await requester.propose(AGENT_NAME, "Keep codes padded", {
      follows: opened.id,
      schedules: false,
    });

    await followUp.result();

    const second = await requester.propose(AGENT_NAME, "Log trimmed codes", {
      follows: followUp.id,
      schedules: false,
    });

    await second.result();

    const reached = vi
      .mocked(GitHubServices.waitForAccess)
      .mock.calls.map(([, , repository]) => repository);

    expect(reached).toEqual([REPOSITORY_REF, REPOSITORY_REF, REPOSITORY_REF]);
  });

  it("rejects an open task that names no repository, saying how to name one", async () => {
    await expect(
      requester.propose(AGENT_NAME, "Trim coupon codes", { schedules: false }),
    ).rejects.toThrow(/github\.com\/owner\/name/);

    expect(CodingSandbox.boot).not.toHaveBeenCalled();
  });
});

describe("The requester tools of a coding run", () => {
  it("opens a schedule for the requester when pi asks for repeating work", async () => {
    sandbox.code.mockResolvedValueOnce(constructRun(WEEKLY_UPKEEP));

    const task = await requester.propose(
      AGENT_NAME,
      "Maintain https://github.com/acme/widgets weekly",
    );

    await task.result();
    const schedules = await task.getSchedules();

    const [upkeep] = schedules;
    const resumed = sandbox.code.mock.calls[1]?.[0].prompt;

    expect(getBootedToolNames()).toEqual([
      ...CATALOG_TOOL_NAMES,
      "runSkill",
      "scheduleForRequester",
      ...NETWORK_TOOL_NAMES,
      "forwardArtifact",
    ]);

    expect(upkeep?.to).toBe(AGENT_NAME);
    expect(sandbox.code).toHaveBeenCalledTimes(2);
    expect(resumed).toContain(`"scheduleId":"${upkeep?.id}"`);
    expect(resumed).toContain(`"skill":"${MAINTAIN_REPOSITORY_SKILL_NAME}"`);
  });

  it("offers no schedule tool to a task that opted out of schedules", async () => {
    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();

    expect(getBootedToolNames()).toEqual([
      ...CATALOG_TOOL_NAMES,
      "runSkill",
      ...NETWORK_TOOL_NAMES,
      "forwardArtifact",
    ]);
  });

  it("lists the requester's GitHub tools by source and calls one of them on their token", async () => {
    const github = await startGitHub(() => [
      { number: 7, title: "Coupons break at checkout" },
    ]);

    sandbox.code
      .mockResolvedValueOnce(
        constructRun({ tool: "searchTools", input: { source: "github-app" } }),
      )
      .mockResolvedValueOnce(constructRun(LIST_ISSUES_CALL));

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();
    await github.close();

    expect(sandbox.code.mock.calls[1]?.[0].prompt).toContain(
      "github-app.list_issues",
    );

    expect(sandbox.code.mock.calls[2]?.[0].prompt).toContain(
      "Coupons break at checkout",
    );

    expect(github.authorizations).toContain("Bearer gh-test-token");
  });

  it("writes a GitHub result too long to show to a file in the sandbox, outside the repository", async () => {
    const github = await startGitHub(() =>
      [...Array(80).keys()].map((number) => ({
        number,
        title: `Coupon issue ${number}`,
        body: "Coupons break at checkout. ".repeat(10),
      })),
    );

    sandbox.code.mockResolvedValueOnce(constructRun(LIST_ISSUES_CALL));

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();
    await github.close();

    const spilled = getWrittenFiles().find(({ path }) =>
      path.startsWith(`${CATALOG_DIRECTORY}/`),
    );

    expect(spilled?.data).toEqual(expect.stringContaining("Coupon issue 79"));
    expect(sandbox.code.mock.calls[1]?.[0].prompt).toContain(spilled?.path);
  });

  it("calls a GitHub tool once per line of a sandbox file, writing every result to a file there", async () => {
    const github = await startGitHub(({ state }) => [
      { number: 7, title: `A ${String(state)} coupon issue` },
    ]);

    sandbox.readTextFile.mockImplementation(async (path) =>
      path === `${REPO_DIRECTORY}/states.jsonl`
        ? [
            '{"owner":"acme","repo":"widgets","state":"open"}',
            '{"owner":"acme","repo":"widgets","state":"closed"}',
          ].join("\n")
        : undefined,
    );

    sandbox.code.mockResolvedValueOnce(
      constructRun({
        tool: "callTool",
        input: {
          name: "github-app.list_issues",
          inputsFile: "states.jsonl",
          outputFile: "/tmp/states.out.jsonl",
        },
      }),
    );

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();
    await github.close();

    const written = getWrittenFiles().find(
      ({ path }) => path === "/tmp/states.out.jsonl",
    );

    expect([written?.data]).toEqual([
      expect.stringMatching(/A open coupon issue[\s\S]*A closed coupon issue/),
    ]);
  });

  it("delegates parts to another agent without waiting, and hands pi their results after one wait", async () => {
    const helper = await (
      await create({
        name: HELPER_NAME,
        network,
        skills: [
          {
            name: "Summarize",
            description: "Summarizes",
            perform: async ({ text }: IncomingTask) =>
              artifact(`Done: ${text}`, { name: "summary.md" }),
          },
        ],
      })
    ).connect();

    const call = vi.spyOn(RequesterToolServices, "call");

    sandbox.code
      .mockResolvedValueOnce(constructRun(summarize("cart")))
      .mockResolvedValueOnce(constructRun(summarize("checkout")))
      .mockImplementationOnce(async () => {
        const started = await Promise.all(
          call.mock.results.map(({ value }) => value),
        );

        return constructRun({
          tool: "waitForTasks",
          input: {
            taskIds: started.map((text) => readToolData(text).taskId),
          },
        });
      });

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();
    await helper.close();

    const waited = sandbox.code.mock.calls[3]?.[0].prompt;

    expect(waited).toContain("Done: Summarize the cart");
    expect(waited).toContain("Done: Summarize the checkout");
  });

  it("runs a named skill as a subtask and hands pi its result", async () => {
    sandbox.code.mockResolvedValueOnce(constructRun(EXPLORE_COUPONS));

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();

    expect(sandbox.code).toHaveBeenCalledTimes(3);

    expect(sandbox.code.mock.calls[2]?.[0].prompt).toContain(
      "Coupons are applied in src/coupons.ts.",
    );
  });

  it("forwards a file a subtask returned to the requester", async () => {
    const call = vi.spyOn(RequesterToolServices, "call");

    sandbox.code
      .mockResolvedValueOnce(constructRun(EXPLORE_COUPONS))
      .mockResolvedValueOnce(constructRun())
      .mockImplementationOnce(async () => {
        const explored = readToolData(await call.mock.results[0]?.value) as {
          taskId: string;
          artifacts: { id: string; name: string }[];
        };

        const answer = explored.artifacts.find(
          ({ name }) => name === "answer.md",
        );

        return constructRun({
          tool: "forwardArtifact",
          input: { taskId: explored.taskId, artifactId: answer?.id },
        });
      });

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    const artifacts = await task.result();

    expect(textArtifact(artifacts, "answer.md")).toBe(
      "Coupons are applied in src/coupons.ts.",
    );

    expect(sandbox.code.mock.calls[3]?.[0].prompt).toMatch(/Forwarded/);
  });

  it(`fails a run whose pi calls a tool after its last of ${MAX_REQUESTER_CALLS}`, async () => {
    for (let called = 0; called <= MAX_REQUESTER_CALLS; called++) {
      sandbox.code.mockResolvedValueOnce(
        constructRun({ tool: "unknownTool", input: {} }),
      );
    }

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await expect(task.result()).rejects.toThrow(/after its last one/);

    expect(sandbox.code.mock.calls[1]?.[0].prompt).toContain(
      'no tool named "unknownTool"',
    );

    expect(sandbox.code.mock.calls.at(-1)?.[0].prompt).toContain(
      "No more tool calls",
    );
  });
});

describe("Typed output of a change", () => {
  it("fills the requested output from the report it delivered", async () => {
    const model = constructModel(
      JSON.stringify({ pullRequestUrl: PULL_REQUEST_URL }),
    );

    vi.spyOn(ModelServices, "languageModel").mockReturnValue(model);

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
      outputSchema: {
        type: "object",
        properties: { pullRequestUrl: { type: "string" } },
        required: ["pullRequestUrl"],
        additionalProperties: false,
      },
    });

    await task.result();

    expect(await task.getOutput()).toEqual({
      pullRequestUrl: PULL_REQUEST_URL,
    });

    expect(JSON.stringify(model.doGenerateCalls[0]?.prompt)).toContain(
      `Opened ${PULL_REQUEST_URL}`,
    );
  });

  it("drafts no output for a task that asked for none", async () => {
    const languageModel = vi.spyOn(ModelServices, "languageModel");

    const task = await requester.propose(AGENT_NAME, REQUEST, {
      schedules: false,
    });

    await task.result();

    expect(await task.getOutput()).toBeUndefined();
    expect(languageModel).not.toHaveBeenCalled();
  });
});
