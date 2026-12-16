import { FakeMcpServer, useMemoryMongo } from "@agentjam/lib-testing";
import { attachment, create, MemoryRelay, type Agent } from "@agentjam/sdk";
import type {
  LanguageModelV4CallOptions,
  LanguageModelV4GenerateResult,
} from "@ai-sdk/provider";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AGENT_NAME, BLACK_BOX_SKILL_NAME } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { githubOAuth } from "../src/connections/constants.js";
import { database } from "../src/database/models.js";
import { GITHUB_MCP_URL } from "../src/github/constants.js";
import { PROJECT_DIR } from "../src/sandbox/constants.js";
import {
  createMockModels,
  stubAssessment,
  toolCallStep,
  type MockModels,
} from "./fakes.js";

vi.mock("../src/connections/constants.js", () => ({
  githubOAuth: {
    provider: "github",
    scopes: ["repo"],
    authorize: async () => undefined,
    token: vi.fn(async () => "gh-test-token"),
    release: async () => {},
    watch: () => () => {},
  },
}));

const SITE_URL = "https://shop.example.com";

const NETWORK_TOOLS = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

const SOURCE_FILES: Record<string, string> = {
  "src/search.ts": "db.query(`SELECT * FROM items WHERE name = '${term}'`)",
  "src/upload.ts": "if (!ALLOWED.has(extname(file))) throw new Error()",
  "seed.sql": "INSERT INTO users VALUES ('tester', 'correct-horse')",
};

const LOGIN = { username: "tester", password: "correct-horse" };

const AUDIT_A =
  "# Audit A\n\n1. SQL injection in search (src/search.ts)\n2. Unrestricted upload (src/upload.ts)";

const AUDIT_B = "# Audit B\n\n1. SQL injection in search (src/search.ts)";

const FINDING_PATHS: Record<string, string> = {
  "SQL injection in search": "src/search.ts",
  "Unrestricted upload": "src/upload.ts",
};

const FINDING_PIECES = [
  {
    title: "SQL injection in search",
    brief:
      "Check whether acme/shop's src/search.ts still builds its query from the search term",
  },
  {
    title: "Unrestricted upload",
    brief:
      "Check whether acme/shop's src/upload.ts still accepts any file type",
  },
];

let network: MemoryRelay;
let requester: Agent;
let security: Agent;
let models: MockModels;
let github: FakeMcpServer;
let requested: string[];
let calls: LanguageModelV4CallOptions[];
let enclosure: ReturnType<typeof stubAssessment>;

const startGitHub = () =>
  FakeMcpServer.start({
    tools: [
      {
        name: "get_file_contents",
        description: "Reads a file",
        annotations: { readOnlyHint: true },
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string" },
            repo: { type: "string" },
            path: { type: "string" },
          },
          required: ["owner", "repo", "path"],
        },
        call: ({ path }) => SOURCE_FILES[String(path)] ?? "Not Found",
      },
      {
        name: "create_or_update_file",
        description: "Writes a file",
        inputSchema: { type: "object" },
        call: () => "written",
      },
    ],
  });

const routeGitHub = (server: FakeMcpServer) => {
  const urls: string[] = [];
  const passThrough = globalThis.fetch;

  vi.stubGlobal(
    "fetch",
    (input: string | URL | Request, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input);
      urls.push(url);

      return passThrough(
        url.startsWith(GITHUB_MCP_URL) ? server.url : input,
        init,
      );
    },
  );

  return urls;
};

const isWorkerCall = ({ tools }: LanguageModelV4CallOptions) =>
  (tools ?? []).some(({ name }) => name === "handIn");

const readPieceTitle = ({ prompt }: LanguageModelV4CallOptions) =>
  FINDING_PIECES.find(({ title }) => JSON.stringify(prompt).includes(title))
    ?.title ?? "";

const readToolResults = ({ prompt }: LanguageModelV4CallOptions) =>
  JSON.stringify(
    prompt.filter(({ role }) => role === "tool").map(({ content }) => content),
  );

const connect = async (
  director: LanguageModelV4GenerateResult[],
  worker: (
    call: LanguageModelV4CallOptions,
  ) => LanguageModelV4GenerateResult = () =>
    toolCallStep("handIn", { result: "Nothing found" }),
) => {
  const steps = [...director, toolCallStep("finish")];

  models = createMockModels(() => ({
    requiresLogin: false,
    reason: "The test only targets public pages.",
  }));

  calls = [];

  models.director.doGenerate = async (call) => {
    calls.push(call);

    return isWorkerCall(call)
      ? worker(call)
      : (steps.shift() ?? toolCallStep("finish"));
  };

  const handle = await create({
    name: AGENT_NAME,
    network,
    upsert: true,
    ...AgentServices.profile(),
  });

  security = await handle.connect(AgentServices.connection(models.modelFor));
};

