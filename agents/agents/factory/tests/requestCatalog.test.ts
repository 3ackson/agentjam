import { FakeMcpServer, useMemoryMongo } from "@agentjam/lib-testing";
import { MockLanguageModelV4 } from "ai/test";
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  AGENT_ADDRESS,
  HANDLE_REQUEST_SKILL_NAME,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { GITHUB_MCP_URL } from "../src/catalog/constants.js";
import {
  CODER_AGENT_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  INVESTIGATE_SKILL_NAME,
} from "../src/coder/constants.js";
import {
  githubOAuth,
  pagerDutyOAuth,
  sentryOAuth,
} from "../src/connections/constants.js";
import { database } from "../src/database/models.js";
import {
  artifactText,
  fakeFetch,
  fixture,
  promptText,
  REAL_BUG,
  stubFetch,
  textStep,
  toolCallStep,
  type ModelCall,
  type ModelStep,
} from "./fakes.js";
import { connectFactoryNetwork, type FactoryNetwork } from "./network.js";
import {
  finishStep,
  isLoopCall,
  listToolTexts,
  loopCalls,
  loopModel,
  readLastToolText,
  toolNames,
} from "./requests.js";

const { stubOAuth } = vi.hoisted(() => ({
  stubOAuth: (provider: string) => ({
    provider,
    scopes: ["test"],
    authorize: vi.fn(async () => undefined),
    token: vi.fn(async () => `${provider}-test-token`),
    release: async () => {},
    watch: () => () => {},
  }),
}));

vi.mock("../src/connections/constants.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  githubOAuth: stubOAuth("github"),
  atlassianOAuth: stubOAuth("atlassian"),
  sentryOAuth: stubOAuth("sentry"),
  pagerDutyOAuth: stubOAuth("pagerduty"),
}));

const REPOSITORY = "acme/shop";

const SENTRY_REQUEST =
  "Investigate all open Sentry bugs in acme/shop, say which have a real root cause, and propose a plan to " +
  "fix them.";

const ISSUES_PATH = "GET /api/0/projects/acme/shop/issues/";

const constructIssue = (number: number) => ({
  id: String(100 + number),
  shortId: `SHOP-${number}`,
  title: `TypeError number ${number} in checkout`,
  culprit: "src/checkout/coupon.ts",
  permalink: `https://acme.sentry.io/issues/${100 + number}/`,
  level: "error",
  firstSeen: "2026-12-01T00:00:00Z",
  count: "42",
});

const ISSUES = [1, 2, 3].map(constructIssue);

const constructSentryResponses = (
  issues: ReturnType<typeof constructIssue>[],
) => ({
  [ISSUES_PATH]: issues,
  ...Object.fromEntries(
    issues.flatMap((issue) => [
      [`GET /api/0/organizations/acme/issues/${issue.id}/`, issue],
      [
        `GET /api/0/organizations/acme/issues/${issue.id}/events/latest/`,
        { entries: [], message: `TypeError in ${issue.shortId}` },
      ],
    ]),
  ),
});

const routeFetch = (from: string, to: string) => {
  const realFetch = globalThis.fetch;

  vi.stubGlobal(
    "fetch",
    (input: string | URL | Request, init?: RequestInit) => {
      const url = (
        input instanceof Request ? input.url : String(input)
      ).replace(from, to);

      return input instanceof Request
        ? realFetch(new Request(url, input))
        : realFetch(url, init);
    },
  );
};

const spilledSchema = z.object({ file: z.string() });

const isWorkerCall = (call: ModelCall) => toolNames(call).includes("handIn");

const readPieceIssues = (call: ModelCall) =>
  [...promptText(call).matchAll(/Sentry issue (\d+) \((SHOP-\d+)\)/g)].map(
    ([, id, shortId]) => ({ id: id!, shortId: shortId! }),
  );

const constructWorkerStep = (call: ModelCall): ModelStep => {
  const issues = readPieceIssues(call);
  const results = listToolTexts(call).length;
  const shortIds = issues.map(({ shortId }) => shortId).join(" and ");

  if (results < issues.length) {
    return toolCallStep("callTool", {
      name: "sentry.getIssue",
      input: JSON.stringify({
        organization: "acme",
        issueId: issues[results]!.id,
      }),
    });
  }

  if (results === issues.length) {
    return toolCallStep("delegateTask", {
      agent: CODER_AGENT_NAME,
      skill: INVESTIGATE_SKILL_NAME,
      task: `Find the root cause of Sentry issues ${shortIds}`,
      input: JSON.stringify({ repository: REPOSITORY }),
    });
  }

  return toolCallStep("handIn", {
    result: issues
      .map(
        ({ shortId }) =>
          `${shortId} has a real root cause: ${REAL_BUG.rootCause}`,
      )
      .join("\n"),
  });
};

