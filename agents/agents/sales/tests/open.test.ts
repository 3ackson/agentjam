import { DEFAULT_MODEL } from "@agentjam/lib-models";
import { artifactText, stubSandbox } from "@agentjam/lib-testing";
import type {
  Agent,
  Artifact,
  JsonSchema,
  OutgoingTask,
  TaskView,
} from "@agentjam/sdk";
import type {
  LanguageModelV4CallOptions,
  LanguageModelV4GenerateResult,
} from "@ai-sdk/provider";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AGENT_NAME,
  DRAFT_OUTREACH_SKILL,
  EXPORT_SKILL,
  OPEN_SKILL,
  PROSPECT_SKILL,
  REFRESH_LIST_SKILL,
  RESPONDER_MODEL,
  VERIFY_EMAIL_SKILL,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { isSendingAllowed } from "../src/agent/utils.js";
import {
  MAIL_AGENT_NAME,
  MANAGE_INBOX_SKILL,
} from "../src/outreach/constants.js";
import {
  RESEARCH_AGENT_NAME,
  RESEARCH_SKILL,
} from "../src/research/constants.js";
import { computeResearchPriceCents } from "../src/research/utils.js";
import { SandboxServices } from "../src/sandbox/services.js";
import {
  MAIL_ONLY_REFUSAL,
  MAX_SKILL_REQUESTS,
  SEND_REFUSAL,
} from "../src/selection/constants.js";
import {
  APOLLO_HOST,
  linkedinHit,
  stubApis,
  stubSearch,
  zeroBounce,
  ZEROBOUNCE_HOST,
} from "./fakes.js";
import {
  promptText,
  RESEARCH_FINDINGS,
  startNetwork,
  textStep,
  toolCallStep,
} from "./network.js";
import { jsonl, projectPath } from "./sandbox.js";
import type { SalesNetwork } from "./types.js";

const PROSPECTS_FILE = "out/prospects.jsonl";
const JANE = linkedinHit("Jane Doe - VP Sales at Acme", "janedoe");

const NETWORK_TOOLS = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

const WORKER_TOOLS = [
  ...NETWORK_TOOLS,
  "forwardArtifact",
  "runSkill",
  "searchPeople",
  "searchWeb",
  "bash",
  "write",
  "edit",
  "view",
  "readSkill",
  "handIn",
];

const EMAILS_SCHEMA: JsonSchema = {
  type: "object",
  properties: { emails: { type: "array", items: { type: "string" } } },
  required: ["emails"],
};

let network: SalesNetwork;
let sandbox: ReturnType<typeof stubSandbox>;

type ScriptedStep =
  | LanguageModelV4GenerateResult
  | ((options: LanguageModelV4CallOptions) => LanguageModelV4GenerateResult);

const script = (...steps: ScriptedStep[]) => {
  const doGenerate =
    vi.fn<
      (
        options: LanguageModelV4CallOptions,
      ) => Promise<LanguageModelV4GenerateResult>
    >();

  steps.forEach((step) =>
    doGenerate.mockImplementationOnce(async (options) =>
      typeof step === "function" ? step(options) : step,
    ),
  );

  network.model.doGenerate = doGenerate;

  return doGenerate;
};

const isWorkerCall = (options: LanguageModelV4CallOptions, title: string) =>
  promptText(options).includes(`"text":"${title}\\n\\n`);

const crew = (
  director: ScriptedStep[],
  workers: Record<string, ScriptedStep[]>,
) => {
  const doGenerate = vi.fn(
    async (
      options: LanguageModelV4CallOptions,
    ): Promise<LanguageModelV4GenerateResult> => {
      const title = Object.keys(workers).find((name) =>
        isWorkerCall(options, name),
      );

      const step = (title === undefined ? director : workers[title]!).shift();

      if (step === undefined)
        throw new Error("The model was called unscripted");

      return typeof step === "function" ? step(options) : step;
    },
  );

  network.model.doGenerate = doGenerate;

  return doGenerate;
};

const workerCalls = (doGenerate: ReturnType<typeof crew>, title: string) =>
  doGenerate.mock.calls
    .map(([options]) => options)
    .filter((options) => isWorkerCall(options, title));

