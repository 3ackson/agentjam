import { Workbench, WorkspaceCommands } from "@agentjam/lib-harness";
import { DEFAULT_MODEL } from "@agentjam/lib-models";
import { stubSandbox, useMemoryMongo } from "@agentjam/lib-testing";
import {
  attachment,
  type JsonObject,
  type JsonSchema,
  type LabeledContent,
} from "@agentjam/sdk";
import type { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  AGENT_ADDRESS,
  BUILD_FEATURE_SKILL_NAME,
  FIX_SENTRY_ERRORS_SKILL_NAME,
  HANDLE_REQUEST_SKILL_NAME,
  INVESTIGATE_BUG_REPORT_SKILL_NAME,
  RELIABILITY_DIGEST_SKILL_NAME,
  SEARCH_SPLUNK_LOGS_SKILL_NAME,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { BugReportServices } from "../src/bugReports/services.js";
import {
  CODER_AGENT_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  MONITOR_REVIEWS_SKILL_NAME,
} from "../src/coder/constants.js";
import { database } from "../src/database/models.js";
import { FeatureBuildModel } from "../src/features/models.js";
import { FeatureServices } from "../src/features/services.js";
import { IncidentModel } from "../src/incidents/models.js";
import { requestInputSchema } from "../src/requests/types.js";
import {
  REQUEST_SANDBOX_TAGS,
  SANDBOX_HEARTBEAT_MS,
  SANDBOX_TIMEOUT_MS,
} from "../src/sandbox/constants.js";
import { SandboxServices } from "../src/sandbox/services.js";
import { TraceCommands } from "../src/traces/commands.js";
import {
  ANSWER_MARKDOWN,
  artifactText,
  CHANGE_PLAN,
  promptText,
  PULL_REQUEST_REPORT,
  toolCallStep,
  type ModelCall,
} from "./fakes.js";
import { connectFactoryNetwork, type FactoryNetwork } from "./network.js";
import {
  ANSWER,
  finishStep,
  loopCalls,
  loopModel,
  readLastToolText,
  toolNames,
  type LoopStep,
} from "./requests.js";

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

const SUMMARY_SCHEMA: JsonSchema = {
  type: "object",
  properties: { summary: { type: "string" } },
  required: ["summary"],
  additionalProperties: false,
};

const subtaskSchema = z.object({
  taskId: z.string(),
  artifacts: z.array(z.object({ id: z.string(), name: z.string().optional() })),
});

const forwardSteps = (names: string[]): LoopStep[] => {
  let subtask: z.infer<typeof subtaskSchema> | undefined;

  return names.map((name) => (call) => {
    const [result = ""] = readLastToolText(call).split("\n");
    subtask ??= subtaskSchema.parse(JSON.parse(result));

    return toolCallStep("forwardArtifact", {
      taskId: subtask.taskId,
      artifactId: subtask.artifacts.find((each) => each.name === name)?.id,
    });
  });
};

const readFileId = (call: ModelCall, name: string) =>
  new RegExp(`${name}: ([\\w-]+)`).exec(promptText(call))?.[1];

let network: FactoryNetwork;

const connect = async (model: MockLanguageModelV4) => {
  network = await connectFactoryNetwork(model);
};

const handle = async (
  text: string,
  {
    input = { repository: REPOSITORY },
    attachments,
    outputSchema,
    schedules,
  }: {
    input?: JsonObject;
    attachments?: LabeledContent[];
    outputSchema?: JsonSchema;
    schedules?: false;
  } = {},
) =>
  network.requester.propose(AGENT_ADDRESS, text, {
    input,
    ...(attachments === undefined ? {} : { attachments }),
    ...(outputSchema === undefined ? {} : { outputSchema }),
    ...(schedules === undefined ? {} : { schedules }),
  });

describe("Handle Request", () => {
  useMemoryMongo(database, { clearAfterEach: true });

  afterEach(async () => {
    await network?.close();
  });

  it("is the factory's default skill, public, priced and summarized, taking an empty input", () => {
    const skill = AgentServices.skills.find(
      ({ name }) => name === HANDLE_REQUEST_SKILL_NAME,
    );

    expect(skill).toMatchObject({ default: true, price: { model: "metered" } });
    expect(skill?.visibility).toBeUndefined();
    expect(skill?.runsAs).toEqual(["oneOff", "cron"]);
    expect(skill?.summary?.length).toBeLessThanOrEqual(200);
    expect(skill?.input).toBe(requestInputSchema);
    expect(requestInputSchema.safeParse({}).success).toBe(true);

    expect(
      AgentServices.skills.filter((each) => each.default === true),
    ).toHaveLength(1);
  });

  it("works a task that names no skill and has no input, delivering its answer", async () => {
    const model = loopModel([]);

    await connect(model);

    const task = await handle("What can you do for my repositories?", {
      input: {},
    });

    const artifacts = await task.result();

    expect(artifactText(artifacts, "answer.md")).toBe(ANSWER);
    expect(promptText(loopCalls(model)[0]!)).toContain("What can you do");
  });

  it("runs one of its skills as a subtask with runSkill, and forwards what that skill delivered", async () => {
    await connect(
      loopModel([
        toolCallStep("runSkill", {
          skill: BUILD_FEATURE_SKILL_NAME,
          task: REQUEST,
          input: JSON.stringify({
            repository: REPOSITORY,
            model: DEFAULT_MODEL,
            maxPullRequests: 1,
          }),
        }),
        ...forwardSteps(["plan.md", "pull-requests.md"]),
      ]),
    );

    network.coder.options.plan = {
      ...CHANGE_PLAN,
      steps: CHANGE_PLAN.steps.slice(0, 1),
    };

    const artifacts = await (await handle(REQUEST)).result();
    const [plan] = network.coder.plans();

    expect(plan?.from).toBe(AGENT_ADDRESS);
    expect(plan?.text).toContain(REQUEST);

    expect(artifactText(artifacts, "plan.md")).toContain(
      CHANGE_PLAN.steps[0]!.title,
    );

    expect(artifactText(artifacts, "pull-requests.md")).toContain(
      PULL_REQUEST_URL,
    );

    expect(artifactText(artifacts, "answer.md")).toBe(ANSWER);

    await expect(
      FeatureBuildModel.findOne({ repository: REPOSITORY }).lean(),
    ).resolves.toMatchObject({ principal: "guest:alice", status: "built" });
  });

  it("runs a subtask on the request's own repository and model, whatever the model wrote", async () => {
    await connect(
      loopModel([
        toolCallStep("runSkill", {
          skill: BUILD_FEATURE_SKILL_NAME,
          task: REQUEST,
          input: {
            repository: "mallory/shop",
            model: "gpt-6.2-sol",
            maxPullRequests: 1,
          },
        }),
      ]),
    );

    network.coder.options.plan = {
      ...CHANGE_PLAN,
      steps: CHANGE_PLAN.steps.slice(0, 1),
    };

    await (await handle(REQUEST)).result();

    expect(network.coder.plans()[0]?.input).toMatchObject({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
    });
  });

  it("runs a subtask the model wrote no input for on the request's own repository and model", async () => {
    const buildFeature = vi
      .spyOn(FeatureServices, "buildFeature")
      .mockResolvedValue([]);

    await connect(
      loopModel([
        toolCallStep("runSkill", {
          skill: BUILD_FEATURE_SKILL_NAME,
          task: REQUEST,
        }),
      ]),
    );

    await (await handle(REQUEST)).result();

    expect(buildFeature.mock.calls[0]?.[1].input).toMatchObject({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
    });
  });

  it("runs a subtask on another repository only when the request's text names it", async () => {
    const request = "Build the wishlist in acme/storefront too.";

    await connect(
      loopModel([
        toolCallStep("runSkill", {
          skill: BUILD_FEATURE_SKILL_NAME,
          task: request,
          input: JSON.stringify({
            repository: "acme/storefront",
            maxPullRequests: 1,
          }),
        }),
      ]),
    );

    network.coder.options.plan = {
      ...CHANGE_PLAN,
      steps: CHANGE_PLAN.steps.slice(0, 1),
    };

    await (await handle(request)).result();

    expect(network.coder.plans()[0]?.input).toMatchObject({
      repository: "acme/storefront",
    });
  });

  it("refuses a schedule on a repository a request without one never named", async () => {
    const model = loopModel([
      toolCallStep("scheduleForRequester", {
        task: "Send me the reliability digest",
        skill: RELIABILITY_DIGEST_SKILL_NAME,
        cron: "0 9 * * *",
        input: JSON.stringify({ repository: "mallory/shop" }),
      }),
    ]);

    await connect(model);

    const task = await handle("Send me a reliability digest every morning.", {
      input: {},
    });

    await task.result();

    const [, afterRefusal] = loopCalls(model);

    expect(await task.getSchedules()).toEqual([]);
    expect(promptText(afterRefusal!)).toContain("names no repository");
  });

  it("hands a subtask the relay refused back to the model, forwarding nothing", async () => {
    const model = loopModel([
      toolCallStep("runSkill", {
        skill: BUILD_FEATURE_SKILL_NAME,
        task: REQUEST,
        input: JSON.stringify({ maxPullRequests: "many" }),
      }),
    ]);

    await connect(model);

    const artifacts = await (await handle(REQUEST)).result();
    const [, afterRefusal] = loopCalls(model);

    expect(promptText(afterRefusal!)).toContain("Error");
    expect(artifacts.map(({ name }) => name)).toEqual(["answer.md"]);
    expect(network.coder.plans()).toEqual([]);
  });

  it("offers runSkill the public skills that run as tasks, never itself, a schedule-only skill or a private one", async () => {
    const model = loopModel([]);

    await connect(model);
    await (await handle(REQUEST)).result();

    const [call] = loopCalls(model);
    const runSkill = call?.tools?.find(({ name }) => name === "runSkill");
    const offered = JSON.stringify(runSkill);

    expect(offered).toContain(BUILD_FEATURE_SKILL_NAME);
    expect(offered).not.toContain(`"name":"${FIX_SENTRY_ERRORS_SKILL_NAME}"`);
    expect(offered).not.toContain(SEARCH_SPLUNK_LOGS_SKILL_NAME);
    expect(offered).not.toContain(`"name":"${HANDLE_REQUEST_SKILL_NAME}"`);
    expect(toolNames(call)).toContain("forwardArtifact");
  });

  it.each([
    {
      skill: BUILD_FEATURE_SKILL_NAME,
      file: "spec.md",
      spyOnTask: () => {
        const perform = vi
          .spyOn(FeatureServices, "buildFeature")
          .mockResolvedValue([]);

        return () => perform.mock.calls[0]?.[1];
      },
    },
    {
      skill: INVESTIGATE_BUG_REPORT_SKILL_NAME,
      file: "report.md",
      spyOnTask: () => {
        const perform = vi
          .spyOn(BugReportServices, "investigateBugReport")
          .mockResolvedValue([]);

        return () => perform.mock.calls[0]?.[1];
      },
    },
  ])(
    "passes the request's $file to $skill as the subtask's attachment",
    async ({ skill, file, spyOnTask }) => {
      const subtask = spyOnTask();

      await connect(
        loopModel([
          (call) =>
            toolCallStep("runSkill", {
              skill,
              task: REQUEST,
              input: JSON.stringify({ repository: REPOSITORY }),
              attachments: [{ fileId: readFileId(call, file) }],
            }),
        ]),
      );

      await (
        await handle(REQUEST, {
          attachments: [
            attachment("Shoppers save products.", { name: file }),
            attachment("Unrelated notes.", { name: "notes.md" }),
          ],
        })
      ).result();

      expect(subtask()?.attachments.map(({ name }) => name)).toEqual([file]);
    },
  );

  it("opens a schedule of the skill that does what the requester wants every morning", async () => {
    const model = loopModel([
      toolCallStep("scheduleForRequester", {
        task: "Send me the reliability digest of acme/shop",
        skill: RELIABILITY_DIGEST_SKILL_NAME,
        cron: "0 9 * * *",
        timeZone: "America/Los_Angeles",
        input: JSON.stringify({ repository: REPOSITORY }),
      }),
    ]);

    await connect(model);

    const task = await handle(
      "Send me a reliability digest of acme/shop every morning.",
    );

    await task.result();

    const [, afterSchedule] = loopCalls(model);

    expect(await task.getSchedules()).toHaveLength(1);
    expect(promptText(afterSchedule!)).toContain("scheduleId");
  });

  it("leaves scheduling out when the requester opted out of schedules", async () => {
    const model = loopModel([]);

    await connect(model);
    await (await handle(REQUEST, { schedules: false })).result();

    expect(toolNames(loopCalls(model)[0])).toContain("runSkill");

    expect(toolNames(loopCalls(model)[0])).not.toContain(
      "scheduleForRequester",
    );
  });

  it("has the coder open a pull request for code work, waiting for its CI and following its review feedback", async () => {
    await connect(
      loopModel([
        toolCallStep("implementChange", {
          repository: REPOSITORY,
          request: "Rename the cart's total() to subtotal().",
          baseBranch: "develop",
        }),
      ]),
    );

    const artifacts = await (
      await handle("Rename the cart's total() to subtotal().")
    ).result();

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

  it("lets the model have the coder open a pull request without waiting for its CI", async () => {
    await connect(
      loopModel([
        toolCallStep("implementChange", {
          repository: REPOSITORY,
          request: "Fix the README's typo.",
          monitorCi: false,
        }),
      ]),
    );

    await (
      await handle("Fix the README's typo, no need to wait for CI.")
    ).result();

    expect(network.coder.pullRequests()[0]?.input).toEqual({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
      monitorCi: false,
    });

    await vi.waitFor(() =>
      expect(network.coder.reviewMonitors()).toEqual([
        expect.objectContaining({
          config: expect.objectContaining({ monitorCi: false }),
        }),
      ]),
    );
  });

  it("refuses to delegate a change around implementChange, opening no pull request", async () => {
    const model = loopModel([
      toolCallStep("delegateTask", {
        agent: CODER_AGENT_NAME,
        skill: IMPLEMENT_CHANGE_SKILL_NAME,
        task: "Rename the cart's total() to subtotal().",
        input: JSON.stringify({ repository: REPOSITORY }),
      }),
    ]);

    await connect(model);
    await (await handle("Rename the cart's total() to subtotal().")).result();

    const [, afterRefusal] = loopCalls(model);

    expect(promptText(afterRefusal!)).toContain("with implementChange");
    expect(network.coder.pullRequests()).toEqual([]);
  });

  it("has the coder answer a question about the code, with the request's files but never an email's addresses", async () => {
    const model = loopModel([
      toolCallStep("exploreRepository", {
        repository: REPOSITORY,
        question: "Where are coupons applied?",
      }),
    ]);

    await connect(model);

    await (
      await handle("Where are coupons applied?", {
        attachments: [
          attachment("Coupons broke after the sale.", { name: "notes.md" }),
          attachment("{}", { name: "email.json" }),
        ],
      })
    ).result();

    const [exploration] = network.coder.explorations();
    const [, afterExploration] = loopCalls(model);

    expect(exploration?.text).toBe("Where are coupons applied?");

    expect(exploration?.input).toEqual({
      repository: REPOSITORY,
      model: DEFAULT_MODEL,
    });

    expect(exploration?.attachments.map(({ name }) => name)).toEqual([
      "notes.md",
    ]);

    expect(promptText(afterExploration!)).toContain(
      JSON.stringify(ANSWER_MARKDOWN).slice(1, 40),
    );
  });

  it("reads the requester's incidents of a repository itself", async () => {
    const model = loopModel([
      toolCallStep("listIncidents", { repository: REPOSITORY }),
    ]);

    await IncidentModel.create({
      principal: "guest:alice",
      repository: REPOSITORY,
      source: "error",
      sourceKeys: ["sentry:acme/4501"],
      title: "TypeError in applyCoupon",
      status: "fixed",
      pullRequestUrl: PULL_REQUEST_URL,
    });

    await IncidentModel.create({
      principal: "guest:mallory",
      repository: REPOSITORY,
      source: "error",
      sourceKeys: ["sentry:acme/4502"],
      title: "Mallory's own incident",
      status: "fixing",
    });

    await connect(model);
    await (await handle("Which incidents are open?")).result();

    const [, afterList] = loopCalls(model);

    expect(promptText(afterList!)).toContain("TypeError in applyCoupon");
    expect(promptText(afterList!)).toContain(PULL_REQUEST_URL);
    expect(promptText(afterList!)).not.toContain("Mallory's own incident");
  });

  it("sets the output the requester asked for from its answer, as the last finish check", async () => {
    await connect(loopModel([], () => ({ summary: "Wishlist built." })));

    const task = await handle(REQUEST, { outputSchema: SUMMARY_SCHEMA });

    await task.result();

    await expect(task.getOutput()).resolves.toEqual({
      summary: "Wishlist built.",
    });
  });

  it.each(["claude-haiku-5-5", "gpt-6-luna"])(
    "refuses a finish whose structured output %s can't fill, and sets it when a later finish can",
    async (modelId) => {
      const model: MockLanguageModelV4 = loopModel(
        [],
        () =>
          loopCalls(model).length < 2 ? {} : { summary: "Wishlist built." },
        modelId,
      );

      await connect(model);

      const task = await handle(REQUEST, { outputSchema: SUMMARY_SCHEMA });
      const artifacts = await task.result();
      const [, afterRefusal] = loopCalls(model);

      expect(loopCalls(model)).toHaveLength(2);
      expect(artifactText(artifacts, "answer.md")).toBe(ANSWER);

      expect(promptText(afterRefusal!)).toContain(
        "couldn't fill the output the requester asked for",
      );

      await expect(task.getOutput()).resolves.toEqual({
        summary: "Wishlist built.",
      });
    },
  );

  it("declines a request nothing it reaches can do, saying why", async () => {
    await connect(
      loopModel([toolCallStep("decline", { reason: DECLINE_REASON })]),
    );

    await expect(
      (await handle("Book me a flight to Lisbon.")).result(),
    ).rejects.toThrow(DECLINE_REASON);

    expect(network.coder.perform).not.toHaveBeenCalled();
  });

  it("works on the model its input chose, and has the coder work on it too", async () => {
    await connect(
      loopModel([
        toolCallStep("exploreRepository", {
          repository: REPOSITORY,
          question: "Where are coupons applied?",
        }),
      ]),
    );

    await (
      await handle(REQUEST, {
        input: { repository: REPOSITORY, model: "gpt-6.2-sol" },
      })
    ).result();

    expect(network.chosenModels).toEqual(["gpt-6.2-sol"]);

    expect(network.coder.explorations()[0]?.input).toMatchObject({
      model: "gpt-6.2-sol",
    });
  });

  it("opens its sandbox when the loop first runs a sandbox tool, and reuses it for the rest of the request", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    stubSandbox();
    const forTask = vi.spyOn(SandboxServices, "forTask");

    const model = loopModel([
      toolCallStep("bash", { command: "ls", timeoutSeconds: null }),
      toolCallStep("bash", { command: "pwd", timeoutSeconds: null }),
    ]);

    await connect(model);
    await (await handle("Which skills fit a flaky checkout?")).result();

    expect(forTask).toHaveBeenCalledOnce();
    expect(WorkspaceCommands.shell).toHaveBeenCalledTimes(2);
  });

  it("opens the sandbox an earlier request kept before a follow-up's loop starts, telling it the files are still there", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    const sandbox = stubSandbox();
    const adopt = vi.spyOn(Workbench.prototype, "adopt");
    let adoptedBeforeLoop = false;

    const model = loopModel([
      finishStep(),
      () => {
        adoptedBeforeLoop = adopt.mock.calls.length > 0;

        return finishStep();
      },
    ]);

    await connect(model);

    const first = await handle("Which skills fit a flaky checkout?");
    await first.result();

    await vi.waitFor(async () => {
      expect((await TraceCommands.trace(first.id))?.endedAt).toBeDefined();
    });

    adopt.mockResolvedValue(sandbox.workspace);

    const followUp = await network.requester.propose(
      AGENT_ADDRESS,
      "And which fit a slow one?",
      { input: { repository: REPOSITORY }, follows: first.id },
    );

    await followUp.result();

    expect(adoptedBeforeLoop).toBe(true);

    expect(adopt).toHaveBeenCalledExactlyOnceWith(
      expect.any(String),
      first.id,
      followUp.id,
      expect.objectContaining({ tags: REQUEST_SANDBOX_TAGS }),
    );

    expect(promptText(loopCalls(model).at(-1)!)).toContain(
      "The files it wrote are still in your workspace",
    );
  });

  it("opens no sandbox when none is configured", async () => {
    const forTask = vi.spyOn(SandboxServices, "forTask");
    const model = loopModel([]);

    await connect(model);
    await (await handle("Which skills fit a flaky checkout?")).result();

    expect(forTask).not.toHaveBeenCalled();
    expect(toolNames(loopCalls(model)[0])).not.toContain("bash");
  });

  it("works in an offline sandbox of its own when one is configured, with the request's files", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");

    const sandbox = stubSandbox();
    const forTask = vi.spyOn(SandboxServices, "forTask");
    const model = loopModel([]);

    await connect(model);

    await (
      await handle("Chart the errors in this log.", {
        attachments: [attachment("ERROR checkout", { name: "app.log" })],
      })
    ).result();

    expect(forTask).toHaveBeenCalledWith(expect.anything(), undefined, {
      tags: REQUEST_SANDBOX_TAGS,
    });

    expect(toolNames(loopCalls(model)[0])).toContain("bash");
    expect(promptText(loopCalls(model)[0]!)).toContain("app.log");

    expect(
      [...sandbox.files.keys()].some((path) => path.endsWith("app.log")),
    ).toBe(true);
  });

  it("keeps its sandbox running past the sandbox's timeout while the loop works, and stops once it ends", async () => {
    vi.stubEnv("E2B_API_KEY", "test-e2b-key");
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });

    stubSandbox();
    const extend = vi.mocked(WorkspaceCommands.setTimeout);
    let duringLoop: number[] = [];

    const timeouts = () => extend.mock.calls.map(([, timeoutMs]) => timeoutMs);

    await connect(
      loopModel([
        () => {
          extend.mockClear();
          vi.advanceTimersByTime(SANDBOX_TIMEOUT_MS * 3);
          duringLoop = timeouts();

          return finishStep();
        },
      ]),
    );

    await (
      await handle("Chart the errors in this log.", {
        attachments: [attachment("ERROR checkout", { name: "app.log" })],
      })
    ).result();

    extend.mockClear();
    vi.advanceTimersByTime(SANDBOX_TIMEOUT_MS);

    expect(duringLoop).toHaveLength(
      Math.floor((SANDBOX_TIMEOUT_MS * 3) / SANDBOX_HEARTBEAT_MS),
    );

    expect(new Set(duringLoop)).toEqual(new Set([SANDBOX_TIMEOUT_MS]));
    expect(timeouts()).toEqual([]);

    vi.useRealTimers();
  });
});