const constructPiece = (shortIds: string[]) => {
  const issues = ISSUES.filter(({ shortId }) => shortIds.includes(shortId));

  return {
    title: `Investigate ${shortIds.join(" and ")}`,
    brief:
      `Find whether ${issues.map(({ id, shortId }) => `Sentry issue ${id} (${shortId})`).join(", ")} ` +
      `of ${REPOSITORY} have a real root cause.`,
  };
};

const constructSentryProofModel = (grouping: string[][]) => {
  const loopSteps = [
    toolCallStep("searchTools", { query: "list open sentry issues" }),
    toolCallStep("callTool", {
      name: "sentry.listIssues",
      input: JSON.stringify({ organization: "acme", project: "shop" }),
    }),
    (call: ModelCall) =>
      toolCallStep("runSubagents", {
        pieces: grouping
          .filter((shortIds) =>
            shortIds.every((shortId) =>
              readLastToolText(call).includes(shortId),
            ),
          )
          .map(constructPiece),
      }),
    (call: ModelCall) => finishStep(`## Plan\n\n${readLastToolText(call)}`),
  ];

  let taken = 0;

  return new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doGenerate: async (call) => {
      if (isWorkerCall(call)) return constructWorkerStep(call);

      if (!isLoopCall(call)) return textStep("{}");

      const step = loopSteps[taken++] ?? finishStep();

      return typeof step === "function" ? step(call) : step;
    },
  });
};

let network: FactoryNetwork;

const handle = (text: string) =>
  network.requester.propose(AGENT_ADDRESS, text, {
    input: { repository: REPOSITORY },
  });

