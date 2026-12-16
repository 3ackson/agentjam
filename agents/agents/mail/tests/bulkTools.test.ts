import { useMemoryMongo } from "@agentjam/lib-testing";
import { create, MemoryRelay, type Agent } from "@agentjam/sdk";
import type { MockLanguageModelV4 } from "ai/test";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  AGENT_NAME,
  AUTO_DRAFT_REPLIES_SKILL,
  DAILY_BRIEFING_SKILL,
  FOLLOW_UP_REMINDERS_SKILL,
  MANAGE_INBOX_SKILL,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { BulkPlanModel } from "../src/bulk/models.js";
import { database } from "../src/database/models.js";
import { gmailServer } from "./fakes.js";
import {
  answerStep,
  conversationText,
  lastPlanId,
  scriptedModel,
  toolCallStep,
} from "./modelFakes.js";

const mocks = vi.hoisted(() => ({ categoryKeywords: [] as string[] }));

vi.mock("@ai-sdk/openai", async () => {
  const { Experimental_DecisionMockModelV4, MockLanguageModelV4 } =
    await import("ai/test");

  const decisionModel = new Experimental_DecisionMockModelV4({
    supportedQuestionTypes: ["boolean"],
    doDecide: async ({ state, questions }) => {
      const email = JSON.stringify(state);

      const answers = Object.keys(questions).map((id, index) => [
        id,
        {
          type: "boolean",
          probability: email.includes(mocks.categoryKeywords[index]!) ? 1 : 0,
        },
      ]);

      return {
        answers: Object.fromEntries(answers),
        usage: { inputTokens: 1000, outputTokens: 2 },
        warnings: [],
      };
    },
  });

  const responderModel = new MockLanguageModelV4({ modelId: "gpt-6-luna" });

  return {
    openai: Object.assign(() => responderModel, {
      decisionModel: () => decisionModel,
    }),
  };
});

vi.mock("ioredis", async () => ({
  Redis: (await import("./fakes.js")).OfflineRedis,
}));

vi.mock("../src/connections/constants.js", async () => ({
  emailConnection: (await import("./fakes.js")).fakeEmailConnection,
}));

vi.mock("../src/mail/commands.js", async () => {
  const fakes = await import("./fakes.js");
  const { GmailAdapter } = await import("../src/mail/adapters/gmail.js");

  return {
    createMailAdapter: (_provider: string, accessToken: string) =>
      new GmailAdapter(accessToken, fakes.gmailServer.rootUrl),
  };
});

const NEWSLETTER_QUERY = "from:news@example.com";

const BULK_CHANGE_TOOLS = [
  "previewBulkChange",
  "applyBulkChange",
  "undoBulkChange",
  "listBulkChanges",
];

const SKILL_BULK_ACTIONS = [
  [
    MANAGE_INBOX_SKILL,
    ["trash", "archive", "markRead", "addLabels", "removeLabels"],
  ],
  [AUTO_DRAFT_REPLIES_SKILL, []],
  [DAILY_BRIEFING_SKILL, []],
  [FOLLOW_UP_REMINDERS_SKILL, []],
] as const;

const newsletter = (issue: number) => ({
  from: "news@example.com",
  subject: `This week in checkout #${issue}`,
  text: `Issue ${issue} of the newsletter.`,
});

const previewStep = (action: string) => () =>
  toolCallStep({
    toolName: "previewBulkChange",
    input: { query: NEWSLETTER_QUERY, change: { action } },
  });

const planStep = (toolName: string) => (prompt: string) =>
  toolCallStep({ toolName, input: { planId: lastPlanId(prompt) } });

const categorizeStep =
  (...categories: object[]) =>
  () =>
    toolCallStep({
      toolName: "categorizeEmails",
      input: { query: "in:inbox", categories },
    });

const labeledCount = (name: string) => {
  const label = gmailServer.labels.find((candidate) => candidate.name === name);

  return gmailServer.messages.filter(
    ({ labelIds }) => label !== undefined && labelIds.includes(label.id),
  ).length;
};

const trashedCount = () =>
  gmailServer.messages.filter(({ labelIds }) => labelIds.includes("TRASH"))
    .length;

let network: MemoryRelay;
let mail: Agent | undefined;
let requester: Agent;
let model: MockLanguageModelV4;