const directorCalls = (doGenerate: ReturnType<typeof crew>, titles: string[]) =>
  doGenerate.mock.calls
    .map(([options]) => options)
    .filter((options) => !titles.some((title) => isWorkerCall(options, title)));

const delegateToMail = (task: string, allowSending: boolean) =>
  toolCallStep("delegateTask", {
    agent: MAIL_AGENT_NAME,
    skill: MANAGE_INBOX_SKILL,
    task,
    input: JSON.stringify({ allowSending }),
  });

const RESEARCH_CENTS = computeResearchPriceCents(DEFAULT_MODEL);

const chargeDelegations = (agent: Agent, chargedCents: number) =>
  vi.spyOn(agent, "inspectTask").mockImplementation(
    async (taskId) =>
      ({
        taskId,
        outcome: { type: "task.complete", taskId, chargedCents },
      }) as TaskView,
  );

const vetAccount = (account: string) =>
  toolCallStep("delegateTask", {
    agent: RESEARCH_AGENT_NAME,
    skill: RESEARCH_SKILL,
    task: `Vet ${account} as an account for ticket routing`,
  });

const forwardFile = (name: string) => (options: LanguageModelV4CallOptions) => {
  const prompt = promptText(options).replaceAll("\\", "");
  const [, taskId] = /"taskId":"([^"]+)"/.exec(prompt) ?? [];

  const [, artifactId] =
    new RegExp(`"id":"([^"]+)","type":"file","name":"${name}"`).exec(prompt) ??
    [];

  return toolCallStep("forwardArtifact", { taskId, artifactId });
};

const verifyJane = () =>
  toolCallStep("runSkill", {
    skill: VERIFY_EMAIL_SKILL,
    task: "Check whether jane@acme.com is deliverable",
    input: JSON.stringify({ emails: ["jane@acme.com"] }),
  });

const toolNames = (options: LanguageModelV4CallOptions) =>
  (options.tools ?? []).map(({ name }) => name);

const finish = (answer: string, file?: string) =>
  toolCallStep("finish", { answer, ...(file === undefined ? {} : { file }) });

const findJane = () => {
  stubSearch(() => [JANE]);

  sandbox.on(/leads select/, () => {
    sandbox.files.set(
      projectPath(PROSPECTS_FILE),
      jsonl([
        { name: "Jane Doe", linkedinUrl: JANE.url, rationale: "Owns sales" },
      ]),
    );
  });

  return [
    toolCallStep("searchPeople", { query: "VPs of Sales at fintech startups" }),
    toolCallStep("bash", {
      command: "leads dedupe && leads score && leads select --limit 1",
      timeoutSeconds: null,
    }),
  ];
};

const proposeOpen = (
  text: string,
  options: {
    outputSchema?: JsonSchema;
    schedules?: false;
    input?: { allowSending: boolean };
  } = {},
): Promise<OutgoingTask> =>
  network.requester.propose(AGENT_NAME, text, options);

const reportOf = (artifacts: Artifact[]) =>
  JSON.parse(artifactText(artifacts, `${OPEN_SKILL}.json`)) as {
    answer: string;
    icp: string | null;
    prospects: { name: string; email: { address: string } | null }[];
  };

beforeEach(async () => {
  sandbox = stubSandbox();
  network = await startNetwork();
  vi.stubEnv("APOLLO_API_KEY", "test-key");
  vi.stubEnv("ZEROBOUNCE_API_KEY", "test-key");

  stubApis({
    [APOLLO_HOST]: () => ({
      person: { email: "jane@acme.com", email_status: "verified" },
    }),
    [ZEROBOUNCE_HOST]: zeroBounce({ "jane@acme.com": "valid" }),
  });
});

afterEach(() => network.close());