describe("Handle Request's catalog", () => {
  useMemoryMongo(database, { clearAfterEach: true });

  afterEach(async () => {
    await network?.close();
    vi.clearAllMocks();
  });

  it("declares every account it reads as optional, so no request asks for one it never reads", () => {
    const skill = AgentServices.skills.find(
      ({ name }) => name === HANDLE_REQUEST_SKILL_NAME,
    );

    expect(skill?.connections).toBeUndefined();

    expect(skill?.optionalConnections?.map(({ provider }) => provider)).toEqual(
      ["github", "sentry", "pagerduty", "atlassian", "datadog", "grafana"],
    );
  });

  it("finds Sentry's tools with searchTools without reading any account, leaving the MCP servers out until searched by source", async () => {
    const requested = stubFetch({});

    const model = loopModel([
      toolCallStep("searchTools", { query: "list issues" }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("Which issues are open in acme/shop?")).result();

    const [, afterSearch] = loopCalls(model);

    expect(readLastToolText(afterSearch!)).toContain("sentry.listIssues");

    expect(readLastToolText(afterSearch!)).toContain(
      "Not searched yet: github, pagerduty.",
    );

    expect(requested).toEqual([]);
    expect(githubOAuth.token).not.toHaveBeenCalled();
    expect(sentryOAuth.token).not.toHaveBeenCalled();
    expect(pagerDutyOAuth.token).not.toHaveBeenCalled();
  });

  it("lists every GitHub tool once searched by source, the unannotated ones destructive, and calls one on the requester's token", async () => {
    const github = await FakeMcpServer.start({
      tools: [
        {
          name: "list_issues",
          description: "Lists a repository's issues",
          annotations: { readOnlyHint: true },
          inputSchema: { type: "object" },
          call: () => [{ number: 7, title: "Checkout breaks on coupons" }],
        },
        {
          name: "delete_repository",
          description: "Deletes a repository",
          inputSchema: { type: "object" },
          call: () => "Deleted",
        },
      ],
    });

    routeFetch(GITHUB_MCP_URL, github.url);

    const model = loopModel([
      toolCallStep("searchTools", { source: "github" }),
      toolCallStep("callTool", {
        name: "github.list_issues",
        input: JSON.stringify({ owner: "acme", repo: "shop" }),
      }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("Which issues are open in acme/shop?")).result();
    await github.close();

    const [, afterSearch, afterCall] = loopCalls(model);
    const listed = JSON.parse(readLastToolText(afterSearch!).split("\n[")[0]!);

    expect(listed.tools).toEqual([
      { name: "github.list_issues", summary: "Lists a repository's issues" },
      {
        name: "github.delete_repository",
        summary: "Deletes a repository",
        destructive: true,
      },
    ]);

    expect(readLastToolText(afterCall!)).toContain(
      "Checkout breaks on coupons",
    );

    expect(github.calls).toEqual([
      { name: "list_issues", input: { owner: "acme", repo: "shop" } },
    ]);

    expect(github.authorizations).toContain("Bearer github-test-token");
  });

  it("reads a Datadog monitor through the alerts connection, sending nothing but the read", async () => {
    const datadog = fakeFetch([
      {
        method: "GET",
        path: "/api/v1/monitor/1234567",
        body: fixture("datadog-monitor"),
      },
    ]);

    const model = loopModel([
      toolCallStep("callTool", {
        name: "datadog.getMonitor",
        input: JSON.stringify({ ruleId: "1234567" }),
      }),
    ]);

    network = await connectFactoryNetwork(model, {
      datadog: {
        baseUrl: "https://api.datadoghq.com",
        config: { site: "datadoghq.com" },
        fetch: (request) => datadog.fetch(request),
      },
    });

    await (await handle("Why is the checkout CPU monitor alerting?")).result();

    const [, afterCall] = loopCalls(model);

    expect(readLastToolText(afterCall!)).toContain("High CPU on checkout");

    expect(
      datadog.requests.map(({ method, url }) => `${method} ${url.pathname}`),
    ).toEqual(["GET /api/v1/monitor/1234567"]);
  });

  it("writes a result too long to show to a file of its own, which readResult reads and the request removes", async () => {
    stubFetch(
      constructSentryResponses([...Array(80).keys()].map(constructIssue)),
    );

    const model = loopModel([
      toolCallStep("callTool", {
        name: "sentry.listIssues",
        input: JSON.stringify({ organization: "acme", project: "shop" }),
      }),
      (call) =>
        toolCallStep("readResult", {
          file: spilledSchema.parse(
            JSON.parse(readLastToolText(call).split("\n")[0]!),
          ).file,
          offset: 79,
          limit: 1,
        }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("List every open Sentry issue of acme/shop.")).result();

    const [, afterCall, afterRead] = loopCalls(model);
    const [spilled = ""] = readLastToolText(afterCall!).split("\n");
    const { file } = spilledSchema.parse(JSON.parse(spilled));

    expect(readLastToolText(afterRead!)).toContain("SHOP-79");
    expect(existsSync(dirname(file))).toBe(false);
  });

  it.each([
    {
      pieces: "a piece per issue",
      grouping: [["SHOP-1"], ["SHOP-2"], ["SHOP-3"]],
    },
    {
      pieces: "two issues in one piece",
      grouping: [["SHOP-1", "SHOP-2"], ["SHOP-3"]],
    },
  ])(
    "accounts for every open Sentry issue in its plan with $pieces, and changes nothing",
    async ({ grouping }) => {
      const requested = stubFetch(constructSentryResponses(ISSUES));

      network = await connectFactoryNetwork(
        constructSentryProofModel(grouping),
      );

      const task = await handle(SENTRY_REQUEST);
      const answer = artifactText(await task.result(), "answer.md");

      for (const { shortId } of ISSUES) {
        expect(answer).toContain(`${shortId} has a real root cause`);
      }

      expect(network.coder.pullRequests()).toEqual([]);
      expect(await task.getSchedules()).toEqual([]);
      expect(requested.every(({ method }) => method === "GET")).toBe(true);
      expect(githubOAuth.token).not.toHaveBeenCalled();
    },
  );

  it("keeps its workers from changing code, handing their refusal back to them", async () => {
    const delegate = toolCallStep("delegateTask", {
      agent: CODER_AGENT_NAME,
      skill: IMPLEMENT_CHANGE_SKILL_NAME,
      task: "Fix SHOP-1",
      input: JSON.stringify({ repository: REPOSITORY }),
    });

    const loopSteps = [
      toolCallStep("runSubagents", {
        pieces: [{ title: "Fix SHOP-1", brief: "Fix Sentry issue SHOP-1." }],
      }),
      (call: ModelCall) => finishStep(readLastToolText(call)),
    ];

    let taken = 0;

    const model = new MockLanguageModelV4({
      modelId: "gpt-6-luna",
      doGenerate: async (call) => {
        if (isWorkerCall(call)) {
          return listToolTexts(call).length === 0
            ? delegate
            : toolCallStep("handIn", { result: readLastToolText(call) });
        }

        const step = loopSteps[taken++] ?? finishStep();

        return typeof step === "function" ? step(call) : step;
      },
    });

    network = await connectFactoryNetwork(model);

    const answer = artifactText(
      await (await handle("Look into SHOP-1.")).result(),
      "answer.md",
    );

    expect(answer).toContain("A worker changes no code");
    expect(network.coder.pullRequests()).toEqual([]);
  });
});
