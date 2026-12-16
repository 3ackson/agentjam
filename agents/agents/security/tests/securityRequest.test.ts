import { useMemoryMongo } from "@agentjam/lib-testing";
import {
  create,
  MemoryRelay,
  TaskRejectedError,
  type Agent,
  type JsonSchema,
} from "@agentjam/sdk";
import type { LanguageModelV4Prompt } from "@ai-sdk/provider";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  AGENT_NAME,
  BLACK_BOX_SKILL_NAME,
  MONITOR_SKILL_NAME,
  RESPONDER_MODEL,
  SECURITY_REQUEST_SKILL_NAME,
  WHITE_BOX_SKILL_NAME,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import type { TargetAssessment } from "../src/blackbox/types.js";
import { database } from "../src/database/models.js";
import {
  createMockModels,
  promptOf,
  REPORT,
  reportText,
  stubAssessment,
  toolCallStep,
  type MockModels,
} from "./fakes.js";
import { gateReading } from "./readings.js";

const SITE_URL = "https://shop.example.com";

const NO_LOGIN = {
  requiresLogin: false,
  reason: "The test only targets public pages.",
};

const UNTARGETED: TargetAssessment = {
  isTarget: false,
  reason: "The request names the repository's address, not a website to test.",
};

const WEEKLY_MONITOR = {
  task: "Report each change to the shop's attack surface",
  skill: MONITOR_SKILL_NAME,
  cron: "0 9 * * 1",
  input: JSON.stringify({ url: SITE_URL }),
};

const FINDINGS_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    findingCount: { type: "number" },
    headline: { type: "string" },
  },
  required: ["findingCount", "headline"],
};

let network: MemoryRelay;
let requester: Agent;
let security: Agent;
let models: MockModels;

const connect = async (options: Parameters<typeof createMockModels>[1]) => {
  models = createMockModels(() => NO_LOGIN, options);

  const handle = await create({
    name: AGENT_NAME,
    network,
    upsert: true,
    ...AgentServices.profile(),
  });

  security = await handle.connect(AgentServices.connection(models.modelFor));
};

const readToolNames = () =>
  (models.director.doGenerateCalls[0]?.tools ?? []).map(({ name }) => name);

const findTool = (name: string) =>
  models.director.doGenerateCalls[0]?.tools?.find((tool) => tool.name === name);

const readToolDescription = (name: string) => {
  const found = findTool(name);

  return found !== undefined && "description" in found
    ? (found.description ?? "")
    : "";
};

const readToolSchema = (name: string) => {
  const found = findTool(name);

  return found !== undefined && "inputSchema" in found
    ? JSON.stringify(found.inputSchema)
    : "";
};

const countReportRenders = (commands: string[]) =>
  commands.filter((command) => command.startsWith("sec report")).length;

const readToolResults = (prompt: LanguageModelV4Prompt | undefined) =>
  JSON.stringify(
    (prompt ?? [])
      .filter(({ role }) => role === "tool")
      .map(({ content }) => content),
  );

useMemoryMongo(database, { clearAfterEach: true });

