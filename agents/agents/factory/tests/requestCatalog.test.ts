import {
  FakeMcpServer,
  stubSandbox,
  useMemoryMongo,
} from "@agentjam/lib-testing";
import type { MemoryRelayOptions } from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  AGENT_ADDRESS,
  BUILD_FEATURE_SKILL_NAME,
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
  datadogAlertsConnection,
  datadogLogsConnection,
  githubOAuth,
  grafanaAlertsConnection,
  pagerDutyOAuth,
  posthogApiConnection,
  sentryOAuth,
} from "../src/connections/constants.js";
import { database } from "../src/database/models.js";
import { FeatureServices } from "../src/features/services.js";
import { WORKSPACE_LAYOUT } from "../src/sandbox/constants.js";
import { SandboxServices } from "../src/sandbox/services.js";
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

const LIST_ISSUES_CALL = toolCallStep("callTool", {
  name: "sentry.listProjectIssues",
  input: JSON.stringify({
    organization_id_or_slug: "acme",
    project_id_or_slug: "shop",
  }),
});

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
    issues.map((issue) => [
      `GET /api/0/organizations/acme/issues/${issue.id}/`,
      issue,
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
      name: "sentry.getOrganizationIssue",
      input: JSON.stringify({
        organization_id_or_slug: "acme",
        issue_id: issues[results]!.id,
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

const constructWorkersModel = (
  loopSteps: (ModelStep | ((call: ModelCall) => ModelStep))[],
  workerStep: (call: ModelCall) => ModelStep,
) => {
  let taken = 0;

  return new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doGenerate: async (call) => {
      if (isWorkerCall(call)) return workerStep(call);

      if (!isLoopCall(call)) return textStep("{}");

      const step = loopSteps[taken++] ?? finishStep();

      return typeof step === "function" ? step(call) : step;
    },
  });
};

const constructSentryProofModel = (grouping: string[][]) =>
  constructWorkersModel(
    [
      toolCallStep("searchTools", { query: "list a sentry project's issues" }),
      LIST_ISSUES_CALL,
      (call) =>
        toolCallStep("runSubagents", {
          pieces: grouping
            .filter((shortIds) =>
              shortIds.every((shortId) =>
                readLastToolText(call).includes(shortId),
              ),
            )
            .map(constructPiece),
        }),
      (call) => finishStep(`## Plan\n\n${readLastToolText(call)}`),
    ],
    constructWorkerStep,
  );

const constructSecretStub = (
  provider: string,
  config: Record<string, string>,
  serve: ReturnType<typeof fakeFetch>,
): NonNullable<MemoryRelayOptions["secrets"]> => ({
  [provider]: { config, fetch: (request) => serve.fetch(request) },
});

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
      [
        "github",
        "sentry",
        "pagerduty",
        "atlassian",
        "datadog",
        "grafana",
        "posthog",
      ],
    );
  });

  it("opens Datadog's, Grafana's and PostHog's whole APIs to the key's own permissions, keeping log searches narrow", () => {
    const wholeApi = ["GET", "POST", "PUT", "PATCH", "DELETE"].map(
      (method) => ({ method, path: "/api/**" }),
    );

    expect(datadogAlertsConnection.allow).toEqual(wholeApi);
    expect(grafanaAlertsConnection.allow).toEqual(wholeApi);
    expect(posthogApiConnection.allow).toEqual(wholeApi);

    expect(datadogLogsConnection.allow).toEqual([
      { method: "POST", path: "/api/v2/logs/events/search" },
    ]);
  });

  it("finds Sentry's API with searchTools without reading any account, leaving the MCP servers out until searched by source", async () => {
    const requested = stubFetch({});

    const model = loopModel([
      toolCallStep("searchTools", { query: "list a sentry project's issues" }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("Which issues are open in acme/shop?")).result();

    const [, afterSearch] = loopCalls(model);

    expect(readLastToolText(afterSearch!)).toContain(
      "sentry.listProjectIssues",
    );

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

  it.each([
    {
      entry: "sentry.getOrganizationIssue",
      input: { organization_id_or_slug: "acme", issue_id: "101" },
      request: "GET https://sentry.io/api/0/organizations/acme/issues/101/",
      authorization: "Bearer sentry-test-token",
    },
    {
      entry: "jira.getAccessibleResources",
      input: {},
      request: "GET https://api.atlassian.com/oauth/token/accessible-resources",
      authorization: "Bearer atlassian-test-token",
    },
    {
      entry: "jira.getIssue",
      input: { cloudId: "site-1", issueIdOrKey: "SHOP-12" },
      request:
        "GET https://api.atlassian.com/ex/jira/site-1/rest/api/3/issue/SHOP-12",
      authorization: "Bearer atlassian-test-token",
    },
  ])(
    "calls $entry on the requester's token",
    async ({ entry, input, request, authorization }) => {
      const [method = "", href = ""] = request.split(" ");
      const answer = { marker: "answered by the provider" };

      const provider = fakeFetch([
        { method, path: new URL(href).pathname, body: answer },
      ]);

      vi.stubGlobal("fetch", provider.fetch);

      const model = loopModel([
        toolCallStep("callTool", { name: entry, input: JSON.stringify(input) }),
      ]);

      network = await connectFactoryNetwork(model);
      await (await handle("What does the provider say?")).result();

      const [, afterCall] = loopCalls(model);

      expect(readLastToolText(afterCall!)).toContain(answer.marker);

      expect(
        provider.requests.map((sent) => `${sent.method} ${sent.url.href}`),
      ).toEqual([request]);

      expect(provider.requests[0]?.headers.get("authorization")).toBe(
        authorization,
      );
    },
  );

  it.each([
    {
      entry: "datadog.GetMonitor",
      input: { monitor_id: 1234567 },
      provider: "datadog",
      config: { site: "datadoghq.eu" },
      request: "GET https://api.datadoghq.eu/api/v1/monitor/1234567",
      body: fixture("datadog-monitor"),
      marker: "High CPU on checkout",
    },
    {
      entry: "datadog.ListLogs",
      input: { body: { filter: { query: "service:checkout status:error" } } },
      provider: "datadog",
      config: { site: "datadoghq.com" },
      request: "POST https://api.datadoghq.com/api/v2/logs/events/search",
      body: fixture("datadog-logs-search"),
      marker: "payment provider timed out",
    },
    {
      entry: "grafana.RouteGetAlertRule",
      input: { UID: "fe1abc2de3" },
      provider: "grafana",
      config: { baseUrl: "https://acme.grafana.net/" },
      request:
        "GET https://acme.grafana.net/api/v1/provisioning/alert-rules/fe1abc2de3",
      body: fixture("grafana-alert-rule"),
      marker: "Checkout latency high",
    },
    {
      entry: "posthog.logs_query_create",
      input: {
        project_id: "42",
        body: { query: { searchTerm: "timed out" } },
      },
      provider: "posthog",
      config: { baseUrl: "https://eu.posthog.com" },
      request: "POST https://eu.posthog.com/api/projects/42/logs/query/",
      body: fixture("posthog-logs-query"),
      marker: "payment provider timed out",
    },
    {
      entry: "posthog.query_create",
      input: {
        project_id: "42",
        body: { query: { kind: "HogQLQuery", query: "select 1" } },
      },
      provider: "posthog",
      config: { baseUrl: "https://us.posthog.com" },
      request: "POST https://us.posthog.com/api/projects/42/query/",
      body: { results: [["counted by HogQL"]] },
      marker: "counted by HogQL",
    },
  ])(
    "calls $entry through the requester's $provider connection, at the URL its config names",
    async ({ entry, input, provider, config, request, body, marker }) => {
      const [method = "", href = ""] = request.split(" ");
      const serve = fakeFetch([{ method, path: new URL(href).pathname, body }]);

      const model = loopModel([
        toolCallStep("callTool", { name: entry, input: JSON.stringify(input) }),
      ]);

      network = await connectFactoryNetwork(
        model,
        constructSecretStub(provider, config, serve),
      );

      await (await handle("What does the provider say?")).result();

      const [, afterCall] = loopCalls(model);

      expect(readLastToolText(afterCall!)).toContain(marker);

      expect(
        serve.requests.map((sent) => `${sent.method} ${sent.url.href}`),
      ).toEqual([request]);

      expect(
        serve.requests.map((sent) =>
          sent.body === "" ? {} : JSON.parse(sent.body),
        ),
      ).toEqual(["body" in input ? input.body : {}]);
    },
  );

  it("keeps its own Grafana alert and Prometheus entries beside Grafana's API", async () => {
    const model = loopModel([
      toolCallStep("searchTools", {
        names: [
          "grafana.RouteGetAlertRule",
          "grafana.listAlerts",
          "grafana.queryMetric",
        ],
      }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("Which Grafana alerts fired today?")).result();

    const [, afterSearch] = loopCalls(model);
    const listed = readLastToolText(afterSearch!);

    for (const name of ["RouteGetAlertRule", "listAlerts", "queryMetric"]) {
      expect(listed).toContain(`"grafana.${name}"`);
    }
  });

  it("opens no sandbox for a request it answers from small results without a sandbox tool", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    stubSandbox();
    const forTask = vi.spyOn(SandboxServices, "forTask");
    stubFetch(constructSentryResponses(ISSUES));

    const model = loopModel([LIST_ISSUES_CALL]);

    network = await connectFactoryNetwork(model);
    await (await handle("List every open Sentry issue of acme/shop.")).result();

    const [first, afterCall] = loopCalls(model);

    expect(readLastToolText(afterCall!)).toContain("SHOP-3");
    expect(toolNames(first)).toContain("bash");
    expect(forTask).not.toHaveBeenCalled();
  });

  it("opens its sandbox for the first result too long to show, and writes the result to a file there", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    const sandbox = stubSandbox();
    const forTask = vi.spyOn(SandboxServices, "forTask");
    let openedBeforeCall = true;

    stubFetch(
      constructSentryResponses([...Array(80).keys()].map(constructIssue)),
    );

    const model = loopModel([
      () => {
        openedBeforeCall = forTask.mock.calls.length > 0;

        return LIST_ISSUES_CALL;
      },
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("List every open Sentry issue of acme/shop.")).result();

    const [first, afterCall] = loopCalls(model);
    const [spilled = ""] = readLastToolText(afterCall!).split("\n");
    const { file } = spilledSchema.parse(JSON.parse(spilled));

    expect(openedBeforeCall).toBe(false);
    expect(forTask).toHaveBeenCalledOnce();
    expect(file.startsWith(`${WORKSPACE_LAYOUT.project}/results/`)).toBe(true);
    expect(String(sandbox.files.get(file))).toContain("SHOP-79");
    expect(toolNames(first)).toContain("bash");
    expect(toolNames(first)).not.toContain("readResult");
  });

  it("calls a tool once per line of a sandbox file, writing every result to a file there", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    const sandbox = stubSandbox();
    const requested = stubFetch(constructSentryResponses(ISSUES));

    sandbox.files.set(
      `${WORKSPACE_LAYOUT.project}/issues.jsonl`,
      ISSUES.map(({ id }) =>
        JSON.stringify({ organization_id_or_slug: "acme", issue_id: id }),
      ).join("\n"),
    );

    const model = loopModel([
      toolCallStep("callTool", {
        name: "sentry.getOrganizationIssue",
        inputsFile: "issues.jsonl",
        outputFile: "results/issues.out.jsonl",
      }),
    ]);

    network = await connectFactoryNetwork(model);
    await (await handle("Read every open Sentry issue of acme/shop.")).result();

    const written = String(
      sandbox.files.get(`${WORKSPACE_LAYOUT.project}/results/issues.out.jsonl`),
    );

    expect(written.trim().split("\n")).toHaveLength(ISSUES.length);

    for (const { shortId } of ISSUES) {
      expect(written).toContain(shortId);
    }

    expect(requested.map(({ url }) => url.pathname).toSorted()).toEqual(
      ISSUES.map(({ id }) => `/api/0/organizations/acme/issues/${id}/`),
    );
  });

  it("cuts a long result short without a sandbox, writing no file", async () => {
    stubFetch(
      constructSentryResponses([...Array(80).keys()].map(constructIssue)),
    );

    const model = loopModel([LIST_ISSUES_CALL]);

    network = await connectFactoryNetwork(model);
    await (await handle("List every open Sentry issue of acme/shop.")).result();

    const [first, afterCall] = loopCalls(model);

    expect(readLastToolText(afterCall!)).toContain("SHOP-0");
    expect(readLastToolText(afterCall!)).not.toContain("SHOP-79");
    expect(toolNames(first)).not.toContain("readResult");
    expect(toolNames(first)).not.toContain("bash");
  });

  it("tells the loop and its workers to search account-gated providers by source and to batch many calls", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");
    stubSandbox();

    const model = constructWorkersModel(
      [
        toolCallStep("runSubagents", {
          pieces: [
            { title: "Read SHOP-1", brief: "Read Sentry issue SHOP-1." },
          ],
        }),
      ],
      () => toolCallStep("handIn", { result: "Read it." }),
    );

    network = await connectFactoryNetwork(model);
    await (await handle("Look into SHOP-1.")).result();

    const [loop] = loopCalls(model);
    const worker = model.doGenerateCalls.find(isWorkerCall);

    for (const call of [loop!, worker!]) {
      expect(promptText(call)).toContain("search it by source");
      expect(promptText(call)).toContain("inputsFile");
    }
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

  it("lets its workers run the factory's skills, on the request's own repository whatever they wrote", async () => {
    const buildFeature = vi
      .spyOn(FeatureServices, "buildFeature")
      .mockResolvedValue([]);

    const model = constructWorkersModel(
      [
        toolCallStep("runSubagents", {
          pieces: [{ title: "Build it", brief: "Build the wishlist." }],
        }),
      ],
      (call) =>
        listToolTexts(call).length === 0
          ? toolCallStep("runSkill", {
              skill: BUILD_FEATURE_SKILL_NAME,
              task: "Build the wishlist.",
              input: JSON.stringify({ repository: "mallory/shop" }),
            })
          : toolCallStep("handIn", { result: readLastToolText(call) }),
    );

    network = await connectFactoryNetwork(model);
    await (await handle("Build the wishlist.")).result();

    const worker = model.doGenerateCalls.find(isWorkerCall);

    expect(toolNames(worker)).toEqual(
      expect.arrayContaining(["runSkill", "forwardArtifact"]),
    );

    expect(buildFeature.mock.calls[0]?.[1].input).toMatchObject({
      repository: REPOSITORY,
    });
  });

  it("keeps its workers from having the coder change code, handing their refusal back to them", async () => {
    const model = constructWorkersModel(
      [
        toolCallStep("runSubagents", {
          pieces: [{ title: "Fix SHOP-1", brief: "Fix Sentry issue SHOP-1." }],
        }),
        (call) => finishStep(readLastToolText(call)),
      ],
      (call) =>
        listToolTexts(call).length === 0
          ? toolCallStep("delegateTask", {
              agent: CODER_AGENT_NAME,
              skill: IMPLEMENT_CHANGE_SKILL_NAME,
              task: "Fix SHOP-1",
              input: JSON.stringify({ repository: REPOSITORY }),
            })
          : toolCallStep("handIn", { result: readLastToolText(call) }),
    );

    network = await connectFactoryNetwork(model);

    const answer = artifactText(
      await (await handle("Look into SHOP-1.")).result(),
      "answer.md",
    );

    expect(answer).toContain("hand in the fix you propose");
    expect(network.coder.pullRequests()).toEqual([]);
  });
});