describe("the default skill", () => {
  it("is the one public default, takes an empty input and says what to send in its summary", () => {
    const { skills = [] } = AgentServices.profile();
    const defaults = skills.filter((skill) => skill.default);

    expect(defaults.map(({ name }) => name)).toEqual([OPEN_SKILL]);
    expect(defaults[0]?.visibility ?? "public").toBe("public");
    expect(defaults[0]?.summary?.length).toBeLessThanOrEqual(200);
    expect(defaults[0]?.summary).toMatch(/leads/);
  });

  it("finds people for a task that names no skill, on the prospecting loop, and enriches them", async () => {
    const doGenerate = script(
      ...findJane(),
      finish("Jane Doe leads sales at Acme.", PROSPECTS_FILE),
    );

    const task = await proposeOpen(
      "Find the head of sales at Acme, with her email",
    );

    const report = reportOf(await task.result());

    expect(promptText(doGenerate.mock.calls[0]![0])).toContain(
      "Find the head of sales at Acme, with her email",
    );

    expect(report).toMatchObject({
      answer: "Jane Doe leads sales at Acme.",
      prospects: [{ name: "Jane Doe", email: { address: "jane@acme.com" } }],
    });
  });

  it("runs the agent's other skills for work its own tools can't do, but never prospect or itself", async () => {
    const doGenerate = script(
      verifyJane(),
      finish("jane@acme.com is deliverable."),
    );

    const task = await proposeOpen("Is jane@acme.com a real address?");
    const report = reportOf(await task.result());
    const [first] = doGenerate.mock.calls[0]!;

    const runSkill = JSON.stringify(
      first.tools?.find(({ name }) => name === "runSkill"),
    );

    expect(runSkill).toContain(VERIFY_EMAIL_SKILL);
    expect(runSkill).toContain(`"name\\":\\"${EXPORT_SKILL}`);
    expect(runSkill).not.toContain(`"name\\":\\"${PROSPECT_SKILL}`);
    expect(runSkill).not.toContain(`"name\\":\\"${OPEN_SKILL}`);
    expect(promptText(doGenerate.mock.calls[1]![0])).toContain("valid");
    expect(vi.mocked(SandboxServices.whilePaused)).toHaveBeenCalledTimes(1);
    expect(report).toMatchObject({ answer: "jane@acme.com is deliverable." });
  });

  it("exports a list it was given through export, and forwards its files to the requester", async () => {
    sandbox.on(/leads export/, () => {
      sandbox.files.set(projectPath("out/prospects.csv"), "First Name\r\n");
      sandbox.files.set(projectPath("out/prospects.xlsx"), new Uint8Array([1]));
    });

    const doGenerate = script(
      toolCallStep("runSkill", {
        skill: EXPORT_SKILL,
        task: "Write Jane's row for a CRM",
        input: JSON.stringify({
          prospects: [{ name: "Jane Doe", email: "jane@acme.com" }],
        }),
      }),
      forwardFile("prospects.csv"),
      forwardFile("prospects.xlsx"),
      finish("Exported Jane for your CRM."),
    );

    const task = await proposeOpen(
      "Turn Jane Doe, jane@acme.com, into a CRM file",
    );

    const artifacts = await task.result();

    const files = artifacts.flatMap((artifact) =>
      artifact.type === "file" ? [artifact.name] : [],
    );

    expect(toolNames(doGenerate.mock.calls[0]![0])).toContain(
      "forwardArtifact",
    );

    expect(promptText(doGenerate.mock.calls[3]![0])).toContain(
      "Forwarded artifact",
    );

    expect(files).toEqual(
      expect.arrayContaining(["prospects.csv", "prospects.xlsx"]),
    );

    expect(reportOf(artifacts)).toMatchObject({
      answer: "Exported Jane for your CRM.",
    });
  });

  it("opens a refresh-list schedule for a request to refresh a list every week", async () => {
    const doGenerate = script(
      toolCallStep("scheduleForRequester", {
        task: "Refresh my list of heads of support",
        skill: REFRESH_LIST_SKILL,
        input: JSON.stringify({ query: "heads of support at B2B SaaS" }),
        cron: "0 9 * * 1",
      }),
      finish("Your list refreshes every Monday at 9."),
    );

    const task = await proposeOpen(
      "Refresh my list of heads of support at B2B SaaS companies every week",
    );

    await task.result();

    expect(toolNames(doGenerate.mock.calls[0]![0])).toContain(
      "scheduleForRequester",
    );

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(
      REFRESH_LIST_SKILL,
    );

    expect(await task.getSchedules()).toHaveLength(1);
  });

  it("offers no schedule to a requester who opted out of them", async () => {
    const doGenerate = script(finish("Nothing to schedule."));

    const task = await proposeOpen("Refresh my list every week", {
      schedules: false,
    });

    await task.result();

    expect(toolNames(doGenerate.mock.calls[0]![0])).not.toContain(
      "scheduleForRequester",
    );

    expect(toolNames(doGenerate.mock.calls[0]![0])).toContain("runSkill");

    expect(promptText(doGenerate.mock.calls[0]![0])).not.toContain(
      "scheduleForRequester",
    );
  });

  it("fills the output the requester asked for from the answer and the enriched prospects", async () => {
    const doGenerate = script(
      ...findJane(),
      finish("Found Jane.", PROSPECTS_FILE),
      textStep('{"emails": ["jane@acme.com"]}'),
    );

    const task = await proposeOpen("Find the head of sales at Acme", {
      outputSchema: EMAILS_SCHEMA,
    });

    await task.result();

    expect(promptText(doGenerate.mock.calls[3]![0])).toContain("jane@acme.com");

    expect(await task.getOutput()).toEqual({ emails: ["jane@acme.com"] });
  });

  it("refuses an answer that can't fill the output, and fails once it is delivered as it stands", async () => {
    const wrong = textStep('{"emails": 5}');
    const attempt = [finish("Nothing found."), wrong, wrong];

    const doGenerate = script(...attempt, ...attempt, ...attempt);

    const task = await proposeOpen("Find emails at Acme", {
      outputSchema: EMAILS_SCHEMA,
    });

    await expect(task.result()).rejects.toThrow(
      "The output couldn't be read after 2 drafts",
    );

    expect(promptText(doGenerate.mock.calls[3]![0])).toContain(
      "couldn't fill the output the requester asked for",
    );

    expect(doGenerate).toHaveBeenCalledTimes(9);
  });

  it("is refused without a request in its text", async () => {
    await expect(proposeOpen("   ")).rejects.toThrow(
      `"${OPEN_SKILL}" needs a request in the task's text`,
    );
  });

  it("is scheduled at most hourly", async () => {
    const tight = network.requester.schedule(AGENT_NAME, "Find new leads", {
      cron: { expression: "*/5 * * * *" },
    });

    await expect(tight).rejects.toThrow(
      /"open" runs at most every 60 minutes, but "\*\/5 \* \* \* \*" runs more often/,
    );

    await expect(
      network.requester.schedule(AGENT_NAME, "Find new leads", {
        cron: { expression: "0 * * * *" },
      }),
    ).resolves.toBeDefined();
  });
});

