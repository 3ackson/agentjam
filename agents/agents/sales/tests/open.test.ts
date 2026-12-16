import { artifactText, stubSandbox } from "@agentjam/lib-testing";
import type { Artifact, JsonSchema, OutgoingTask } from "@agentjam/sdk";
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
import { SandboxServices } from "../src/sandbox/services.js";
import {
  APOLLO_HOST,
  linkedinHit,
  stubApis,
  stubSearch,
  zeroBounce,
  ZEROBOUNCE_HOST,
} from "./fakes.js";
import { promptText, startNetwork, textStep, toolCallStep } from "./network.js";
import { jsonl, projectPath } from "./sandbox.js";
import type { SalesNetwork } from "./types.js";

const PROSPECTS_FILE = "out/prospects.jsonl";
const JANE = linkedinHit("Jane Doe - VP Sales at Acme", "janedoe");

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

const forwardFile = (name: string) => (options: LanguageModelV4CallOptions) => {
  const prompt = promptText(options).replaceAll("\\", "");
  const [, taskId] = /"taskId":"([^"]+)"/.exec(prompt) ?? [];

  const [, artifactId] =
    new RegExp(`"id":"([^"]+)","type":"file","name":"${name}"`).exec(prompt) ??
    [];

  return toolCallStep("forwardArtifact", { taskId, artifactId });
};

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
  options: { outputSchema?: JsonSchema; schedules?: false } = {},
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
      toolCallStep("runSkill", {
        skill: VERIFY_EMAIL_SKILL,
        task: "Check whether jane@acme.com is deliverable",
        input: JSON.stringify({ emails: ["jane@acme.com"] }),
      }),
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

describe("the prospect preset", () => {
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