const connectMail = async (scripted: MockLanguageModelV4) => {
  const mailHandle = await create({
    name: AGENT_NAME,
    network,
    ...AgentServices.profile(),
  });

  model = scripted;
  mail = await mailHandle.connect(AgentServices.connection(model));
};

const run = async (skill: string, request: string) => {
  const task = await requester.propose(AGENT_NAME, request, {
    skill,
    input: {},
  });

  return task.result();
};

const promptOfCall = (call: number) =>
  conversationText(model.doStreamCalls[call]?.prompt);

const offeredTools = () => model.doStreamCalls[0]?.tools ?? [];

const offeredBulkActions = () => {
  const preview = offeredTools().find(
    ({ name }) => name === "previewBulkChange",
  );

  const description =
    preview?.type === "function" ? preview.description : undefined;

  const [, actions] = description?.match(/"action" is one of: ([\w, ]+)/) ?? [];

  return actions?.split(", ") ?? [];
};

useMemoryMongo(database);

beforeAll(async () => {
  await gmailServer.start();
});

afterAll(async () => {
  await gmailServer.stop();
});

beforeEach(async () => {
  await BulkPlanModel.deleteMany({});
  gmailServer.reset();
  network = new MemoryRelay();
  mail = undefined;
  requester = await (await create({ name: "alice", network })).connect();

  for (const issue of [1, 2, 3, 4, 5]) {
    await gmailServer.deliver(newsletter(issue));
  }

  await gmailServer.deliver({
    from: "alice@example.com",
    subject: "Lunch on Friday",
    text: "Are you free?",
  });
});

afterEach(async () => {
  await requester.close();
  await mail?.close();
});