describe("the default skill's workers and network", () => {
  it("offers workers and the network on the default loop, with no catalog to search", async () => {
    const doGenerate = script(finish("Nothing to do."));

    await (await proposeOpen("Say hello")).result();

    const tools = toolNames(doGenerate.mock.calls[0]![0]);

    expect(tools).toEqual(
      expect.arrayContaining(["runSubagents", "runSkill", ...NETWORK_TOOLS]),
    );

    expect(tools).not.toContain("searchTools");
    expect(tools).not.toContain("callTool");
  });

  it("splits account research across workers on the task's clock, and hands in the people they found", async () => {
    sandbox.on(/leads select/, () => {
      sandbox.files.set(
        projectPath(PROSPECTS_FILE),
        jsonl([
          { name: "Jane Doe", linkedinUrl: JANE.url, rationale: "Owns sales" },
        ]),
      );
    });

    stubSearch(() => [JANE]);

    const doGenerate = crew(
      [
        toolCallStep("runSubagents", {
          pieces: [
            { title: "Acme", brief: "Find who leads sales at Acme" },
            { title: "Globex", brief: "Find who leads sales at Globex" },
          ],
        }),
        toolCallStep("bash", {
          command: "leads dedupe && leads score && leads select --limit 1",
          timeoutSeconds: null,
        }),
        finish("Jane Doe leads sales at Acme.", PROSPECTS_FILE),
      ],
      {
        Acme: [
          toolCallStep("searchPeople", { query: "VPs of Sales at Acme" }),
          toolCallStep("handIn", { result: `Jane Doe, ${JANE.url}` }),
        ],
        Globex: [toolCallStep("handIn", { result: "Nobody leads sales" })],
      },
    );

    const task = await proposeOpen(
      "Find who leads sales at Acme and at Globex",
    );

    const report = reportOf(await task.result());
    const [acmeStart, acmeSearched] = workerCalls(doGenerate, "Acme");
    const [, directed] = directorCalls(doGenerate, ["Acme", "Globex"]);

    expect(toolNames(acmeStart!).toSorted()).toEqual(WORKER_TOOLS.toSorted());
    expect(workerCalls(doGenerate, "Globex")).toHaveLength(1);

    expect(promptText(acmeSearched!)).toMatch(
      /target 4:00, ceiling 8:00; step 1 of 30\]/,
    );

    expect(promptText(directed!)).toContain(JANE.url);
    expect(vi.mocked(SandboxServices.whilePaused)).not.toHaveBeenCalled();

    expect(report).toMatchObject({
      prospects: [{ name: "Jane Doe", email: { address: "jane@acme.com" } }],
    });
  });

  it("has a research agent vet the accounts and a mail agent draft the outreach", async () => {
    const doGenerate = script(
      toolCallStep("delegateTask", {
        agent: RESEARCH_AGENT_NAME,
        skill: RESEARCH_SKILL,
        task: "Vet Acme as an account for ticket routing",
      }),
      delegateToMail(
        `Draft a first email to Jane Doe at Acme about ticket routing. ${RESEARCH_FINDINGS}`,
        false,
      ),
      finish("Acme fits, and Jane's email is in your drafts."),
    );

    const propose = vi.spyOn(network.sales, "propose");

    chargeDelegations(network.sales, RESEARCH_CENTS / 4);

    const task = await proposeOpen(
      "Vet Acme as an account, then have my mail agent draft a first email to Jane Doe there",
    );

    const report = reportOf(await task.result());

    expect(network.researchRequests).toEqual([
      "Vet Acme as an account for ticket routing",
    ]);

    expect(propose).toHaveBeenCalledWith(
      RESEARCH_AGENT_NAME,
      expect.any(String),
      expect.objectContaining({ maxPriceCents: RESEARCH_CENTS }),
    );

    expect(propose).toHaveBeenCalledWith(
      MAIL_AGENT_NAME,
      expect.any(String),
      expect.objectContaining({ maxPriceCents: (RESEARCH_CENTS * 3) / 4 }),
    );

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(
      RESEARCH_FINDINGS,
    );

    expect(network.mailRequests).toMatchObject([
      {
        text: expect.stringContaining(RESEARCH_FINDINGS),
        input: { allowSending: false },
      },
    ]);

    expect(vi.mocked(SandboxServices.whilePaused)).toHaveBeenCalledTimes(2);

    expect(report).toMatchObject({
      answer: "Acme fits, and Jane's email is in your drafts.",
    });
  });

  it("refuses a delegation that would let the task it starts send email", async () => {
    const doGenerate = script(
      delegateToMail("Email Jane Doe about ticket routing", true),
      finish("Sending needs your confirmation."),
    );

    await (await proposeOpen("Email Jane Doe about ticket routing")).result();

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(SEND_REFUSAL);
    expect(network.mailRequests).toEqual([]);
  });

  it("lets workers run the agent's skills without pausing the sandbox the others work in", async () => {
    const doGenerate = crew(
      [
        toolCallStep("runSubagents", {
          pieces: [{ title: "Verify", brief: "Check jane@acme.com" }],
        }),
        finish("jane@acme.com is deliverable."),
      ],
      {
        Verify: [
          verifyJane(),
          toolCallStep("handIn", { result: "jane@acme.com is valid" }),
        ],
      },
    );

    const task = await proposeOpen("Is jane@acme.com a real address?");
    const report = reportOf(await task.result());
    const [, verified] = workerCalls(doGenerate, "Verify");

    expect(promptText(verified!)).toContain("valid");
    expect(vi.mocked(SandboxServices.whilePaused)).not.toHaveBeenCalled();
    expect(report).toMatchObject({ answer: "jane@acme.com is deliverable." });
  });

  it("counts the skills workers run against the task's limit", async () => {
    const doGenerate = crew(
      [
        ...Array.from({ length: MAX_SKILL_REQUESTS }, verifyJane),
        toolCallStep("runSubagents", {
          pieces: [{ title: "Verify", brief: "Check jane@acme.com again" }],
        }),
        finish("jane@acme.com is deliverable."),
      ],
      {
        Verify: [
          verifyJane(),
          toolCallStep("handIn", { result: "The skill was refused" }),
        ],
      },
    );

    await (await proposeOpen("Is jane@acme.com a real address?")).result();

    const [, refused] = workerCalls(doGenerate, "Verify");

    expect(promptText(refused!)).toContain(
      `limited to ${MAX_SKILL_REQUESTS} calls per task`,
    );
  });

  it("refuses a delegation once earlier ones spent what the task may spend on them", async () => {
    const doGenerate = script(
      vetAccount("Acme"),
      vetAccount("Globex"),
      finish("Vetted Acme, and the budget ran out before Globex."),
    );

    chargeDelegations(network.sales, RESEARCH_CENTS);

    await (await proposeOpen("Vet Acme and Globex as accounts")).result();

    expect(network.researchRequests).toEqual([
      "Vet Acme as an account for ticket routing",
    ]);

    expect(promptText(doGenerate.mock.calls[2]![0])).toContain(
      `this task may spend ${RESEARCH_CENTS} cents on delegated tasks in all`,
    );
  });

  it("refuses a worker's delegation that would let the task it starts send email", async () => {
    const doGenerate = crew(
      [
        toolCallStep("runSubagents", {
          pieces: [{ title: "Outreach", brief: "Email Jane Doe at Acme" }],
        }),
        finish("Sending needs your confirmation."),
      ],
      {
        Outreach: [
          delegateToMail("Email Jane Doe about ticket routing", true),
          toolCallStep("handIn", { result: "Sending was refused" }),
        ],
      },
    );

    await (await proposeOpen("Email Jane Doe at Acme")).result();

    const [, refused] = workerCalls(doGenerate, "Outreach");

    expect(promptText(refused!)).toContain(SEND_REFUSAL);
    expect(network.mailRequests).toEqual([]);
  });
});