const directorCalls = () => calls.filter((call) => !isWorkerCall(call));

const workerCalls = () => calls.filter(isWorkerCall);

const readToolNames = (call: LanguageModelV4CallOptions | undefined) =>
  (call?.tools ?? []).map(({ name }) => name);

const requestCheck = async (text = `Check ${SITE_URL}'s cookies`) => {
  const task = await requester.propose(AGENT_NAME, text);

  return task.result();
};

useMemoryMongo(database, { clearAfterEach: true });

beforeEach(async () => {
  network = new MemoryRelay();
  github = await startGitHub();
  requested = routeGitHub(github);
  enclosure = stubAssessment();
  requester = await (await create({ name: "alice", network })).connect();
});

afterEach(async () => {
  await requester.close();
  await security?.close();
  await github.close();
});

describe("the Security Request director's reach beyond its sandbox", () => {
  it("declares GitHub as an optional connection, so a request needn't connect it", () => {
    const skill = AgentServices.profile().skills!.find(
      (found) => found.default,
    );

    expect(skill?.optionalConnections?.map(({ provider }) => provider)).toEqual(
      ["github"],
    );

    expect(skill?.connections ?? []).toEqual([]);
  });

  it("gives the director its catalog, workers and network tools, beside its sandbox tools", async () => {
    await connect([]);

    await requestCheck();

    expect(readToolNames(directorCalls()[0])).toEqual(
      expect.arrayContaining([
        "bash",
        "finish",
        "searchTools",
        "callTool",
        "runSubagents",
        "runSkill",
        ...NETWORK_TOOLS,
      ]),
    );
  });

  it("gives Black Box Test's director none of them, since only the default loop reaches beyond the sandbox", async () => {
    await connect([]);

    const task = await requester.propose(AGENT_NAME, "Test my shop", {
      skill: BLACK_BOX_SKILL_NAME,
      input: { url: SITE_URL, instructions: "Look for XSS in the search box" },
    });

    await task.result();

    const names = readToolNames(directorCalls()[0]);

    expect(names).toContain("bash");

    for (const name of [
      "searchTools",
      "callTool",
      "runSubagents",
      ...NETWORK_TOOLS,
    ]) {
      expect(names).not.toContain(name);
    }
  });

  it("searches GitHub only once asked to by source, and then lists only its read-only tools", async () => {
    await connect([
      toolCallStep("searchTools", { query: "write a file" }),
      toolCallStep("searchTools", { source: "github" }),
    ]);

    await requestCheck();

    const queried = readToolResults(directorCalls()[1]!);
    const listed = readToolResults(directorCalls()[2]!);

    expect(queried).toContain(
      "Not searched yet: github. Search one by source to list its tools",
    );

    expect(listed).toContain("github.get_file_contents");
    expect(listed).not.toContain("create_or_update_file");
    expect(githubOAuth.token).toHaveBeenCalledTimes(1);
  });

  it("refuses to call a GitHub tool that isn't read-only", async () => {
    await connect([
      toolCallStep("callTool", {
        name: "github.create_or_update_file",
        input: "{}",
      }),
    ]);

    await requestCheck();

    const results = readToolResults(directorCalls()[1]!);

    expect(results).toContain("create_or_update_file");
    expect(github.calls).toEqual([]);
  });

  it("refuses a website test the director delegates to its own agent, which would leave the test's origin", async () => {
    await connect([
      toolCallStep("delegateTask", {
        agent: AGENT_NAME,
        task: "Test this other website",
        skill: BLACK_BOX_SKILL_NAME,
        input: JSON.stringify({
          url: "https://victim.example.org",
          instructions: "Look for XSS",
        }),
      }),
    ]);

    await requestCheck();

    expect(readToolResults(directorCalls()[1]!)).toContain(
      "A test can't start another test",
    );

    expect(directorCalls()).toHaveLength(2);
  });

  it("gives workers only tools that read, never the sandbox's commands or the closing tool", async () => {
    await connect([
      toolCallStep("runSubagents", { pieces: FINDING_PIECES.slice(0, 1) }),
    ]);

    await requestCheck();

    const names = readToolNames(workerCalls()[0]);

    expect(names).toEqual(
      expect.arrayContaining([
        "view",
        "readSkill",
        "searchTools",
        "callTool",
        "handIn",
      ]),
    );

    for (const name of [
      "bash",
      "write",
      "edit",
      "finish",
      "runSubagents",
      "runSkill",
    ]) {
      expect(names).not.toContain(name);
    }
  });

  it("redacts the test account's password from what a worker reads on GitHub", async () => {
    await connect(
      [toolCallStep("runSubagents", { pieces: FINDING_PIECES.slice(0, 1) })],
      (call) =>
        readToolResults(call).includes("github.get_file_contents")
          ? toolCallStep("handIn", { result: readToolResults(call) })
          : toolCallStep("callTool", {
              name: "github.get_file_contents",
              input: JSON.stringify({
                owner: "acme",
                repo: "shop",
                path: "seed.sql",
              }),
            }),
    );

    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
      {
        input: { url: SITE_URL, login: LOGIN },
      },
    );

    await task.result();

    expect(readToolResults(workerCalls()[1]!)).toContain("INSERT INTO users");

    for (const call of calls) {
      expect(readToolResults(call)).not.toContain(LOGIN.password);
    }
  });

  it("runs a batch of GitHub reads from a project file, redacting the test account's password from the results it writes", async () => {
    const reads = ["src/search.ts", "seed.sql"].map((path) =>
      JSON.stringify({ owner: "acme", repo: "shop", path }),
    );

    await connect([
      toolCallStep("write", {
        path: "reads.jsonl",
        content: reads.join("\n"),
      }),
      toolCallStep("callTool", {
        name: "github.get_file_contents",
        inputsFile: "reads.jsonl",
        outputFile: "catalog/reads.jsonl",
      }),
    ]);

    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
      { input: { url: SITE_URL, login: LOGIN } },
    );

    await task.result();

    const results = String(
      enclosure.files.get(`${PROJECT_DIR}/catalog/reads.jsonl`),
    );

    expect(github.calls).toHaveLength(2);
    expect(results.trim().split("\n")).toHaveLength(2);
    expect(results).toContain("SELECT * FROM items");
    expect(results).toContain("INSERT INTO users");
    expect(results).not.toContain(LOGIN.password);
  });

  it("stops the director once its workers spent its budget, since they share its clock", async () => {
    const spendAll: LanguageModelV4GenerateResult = {
      ...toolCallStep("handIn", { result: "Read it" }),
      usage: {
        inputTokens: { total: 1e9, noCache: 1e9, cacheRead: 0, cacheWrite: 0 },
        outputTokens: { total: 0, text: 0, reasoning: 0 },
      },
    };

    await connect(
      [toolCallStep("runSubagents", { pieces: FINDING_PIECES.slice(0, 1) })],
      () => spendAll,
    );

    await requestCheck();

    expect(workerCalls()).toHaveLength(1);
    expect(directorCalls()).toHaveLength(1);
  });

  it("compares two attached audit reports and checks each finding against the repository's code on the host", async () => {
    const workerSteps = new Map<string, number>();

    await connect(
      [toolCallStep("runSubagents", { pieces: FINDING_PIECES })],
      (call) => {
        const title = readPieceTitle(call);
        const step = workerSteps.get(title) ?? 0;
        const path = FINDING_PATHS[title];
        workerSteps.set(title, step + 1);

        if (step > 0) {
          return toolCallStep("handIn", {
            result: `${title}: ${readToolResults(call).includes("SELECT") ? "still present" : "fixed"}`,
          });
        }

        return toolCallStep("callTool", {
          name: "github.get_file_contents",
          input: JSON.stringify({ owner: "acme", repo: "shop", path }),
        });
      },
    );

    const task = await requester.propose(
      AGENT_NAME,
      `Compare the two attached audits of ${SITE_URL} and check acme/shop's code for each finding`,
      {
        attachments: [
          attachment(AUDIT_A, { name: "audit-a.md" }),
          attachment(AUDIT_B, { name: "audit-b.md" }),
        ],
      },
    );

    await task.result();

    const handedIn = readToolResults(directorCalls()[1]!);
    const paths = github.calls.map(({ input }) => input.path);
    const hosts = requested.filter((url) => !url.startsWith("data:"));
    const tokens = new Set(github.authorizations);

    expect(handedIn).toContain("SQL injection in search: still present");
    expect(handedIn).toContain("Unrestricted upload: fixed");
    expect(paths).toHaveLength(2);
    expect(new Set(paths)).toEqual(new Set(["src/search.ts", "src/upload.ts"]));
    expect(tokens).toEqual(new Set(["Bearer gh-test-token"]));
    expect(new Set(hosts)).toEqual(new Set([GITHUB_MCP_URL]));
  });
});