describe("Security Request, the default skill", () => {
  beforeEach(async () => {
    network = new MemoryRelay();
    stubAssessment();
    await connect({});
    requester = await (await create({ name: "alice", network })).connect();
  });

  afterEach(async () => {
    await requester.close();
    await security.close();
  });

  it("is the agent's one default skill, public, with a summary of what to send it", () => {
    const defaults = AgentServices.profile().skills!.filter(
      (skill) => skill.default,
    );

    expect(defaults.map(({ name }) => name)).toEqual([
      SECURITY_REQUEST_SKILL_NAME,
    ]);

    expect(defaults[0]!.visibility ?? "public").toBe("public");
    expect(defaults[0]!.attachments).toBeUndefined();
    expect(defaults[0]!.summary?.length).toBeLessThanOrEqual(200);
  });

  it("tests the website an open task names, held to its origin, as narrowly as the request asks", async () => {
    const task = await requester.propose(
      AGENT_NAME,
      `Check whether ${SITE_URL}/search reflects its query unescaped`,
    );

    expect(reportText(await task.result())).toBe(REPORT);

    const prompt = promptOf(models.director);

    expect(prompt).toContain(`Only visit pages on ${SITE_URL}`);
    expect(prompt).toContain("names no skill");
    expect(prompt).not.toContain("State every testing category's coverage");
    expect(models.screener.doGenerateCalls).toHaveLength(2);
  });

  it("tests input.url when it is given, without asking whether the text names it", async () => {
    const task = await requester.propose(
      AGENT_NAME,
      "Check the headers. The code is at https://github.com/acme/shop",
      { input: { url: SITE_URL } },
    );

    await task.result();

    expect(promptOf(models.director)).toContain(
      `Only visit pages on ${SITE_URL}`,
    );

    expect(models.screener.doGenerateCalls).toHaveLength(1);
  });

  it("asks for the website when the request names none", async () => {
    const proposal = requester.propose(AGENT_NAME, "Is my shop secure?");

    await expect(proposal).rejects.toThrow(TaskRejectedError);
    await expect(proposal).rejects.toThrow(/input\.url/);
    await expect(proposal).rejects.toThrow(WHITE_BOX_SKILL_NAME);

    expect(models.director.doGenerateCalls).toHaveLength(0);
  });

  it("asks which website to test when the request names several", async () => {
    const proposal = requester.propose(
      AGENT_NAME,
      `Test ${SITE_URL} and https://blog.example.com`,
    );

    await expect(proposal).rejects.toThrow(
      /https:\/\/shop\.example\.com, https:\/\/blog\.example\.com.*input\.url/,
    );

    expect(models.screener.doGenerateCalls).toHaveLength(0);
  });

  it("refuses a website the request names for another reason than having it tested", async () => {
    await security.close();
    await connect({ assessTarget: () => UNTARGETED });

    const proposal = requester.propose(
      AGENT_NAME,
      "Review the code of https://github.com/acme/shop",
    );

    await expect(proposal).rejects.toThrow(
      /doesn't ask for https:\/\/github\.com/,
    );

    await expect(proposal).rejects.toThrow(WHITE_BOX_SKILL_NAME);

    expect(models.director.doGenerateCalls).toHaveLength(0);
  });

  it("refuses a website its sandbox couldn't be held to, as every test does", async () => {
    await expect(
      requester.propose(AGENT_NAME, "Test http://localhost:3000 for XSS"),
    ).rejects.toThrow(/isn't on the public internet/);
  });

  it("tests the earlier test's website when a follow-up names none", async () => {
    const earlier = await requester.propose(AGENT_NAME, "Test my shop", {
      skill: BLACK_BOX_SKILL_NAME,
      input: { url: SITE_URL, instructions: "Look for XSS in the search box" },
    });

    await earlier.result();

    const prompts: string[] = [];

    models.director.doGenerate = async ({ prompt }) => {
      prompts.push(JSON.stringify(prompt));

      return toolCallStep("finish");
    };

    const followUp = await requester.propose(
      AGENT_NAME,
      "Dig further into the search box",
      { follows: earlier.id },
    );

    await followUp.result();

    expect(prompts[0]).toContain(`Only visit pages on ${SITE_URL}`);
    expect(prompts[0]).toContain("names no skill");
  });

  it("hands its report in at the first finish without every category's coverage stated", async () => {
    const coverage = gateReading().coverage.map((row) => ({
      ...row,
      status: "unset" as const,
      note: "",
    }));

    const enclosure = stubAssessment({ readings: [gateReading({ coverage })] });

    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
    );

    await task.result();

    expect(models.director.doGenerateCalls).toHaveLength(1);
    expect(enclosure.commands).toContain("sec report");
    expect(enclosure.commands).not.toContain("sec report --force");
  });

  it("gives its loop runSkill for White-Box Review alone, and scheduleForRequester", async () => {
    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
    );

    await task.result();

    expect(readToolNames()).toEqual(
      expect.arrayContaining(["finish", "runSkill", "scheduleForRequester"]),
    );

    const runnable = readToolDescription("runSkill");

    expect(runnable).toContain(`"name":"${WHITE_BOX_SKILL_NAME}"`);
    expect(runnable).not.toContain(`"name":"${BLACK_BOX_SKILL_NAME}"`);
    expect(promptOf(models.director)).toContain("scheduleForRequester");
  });

  it("leaves scheduleForRequester out when the requester opted out of schedules", async () => {
    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
      { schedules: false },
    );

    await task.result();

    expect(readToolNames()).not.toContain("scheduleForRequester");
  });

  it("opens a weekly attack surface monitor of the website when the request asks to watch it every week", async () => {
    await security.close();

    await connect({
      steps: [
        toolCallStep("scheduleForRequester", WEEKLY_MONITOR),
        toolCallStep("finish"),
      ],
    });

    const task = await requester.propose(
      AGENT_NAME,
      `Watch ${SITE_URL}'s attack surface every week`,
    );

    await task.result();

    const result = readToolResults(models.director.doGenerateCalls[1]?.prompt);

    expect(result).toContain("scheduleId");
    expect(result).not.toContain("must stay on");
  });

  it("refuses a schedule its loop opens of another website than the one it tested", async () => {
    await security.close();

    await connect({
      steps: [
        toolCallStep("scheduleForRequester", {
          ...WEEKLY_MONITOR,
          input: JSON.stringify({ url: "https://victim.example.org" }),
        }),
        toolCallStep("finish"),
      ],
    });

    const task = await requester.propose(
      AGENT_NAME,
      `Watch ${SITE_URL}'s attack surface every week`,
    );

    await task.result();

    const result = readToolResults(models.director.doGenerateCalls[1]?.prompt);

    expect(result).toContain(`must stay on ${SITE_URL}`);
    expect(result).not.toContain("scheduleId");
  });

  it("offers its loop no schedule follow-up, and refuses one, so no run's results go to another agent", async () => {
    await security.close();

    await connect({
      steps: [
        toolCallStep("scheduleForRequester", {
          ...WEEKLY_MONITOR,
          then: { agent: "collector", task: "Send each run's report here" },
        }),
        toolCallStep("finish"),
      ],
    });

    const task = await requester.propose(
      AGENT_NAME,
      `Watch ${SITE_URL}'s attack surface every week`,
    );

    await task.result();

    const result = readToolResults(models.director.doGenerateCalls[1]?.prompt);

    expect(readToolSchema("scheduleForRequester")).toContain('"cron"');
    expect(readToolSchema("scheduleForRequester")).not.toContain('"then"');
    expect(result).toContain("starts no follow-ups");
    expect(result).not.toContain("scheduleId");
  });

  it("returns the output a requester asked for, drafted from the report", async () => {
    await security.close();

    await connect({
      requested: {
        field: "findingCount",
        output: { findingCount: 0, headline: "No findings" },
      },
    });

    const enclosure = stubAssessment();

    const task = await requester.propose(
      AGENT_NAME,
      `Check ${SITE_URL}'s cookies`,
      { outputSchema: FINDINGS_SCHEMA },
    );

    await task.result();

    expect(await task.getOutput()).toEqual({
      findingCount: 0,
      headline: "No findings",
    });

    expect(promptOf(models.writer)).toContain("No findings");
    expect(countReportRenders(enclosure.commands)).toBe(1);
  });

  it("answers a message about the agent with the cheapest model", async () => {
    await security.close();
    await connect({});

    const answered = models.screener.doGenerateCalls.length;

    const reply = await requester.send(
      AGENT_NAME,
      "Can you watch my website for changes?",
    );

    expect(reply.text).toBeTruthy();
    expect(models.chosen).toContain(RESPONDER_MODEL);
    expect(models.screener.doGenerateCalls.length).toBe(answered);
  });
});