describe("the prospect preset", () => {
  it("keeps its own requester tools, with no workers or network", async () => {
    const doGenerate = script(
      ...findJane(),
      toolCallStep("submitProspects", {
        icp: "Sales leaders",
        file: PROSPECTS_FILE,
      }),
    );

    await network.runTask(PROSPECT_SKILL, {
      request: "Find the head of sales at Acme",
      limit: 1,
    });

    const tools = toolNames(doGenerate.mock.calls[0]![0]);

    expect(tools).toContain("runSkill");
    expect(tools).not.toContain("runSubagents");
    expect(tools).not.toContain("delegateTask");
  });

  it("refuses a skill run that would send email", async () => {
    const doGenerate = script(
      toolCallStep("runSkill", {
        skill: DRAFT_OUTREACH_SKILL,
        task: "Email Jane Doe about ticket routing",
        input: JSON.stringify({
          offer: "Ticket routing",
          prospects: [{ name: "Jane Doe", email: "jane@acme.com" }],
          allowSending: true,
        }),
      }),
      ...findJane(),
      toolCallStep("submitProspects", {
        icp: "Sales leaders",
        file: PROSPECTS_FILE,
      }),
    );

    await network.runTask(PROSPECT_SKILL, {
      request: "Find the head of sales at Acme",
      limit: 1,
    });

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(SEND_REFUSAL);
  });

  it("fills the output the requester asked for from the enriched prospects", async () => {
    script(
      ...findJane(),
      toolCallStep("submitProspects", {
        icp: "Sales leaders",
        file: PROSPECTS_FILE,
      }),
      textStep('{"emails": ["jane@acme.com"]}'),
    );

    const task = await network.propose(
      PROSPECT_SKILL,
      { request: "Find the head of sales at Acme", limit: 1 },
      { outputSchema: EMAILS_SCHEMA },
    );

    await task.result();

    expect(await task.getOutput()).toEqual({ emails: ["jane@acme.com"] });
  });
});

