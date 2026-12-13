import { DEFAULT_MODEL } from "@agentjam/lib-models";
import { useMemoryMongo } from "@agentjam/lib-testing";
import { attachment, type LabeledContent } from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AGENT_ADDRESS,
  BUILD_FEATURE_SKILL_NAME,
  FIX_SENTRY_ERRORS_SKILL_NAME,
  HANDLE_REQUEST_SKILL_NAME,
  SEARCH_SPLUNK_LOGS_SKILL_NAME,
} from "../src/agent/constants.js";
import {
  EXPLORE_REPOSITORY_SKILL_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  MONITOR_REVIEWS_SKILL_NAME,
} from "../src/coder/constants.js";
import { database } from "../src/database/models.js";
import { FeatureBuildModel } from "../src/features/models.js";
import type { RouteDraft } from "../src/requests/types.js";
import { SandboxServices } from "../src/sandbox/services.js";
import {
  ANSWER_MARKDOWN,
  artifactText,
  CHANGE_PLAN,
  createMockModel,
  promptText,
  PULL_REQUEST_REPORT,
  scriptedModel,
  textStep,
} from "./fakes.js";
import { connectFactoryNetwork, type FactoryNetwork } from "./network.js";

const { stubOAuth } = vi.hoisted(() => ({
  stubOAuth: (provider: string) => ({
    provider,
    scopes: ["test"],
    authorize: async () => undefined,
    token: async () => `${provider}-test-token`,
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

const REQUEST = "Let shoppers save products to a wishlist.";

const PULL_REQUEST_URL = "https://github.com/acme/shop/pull/8";

const DECLINE_REASON = "Nothing the factory reaches books flights.";

const routedTo = (route: string | null, input: object = {}): RouteDraft => ({
  route,
  reason: route === null ? DECLINE_REASON : `${route} does what it asks.`,
  input: JSON.stringify(input),
});

const routeStep = (draft: RouteDraft) => textStep(JSON.stringify(draft));

let network: FactoryNetwork;

const connectRouter = async (route: RouteDraft | MockLanguageModelV4) => {
  network = await connectFactoryNetwork(
    route instanceof MockLanguageModelV4 ? route : createMockModel(() => route),
  );
};

const handle = async (
  text: string,
  {
    input = {},
    attachments,
  }: { input?: object; attachments?: LabeledContent[] } = {},
) => {
  const task = await network.requester.propose(AGENT_ADDRESS, text, {
    skill: HANDLE_REQUEST_SKILL_NAME,
    input: { repository: REPOSITORY, ...input },
    ...(attachments === undefined ? {} : { attachments }),
  });

  return task.result();
};

describe("Handle Request", () => {
  useMemoryMongo(database, { clearAfterEach: true });

  afterEach(async () => {
    await network?.close();
  });

  it("hands a request one of its own skills does to that skill, through the factory itself, and delivers what it delivered", async () => {
    await connectRouter(
      routedTo(BUILD_FEATURE_SKILL_NAME, { maxPullRequests: 1 }),
    );

    network.coder.options.plan = {
      ...CHANGE_PLAN,
      steps: CHANGE_PLAN.steps.slice(0, 1),
    };

    const artifacts = await handle(REQUEST);
    const [plan] = network.coder.plans();

    expect(plan?.from).toBe(AGENT_ADDRESS);
    expect(plan?.text).toContain(REQUEST);

    expect(plan?.input).toEqual({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
    });

    expect(network.coder.pullRequests()).toHaveLength(1);

    expect(artifactText(artifacts, "plan.md")).toContain(
      CHANGE_PLAN.steps[0]!.title,
    );

    expect(artifactText(artifacts, "pull-requests.md")).toContain(
      PULL_REQUEST_URL,
    );

    await expect(
      FeatureBuildModel.findOne({ repository: REPOSITORY }).lean(),
    ).resolves.toMatchObject({ principal: "guest:alice", status: "built" });
  });

  it("has the coder open a pull request for code work, waiting for its CI and following its review feedback", async () => {
    await connectRouter(
      routedTo(IMPLEMENT_CHANGE_SKILL_NAME, { baseBranch: "develop" }),
    );

    const artifacts = await handle("Rename the cart's total() to subtotal().");
    const [pullRequest] = network.coder.pullRequests();

    expect(pullRequest?.text).toBe("Rename the cart's total() to subtotal().");

    expect(pullRequest?.input).toEqual({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
      baseBranch: "develop",
      monitorCi: true,
    });

    expect(artifactText(artifacts, "pull-request.md")).toBe(
      PULL_REQUEST_REPORT,
    );

    await vi.waitFor(() =>
      expect(network.coder.reviewMonitors()).toEqual([
        expect.objectContaining({ skill: MONITOR_REVIEWS_SKILL_NAME }),
      ]),
    );
  });

  it("has the coder answer a question about the code, with the request's files but never an email's addresses, and opens no sandbox of its own", async () => {
    const forTask = vi.spyOn(SandboxServices, "forTask");

    await connectRouter(routedTo(EXPLORE_REPOSITORY_SKILL_NAME));

    const artifacts = await handle("Where are coupons applied?", {
      attachments: [
        attachment("Coupons broke after the sale.", { name: "notes.md" }),
        attachment("{}", { name: "email.json" }),
      ],
    });

    const [exploration] = network.coder.explorations();

    expect(exploration?.text).toBe("Where are coupons applied?");

    expect(exploration?.input).toEqual({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
    });

    expect(exploration?.attachments.map(({ name }) => name)).toEqual([
      "notes.md",
    ]);

    expect(artifactText(artifacts, "answer.md")).toBe(ANSWER_MARKDOWN);
    expect(forTask).not.toHaveBeenCalled();
  });

  it("offers routes to its public one-off skills and the coder's, telling the model which skills only run on a schedule", async () => {
    const model = createMockModel(() =>
      routedTo(EXPLORE_REPOSITORY_SKILL_NAME),
    );

    await connectRouter(model);
    await handle(REQUEST);

    const [call] = model.doGenerateCalls;
    const routes = JSON.stringify(call?.responseFormat);

    expect(routes).toContain(BUILD_FEATURE_SKILL_NAME);
    expect(routes).toContain(IMPLEMENT_CHANGE_SKILL_NAME);
    expect(routes).not.toContain(FIX_SENTRY_ERRORS_SKILL_NAME);
    expect(routes).not.toContain(SEARCH_SPLUNK_LOGS_SKILL_NAME);
    expect(routes).not.toContain(HANDLE_REQUEST_SKILL_NAME);
    expect(promptText(call!)).toContain(FIX_SENTRY_ERRORS_SKILL_NAME);
  });

  it("sends back an input the chosen skill refuses", async () => {
    const model = scriptedModel([
      routeStep(routedTo(BUILD_FEATURE_SKILL_NAME, { maxPullRequests: 99 })),
      routeStep(routedTo(EXPLORE_REPOSITORY_SKILL_NAME)),
    ]);

    await connectRouter(model);
    await handle(REQUEST);

    const [, revision] = model.doGenerateCalls;

    expect(promptText(revision!)).toContain("input.maxPullRequests");
    expect(network.coder.plans()).toEqual([]);
    expect(network.coder.explorations()).toHaveLength(1);
  });

  it("sends back a route to a skill that only runs on a schedule, when the model writes its route as JSON text", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-anthropic-key");

    const model = new MockLanguageModelV4({
      modelId: "claude-opus-5-5",
      doGenerate: [
        routeStep(routedTo(FIX_SENTRY_ERRORS_SKILL_NAME)),
        routeStep(routedTo(EXPLORE_REPOSITORY_SKILL_NAME)),
      ],
    });

    await connectRouter(model);
    await handle(REQUEST, { input: { model: "claude-opus-5-5" } });

    const [, revision] = model.doGenerateCalls;

    expect(promptText(revision!)).toContain("The route's route");
    expect(network.coder.explorations()).toHaveLength(1);
  });

  it("declines a request nothing it reaches can do, saying why", async () => {
    await connectRouter(routedTo(null));

    await expect(handle("Book me a flight to Lisbon.")).rejects.toThrow(
      DECLINE_REASON,
    );

    expect(network.coder.perform).not.toHaveBeenCalled();
  });

  it("reads the request on the model its input chose, and has the coder work on it too", async () => {
    await connectRouter(routedTo(EXPLORE_REPOSITORY_SKILL_NAME));
    await handle(REQUEST, { input: { model: "gpt-6.2-sol" } });

    expect(network.chosenModels).toEqual(["gpt-6.2-sol"]);

    expect(network.coder.explorations()[0]?.input).toMatchObject({
      model: "gpt-6.2-sol",
    });
  });
});