describe("bulk tools", () => {
  it.each(SKILL_BULK_ACTIONS)(
    "gives %s only the bulk changes its thread tools make",
    async (skill, actions) => {
      await connectMail(scriptedModel(() => answerStep("Done")));
      await run(skill, "What can you change in bulk?");

      const offered = offeredTools().map(({ name }) => name);

      expect(offeredBulkActions()).toEqual(actions);

      expect(BULK_CHANGE_TOOLS.every((name) => offered.includes(name))).toBe(
        actions.length > 0,
      );
    },
  );

  it("dry-runs a bulk trash over every match, then applies it", async () => {
    await connectMail(
      scriptedModel(previewStep("trash"), planStep("applyBulkChange"), () =>
        answerStep("Trashed 5 newsletters"),
      ),
    );

    const [artifact] = await run(
      MANAGE_INBOX_SKILL,
      "Trash every email from news@example.com",
    );

    expect(artifact).toMatchObject({ text: "Trashed 5 newsletters" });
    expect(promptOfCall(1)).toContain('"matched":5');
    expect(promptOfCall(2)).toContain('"changed":5');
    expect(trashedCount()).toBe(5);
  });

  it("changes nothing when the model stops at the dry run, and applies the plan in a later task", async () => {
    await connectMail(
      scriptedModel(
        previewStep("trash"),
        () => answerStep("5 emails match. Ask me to apply the plan"),
        () => toolCallStep({ toolName: "listBulkChanges", input: {} }),
        planStep("applyBulkChange"),
        () => answerStep("Applied"),
        () => toolCallStep({ toolName: "listBulkChanges", input: {} }),
        planStep("undoBulkChange"),
        () => answerStep("Undone"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Trash every email from news@example.com");

    expect(trashedCount()).toBe(0);

    await run(MANAGE_INBOX_SKILL, "Apply that plan");

    expect(trashedCount()).toBe(5);

    await run(MANAGE_INBOX_SKILL, "Undo that");

    expect(trashedCount()).toBe(0);

    expect(
      gmailServer.messages.every(({ labelIds }) => labelIds.includes("INBOX")),
    ).toBe(true);
  });

  it("refuses another requester's plan", async () => {
    const stranger = await (await create({ name: "bob", network })).connect();

    await connectMail(
      scriptedModel(
        previewStep("trash"),
        () => answerStep("Previewed"),
        () => toolCallStep({ toolName: "listBulkChanges", input: {} }),
        () => answerStep("You have no plans"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Dry-run trashing every newsletter");

    const task = await stranger.propose(AGENT_NAME, "Apply the last plan", {
      skill: MANAGE_INBOX_SKILL,
      input: {},
    });

    await task.result();
    await stranger.close();

    expect(promptOfCall(3)).toContain("listBulkChanges");
    expect(promptOfCall(3)).not.toContain("planId");
    expect(trashedCount()).toBe(0);
  });

  it("shares a plan with another agent acting for the same human", async () => {
    await requester.close();

    network = new MemoryRelay({
      humans: { alice: "human@example.com", carol: "human@example.com" },
    });

    requester = await (await create({ name: "alice", network })).connect();

    const colleague = await (
      await create({ name: "carol", network })
    ).connect();

    await connectMail(
      scriptedModel(
        previewStep("trash"),
        () => answerStep("Previewed"),
        () => toolCallStep({ toolName: "listBulkChanges", input: {} }),
        () => answerStep("Found the plan"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Dry-run trashing every newsletter");

    const task = await colleague.propose(AGENT_NAME, "List my bulk changes", {
      skill: MANAGE_INBOX_SKILL,
      input: {},
    });

    await task.result();
    await colleague.close();

    expect(promptOfCall(3)).toContain(lastPlanId(promptOfCall(1)));
  });

  it("refuses a folder on Gmail, where the query names the folder", async () => {
    await connectMail(
      scriptedModel(
        () =>
          toolCallStep({
            toolName: "previewBulkChange",
            input: {
              query: NEWSLETTER_QUERY,
              folder: "inbox",
              change: { action: "trash" },
            },
          }),
        () => answerStep("Retrying with in:inbox"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Trash the newsletters in my inbox");

    expect(promptOfCall(1)).toContain('Refused: Gmail takes no "folder"');
    expect(await BulkPlanModel.countDocuments()).toBe(0);
  });

  it("counts every match for a read-only skill, which gets no tool that changes in bulk", async () => {
    await connectMail(
      scriptedModel(
        () =>
          toolCallStep({
            toolName: "countEmails",
            input: { query: NEWSLETTER_QUERY, groupBy: "sender" },
          }),
        () => answerStep("5 emails from news@example.com"),
      ),
    );

    await run(DAILY_BRIEFING_SKILL, "How many newsletters do I have?");

    const offered = model.doStreamCalls[0]?.tools?.map(({ name }) => name);

    expect(promptOfCall(1)).toContain('"matched":5');
    expect(promptOfCall(1)).toContain('"key":"news@example.com"');
    expect(offered).toContain("countEmails");

    expect(BULK_CHANGE_TOOLS.some((name) => offered?.includes(name))).toBe(
      false,
    );
  });
});

describe("categorizing in bulk", () => {
  const NEWSLETTERS = {
    label: "Newsletters",
    description: "Newsletters about checkout",
  };

  const PERSONAL = { label: "Personal", description: "Email from friends" };

  it("dry-runs one plan per category from what each email says, and labels nothing", async () => {
    mocks.categoryKeywords = ["checkout", "alice@example.com"];

    await connectMail(
      scriptedModel(categorizeStep(NEWSLETTERS, PERSONAL), () =>
        answerStep("5 newsletters and 1 personal email"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Label my inbox by category");

    expect(promptOfCall(1)).toContain('"classified":6');
    expect(promptOfCall(1)).toContain('"label":"Newsletters","matched":5');
    expect(promptOfCall(1)).toContain('"label":"Personal","matched":1');
    expect(await BulkPlanModel.countDocuments()).toBe(2);
    expect(labeledCount("Newsletters")).toBe(0);
  });

  it("labels exactly the emails a category matched once its plan is applied", async () => {
    mocks.categoryKeywords = ["checkout"];

    await connectMail(
      scriptedModel(
        categorizeStep(NEWSLETTERS),
        planStep("applyBulkChange"),
        () => answerStep("Labeled 5 newsletters"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Label last month's newsletters");

    expect(promptOfCall(2)).toContain('"changed":5');
    expect(labeledCount("Newsletters")).toBe(5);
  });

  it("makes no plan for a category nothing matched", async () => {
    mocks.categoryKeywords = ["no email says this"];

    await connectMail(
      scriptedModel(categorizeStep(NEWSLETTERS), () =>
        answerStep("Nothing fits"),
      ),
    );

    await run(MANAGE_INBOX_SKILL, "Label my newsletters");

    expect(promptOfCall(1)).toContain('"label":"Newsletters","matched":0');
    expect(await BulkPlanModel.countDocuments()).toBe(0);
  });
});