describe("the default skill's sending", () => {
  const ALLOWED = { input: { allowSending: true } };

  it("sends through a mail agent when the requester's input allows sending", async () => {
    const doGenerate = script(
      delegateToMail("Email Jane Doe about ticket routing", true),
      finish("Jane's email is sent."),
    );

    await (
      await proposeOpen("Email Jane Doe about ticket routing", ALLOWED)
    ).result();

    expect(network.mailRequests).toMatchObject([
      { input: { allowSending: true } },
    ]);

    expect(promptText(doGenerate.mock.calls[0]![0])).toContain(
      "The requester's input allows sending",
    );
  });

  it("lets a worker send through a mail agent when the requester's input allows sending", async () => {
    crew(
      [
        toolCallStep("runSubagents", {
          pieces: [{ title: "Outreach", brief: "Email Jane Doe at Acme" }],
        }),
        finish("Jane's email is sent."),
      ],
      {
        Outreach: [
          delegateToMail("Email Jane Doe about ticket routing", true),
          toolCallStep("handIn", { result: "Sent" }),
        ],
      },
    );

    await (await proposeOpen("Email Jane Doe at Acme", ALLOWED)).result();

    expect(network.mailRequests).toMatchObject([
      { input: { allowSending: true } },
    ]);
  });

  it("keeps the skills it runs to drafts when the requester's input allows sending", async () => {
    const doGenerate = script(
      toolCallStep("runSkill", {
        skill: DRAFT_OUTREACH_SKILL,
        task: "Email Jane Doe about ticket routing",
        input: JSON.stringify({
          offer: "Ticket routing",
          prospects: [{ name: "Jane Doe", email: "jane@acme.com" }],
          allowSending: true,
        }),
      }),
      finish("Sending goes through the mail agent."),
    );

    await (
      await proposeOpen("Email Jane Doe about ticket routing", ALLOWED)
    ).result();

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(
      MAIL_ONLY_REFUSAL,
    );

    expect(network.mailRequests).toEqual([]);
  });

  it("refuses to send for a task the agent proposed to itself", async () => {
    const doGenerate = script(
      delegateToMail("Email Jane Doe about ticket routing", true),
      finish("Sending needs your confirmation."),
    );

    await (
      await network.sales.propose(
        AGENT_NAME,
        "Email Jane Doe about ticket routing",
        ALLOWED,
      )
    ).result();

    expect(promptText(doGenerate.mock.calls[1]![0])).toContain(SEND_REFUSAL);
    expect(network.mailRequests).toEqual([]);
  });

  it("never allows sending for a schedule's run or a task the agent proposed to itself", () => {
    const requested = {
      from: "alice",
      scheduleId: undefined,
      input: { allowSending: true },
    };

    const refused = [
      { ...requested, scheduleId: "schedule-1" },
      { ...requested, from: AGENT_NAME },
      { ...requested, input: { allowSending: false } },
    ];

    expect(isSendingAllowed(requested, AGENT_NAME)).toBe(true);

    for (const task of refused) {
      expect(isSendingAllowed(task, AGENT_NAME)).toBe(false);
    }
  });
});

describe("draft-outreach run as a subtask", () => {
  it("refuses to send, so only a requester whose human confirmed can turn sending on", async () => {
    await expect(
      network.sales.propose(AGENT_NAME, "Email Jane", {
        skill: DRAFT_OUTREACH_SKILL,
        input: {
          offer: "Ticket routing",
          prospects: [{ name: "Jane Doe", email: "jane@acme.com" }],
          allowSending: true,
        },
      }),
    ).rejects.toThrow("sending");
  });
});

describe("messages", () => {
  it("are answered by the cheapest model from the agent's card", async () => {
    const doGenerate = script(textStep("I find and enrich leads."));

    const reply = await network.requester.send(AGENT_NAME, "What can you do?");

    expect(network.connectModels).toEqual([RESPONDER_MODEL]);
    expect(reply.text).toBe("I find and enrich leads.");
    expect(promptText(doGenerate.mock.calls[0]![0])).toContain(PROSPECT_SKILL);
  });
});