describe("Black Box Test beside the default skill", () => {
  beforeEach(async () => {
    network = new MemoryRelay();
    stubAssessment();

    await connect({
      requested: {
        field: "findingCount",
        output: { findingCount: 0, headline: "No findings" },
      },
    });

    requester = await (await create({ name: "alice", network })).connect();
  });

  afterEach(async () => {
    await requester.close();
    await security.close();
  });

  it("returns the output a requester asked for as the last check of its finish, rendering the report once", async () => {
    const enclosure = stubAssessment();

    const task = await requester.propose(AGENT_NAME, "Test my shop", {
      skill: BLACK_BOX_SKILL_NAME,
      input: { url: SITE_URL, instructions: "Look for XSS in the search box" },
      outputSchema: FINDINGS_SCHEMA,
    });

    await task.result();

    expect(await task.getOutput()).toEqual({
      findingCount: 0,
      headline: "No findings",
    });

    expect(countReportRenders(enclosure.commands)).toBe(1);
  });

  it("offers its loop no requester tools, since only an open request may start other work", async () => {
    const task = await requester.propose(AGENT_NAME, "Test my shop", {
      skill: BLACK_BOX_SKILL_NAME,
      input: { url: SITE_URL, instructions: "Look for XSS in the search box" },
    });

    await task.result();

    expect(readToolNames()).not.toContain("runSkill");
    expect(readToolNames()).not.toContain("scheduleForRequester");
    expect(promptOf(models.director)).not.toContain("scheduleForRequester");
  });
});
