import { artifactText, useMemoryMongo } from "@agentjam/lib-testing";
import { attachment, create, MemoryRelay, type Agent } from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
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
import { AGENT_NAME, DAILY_BRIEFING_SKILL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { database } from "../src/database/models.js";
import { gmailServer } from "./fakes.js";
import {
  answerStep,
  conversationText,
  toolCallResult,
  toolCallStep,
  type textResult,
} from "./modelFakes.js";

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

vi.mock("@ai-sdk/openai", async () => {
  const { MockLanguageModelV4: ResponderModel } = await import("ai/test");
  const { textResult: reply } = await import("./modelFakes.js");

  return {
    openai: () =>
      new ResponderModel({
        modelId: "gpt-6-luna",
        doGenerate: async () => reply("Ask me anything about your inbox."),
      }),
  };
});

type LoopStep = (
  prompt: string,
) => ReturnType<typeof toolCallStep> | ReturnType<typeof answerStep>;

type WorkerCall = Parameters<MockLanguageModelV4["doGenerate"]>[0];

type WorkerStep = (
  call: WorkerCall,
) => ReturnType<typeof toolCallResult> | ReturnType<typeof textResult>;

const NETWORK_TOOLS = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

const SENDING_TOOLS = ["sendEmail", "sendDraft", "saveDraft"];

const FILTERS_CREATE = "gmail.gmail.users.settings.filters.create";

const VACATION_UPDATE = "gmail.gmail.users.settings.updateVacation";

const WITHHELD_FROM_WORKERS = [
  VACATION_UPDATE,
  "gmail.gmail.users.messages.send",
  "gmail.gmail.users.drafts.create",
  "gmail.gmail.users.messages.trash",
];

const AWAY = { enableAutoReply: true, responseBodyPlainText: "Away" };

const RECEIPTS = [
  {
    from: "receipts@acme.example.com",
    subject: "Your Acme receipt",
    text: "Total: $40.00",
  },
  {
    from: "billing@globex.example.com",
    subject: "Globex receipt",
    text: "Total: $25.00",
  },
];

const SHEET = "vendor,amount\nAcme,40.00\nGlobex,25.00\nUmbrella,60.00\n";

const ROW_PIECES = [
  {
    title: "Acme and Globex rows",
    brief: "Find the receipts for Acme $40.00 and Globex $25.00",
  },
  { title: "Umbrella row", brief: "Find the receipt for Umbrella $60.00" },
];

const SPENDING_USAGE = {
  inputTokens: {
    total: 1e9,
    noCache: 1e9,
    cacheRead: 0,
    cacheWrite: undefined,
  },
  outputTokens: { total: 0, text: 0, reasoning: undefined },
};

let network: MemoryRelay;
let mail: Agent | undefined;
let requester: Agent;
let model: MockLanguageModelV4;

const connectMail = async (
  steps: LoopStep[],
  worker: WorkerStep = () =>
    toolCallResult("handIn", { result: "Nothing found" }),
) => {
  let taken = 0;

  model = new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doStream: async ({ prompt }) =>
      (steps[taken++] ?? (() => answerStep("Done")))(conversationText(prompt)),
    doGenerate: async (call) => worker(call),
  });

  const handle = await create({
    name: AGENT_NAME,
    network,
    ...AgentServices.profile(),
  });

  mail = await handle.connect(
    AgentServices.connection({ model, autoDraftModel: model }),
  );
};

const promptOfCall = (call: number) =>
  conversationText(model.doStreamCalls[call]?.prompt);

const offeredTools = () =>
  model.doStreamCalls[0]?.tools?.map(({ name }) => name) ?? [];

const workerTools = () =>
  model.doGenerateCalls[0]?.tools?.map(({ name }) => name) ?? [];

const workerResults = (call: WorkerCall) =>
  conversationText(call.prompt.filter(({ role }) => role === "tool"));

const callTool = (name: string, input: object) =>
  toolCallStep({
    toolName: "callTool",
    input: { name, input: JSON.stringify(input) },
  });

const searchTools = (query: string) =>
  toolCallStep({ toolName: "searchTools", input: { query } });

const searchNames = (names: string[]) =>
  toolCallStep({ toolName: "searchTools", input: { names } });

const labelIdOf = (name: string) =>
  gmailServer.labels.find((label) => label.name === name)?.id;

const runSubagents = (pieces: typeof ROW_PIECES) =>
  toolCallStep({ toolName: "runSubagents", input: { pieces } });

const manageInbox = async (text: string, allowSending = false) => {
  const task = await requester.propose(AGENT_NAME, text, {
    input: { allowSending },
  });

  return task.result();
};

useMemoryMongo(database);

beforeAll(async () => {
  await gmailServer.start();
});

afterAll(async () => {
  await gmailServer.stop();
});

beforeEach(async () => {
  gmailServer.reset();
  network = new MemoryRelay();
  mail = undefined;
  requester = await (await create({ name: "alice", network })).connect();
});

afterEach(async () => {
  await requester.close();
  await mail?.close();
});

describe("Manage Inbox's default loop", () => {
  it("offers the catalog, workers, network tools and readResult beside the skill's own tools", async () => {
    await connectMail([]);
    await manageInbox("Anything new?");

    expect(offeredTools()).toEqual(
      expect.arrayContaining([
        "searchEmails",
        "searchTools",
        "callTool",
        "readResult",
        "runSubagents",
        "runSkill",
        ...NETWORK_TOOLS,
      ]),
    );
  });

  it("gives no other skill's loop the catalog, workers or network tools", async () => {
    await connectMail([]);

    const task = await requester.propose(AGENT_NAME, "Brief me", {
      skill: DAILY_BRIEFING_SKILL,
      input: {},
    });

    await task.result();

    for (const name of [
      "searchTools",
      "callTool",
      "readResult",
      "runSubagents",
      ...NETWORK_TOOLS,
    ]) {
      expect(offeredTools()).not.toContain(name);
    }
  });

  it("searches the provider's operations without reading the mailbox", async () => {
    const requestCounts: number[] = [];

    await connectMail([
      () => {
        requestCounts.push(gmailServer.requests.length);

        return searchTools("filters that label new email");
      },
      () => {
        requestCounts.push(gmailServer.requests.length);

        return answerStep("You can create a filter.");
      },
    ]);

    await manageInbox("Can you sort new receipts into a label?");

    expect(promptOfCall(1)).toContain(FILTERS_CREATE);
    expect(requestCounts[1]).toBe(requestCounts[0]);
  });

  it("neither lists nor calls an operation that sends while the task can't send", async () => {
    await connectMail([
      () => searchTools("vacation responder auto reply settings"),
      () => callTool(VACATION_UPDATE, { userId: "me", body: AWAY }),
      () => answerStep("Turning the responder on needs allowSending."),
    ]);

    await manageInbox("Turn on my vacation responder");

    const [found, refused] = [promptOfCall(1), promptOfCall(2)];

    expect(found).toContain("gmail.gmail.users.settings.getVacation");
    expect(found).not.toContain(VACATION_UPDATE);
    expect(refused).toContain(`no tool is named ${VACATION_UPDATE}`);
    expect(gmailServer.vacation).toEqual({ enableAutoReply: false });
  });

  it("lists and calls an operation that sends once the task may send", async () => {
    await connectMail([
      () => searchTools("vacation responder auto reply settings"),
      () => callTool(VACATION_UPDATE, { userId: "me", body: AWAY }),
      () => answerStep("Your responder is on."),
    ]);

    await manageInbox("Turn on my vacation responder", true);

    expect(promptOfCall(1)).toContain(VACATION_UPDATE);

    expect(gmailServer.vacation).toMatchObject({
      enableAutoReply: true,
      responseBodyPlainText: "Away",
    });
  });

  it("reports an operation that deletes to the requester, beside the answer", async () => {
    gmailServer.filters.push({
      id: "f-acme",
      criteria: { from: "receipts@acme.example.com" },
      action: { addLabelIds: [] },
    });

    await connectMail([
      () =>
        callTool("gmail.gmail.users.settings.filters.delete", {
          userId: "me",
          id: "f-acme",
        }),
      () => answerStep("Deleted the Acme filter."),
    ]);

    const artifacts = await manageInbox("Delete my Acme receipts filter");

    expect(gmailServer.filters).toEqual([]);

    expect(artifactText(artifacts, "destructive-calls.md")).toContain(
      "gmail.gmail.users.settings.filters.delete",
    );
  });

  it.each([false, true])(
    "never offers an operation that writes a draft, whatever allowSending (%s)",
    async (allowSending) => {
      await connectMail([
        () =>
          searchNames([
            "gmail.gmail.users.drafts.create",
            "gmail.gmail.users.drafts.update",
          ]),
        () => answerStep("Drafts go through saveDraft."),
      ]);

      await manageInbox("Write a draft through the API", allowSending);

      expect(promptOfCall(1)).toContain(
        "no tool is named gmail.gmail.users.drafts.create",
      );

      expect(promptOfCall(1)).toContain(
        "no tool is named gmail.gmail.users.drafts.update",
      );
    },
  );

  it("refuses a skill or a delegated task that would send, while the task can't send", async () => {
    await connectMail([
      () =>
        toolCallStep(
          {
            toolName: "delegateTask",
            input: {
              agent: AGENT_NAME,
              task: "Reply to every unread email and send the replies",
              input: JSON.stringify({ allowSending: true }),
            },
          },
          {
            toolName: "runSkill",
            input: {
              skill: DAILY_BRIEFING_SKILL,
              task: "Brief me",
              input: JSON.stringify({ allowSending: true }),
            },
          },
        ),
      () => answerStep("Sending needs a request with allowSending on."),
    ]);

    await manageInbox("Answer all my unread email");

    const refusals = promptOfCall(1).match(/Refused: This task can't send/g);

    expect(refusals).toHaveLength(2);
    expect(gmailServer.sent).toEqual([]);
  });

  it("gives workers the loop's tools and catalog but what sends, drafts, trashes or asks, even when the task may send", async () => {
    await connectMail(
      [() => runSubagents(ROW_PIECES.slice(1)), () => answerStep("Done")],
      (call) =>
        workerResults(call).includes("searchTools")
          ? toolCallResult("handIn", { result: workerResults(call) })
          : toolCallResult("searchTools", {
              names: [FILTERS_CREATE, ...WITHHELD_FROM_WORKERS],
            }),
    );

    await manageInbox("Check the Umbrella receipt", true);

    expect(workerTools()).toEqual(
      expect.arrayContaining([
        "searchEmails",
        "readThread",
        "addLabels",
        "archiveThreads",
        "previewBulkChange",
        "applyBulkChange",
        "categorizeEmails",
        "readResult",
        "searchTools",
        "callTool",
        "handIn",
      ]),
    );

    for (const name of [
      ...SENDING_TOOLS,
      "trashThreads",
      "addAutoDraftRule",
      "extractInvoices",
      "askRequester",
      "runSubagents",
    ]) {
      expect(workerTools()).not.toContain(name);
    }

    const searched = workerResults(model.doGenerateCalls[1]!);

    expect(searched).not.toContain(`no tool is named ${FILTERS_CREATE}`);

    for (const name of WITHHELD_FROM_WORKERS) {
      expect(searched).toContain(`no tool is named ${name}`);
    }
  });

  it("refuses a worker's bulk plan that trashes", async () => {
    await connectMail(
      [() => runSubagents(ROW_PIECES.slice(1)), () => answerStep("Done")],
      (call) =>
        workerResults(call).includes("previewBulkChange")
          ? toolCallResult("handIn", { result: workerResults(call) })
          : toolCallResult("previewBulkChange", {
              query: "from:receipts@acme.example.com",
              change: { action: "trash" },
            }),
    );

    await manageInbox("Clear out the Umbrella receipts");

    expect(workerResults(model.doGenerateCalls[1]!)).toContain(
      `can't "trash" emails in bulk`,
    );
  });

  it("refuses a worker's delegated task that would send, even when the task may send", async () => {
    await connectMail(
      [() => runSubagents(ROW_PIECES.slice(1)), () => answerStep("Done")],
      (call) =>
        workerResults(call).includes("delegateTask")
          ? toolCallResult("handIn", { result: workerResults(call) })
          : toolCallResult("delegateTask", {
              agent: AGENT_NAME,
              task: "Send the Umbrella vendor a reminder",
              input: JSON.stringify({ allowSending: true }),
            }),
    );

    await manageInbox("Chase the Umbrella receipt", true);

    expect(promptOfCall(1)).toContain("Refused: This task can't send");
    expect(gmailServer.sent).toEqual([]);
  });

  it("stops offering work once the workers spent its budget, since they share its clock", async () => {
    await connectMail(
      [
        () => runSubagents(ROW_PIECES.slice(1)),
        () => searchTools("filters"),
        () => answerStep("Out of budget."),
      ],
      () => toolCallResult("handIn", { result: "Read it" }, SPENDING_USAGE),
    );

    await manageInbox("Check the Umbrella receipt");

    expect(promptOfCall(2)).toContain("Time is up");

    expect(promptOfCall(2)).not.toContain(
      "gmail.gmail.users.settings.filters.list",
    );
  });

  it("reconciles the inbox's receipts against an attached sheet across workers, labeling and filtering, sending nothing", async () => {
    const delivered = await Promise.all(
      RECEIPTS.map((receipt) => gmailServer.deliver(receipt)),
    );

    const threadIds = delivered.map(({ threadId }) => threadId);

    await connectMail(
      [
        () => runSubagents(ROW_PIECES),
        () =>
          toolCallStep({
            toolName: "addLabels",
            input: { threadIds, labels: ["Reconciled"] },
          }),
        () =>
          callTool(FILTERS_CREATE, {
            userId: "me",
            body: {
              criteria: { from: "receipts@acme.example.com" },
              action: { addLabelIds: [labelIdOf("Reconciled")] },
            },
          }),
        () =>
          answerStep(
            "Acme and Globex matched. Umbrella's $60.00 has no receipt.",
          ),
      ],
      (call) => {
        const piece = conversationText(call.prompt);

        if (workerResults(call).includes("searchEmails")) {
          return toolCallResult("handIn", { result: workerResults(call) });
        }

        return toolCallResult("searchEmails", {
          text: piece.includes("Umbrella row") ? "Umbrella" : "receipt",
        });
      },
    );

    const task = await requester.propose(
      AGENT_NAME,
      "Reconcile my receipts against the attached sheet, label the matched ones Reconciled, and label Acme's " +
        "future receipts Reconciled too",
      { attachments: [attachment(SHEET, { name: "expenses.csv" })] },
    );

    const [artifact] = await task.result();

    expect(artifact).toMatchObject({
      text: "Acme and Globex matched. Umbrella's $60.00 has no receipt.",
    });

    expect(promptOfCall(0)).toContain("Umbrella,60.00");
    expect(promptOfCall(1)).toContain("Your Acme receipt");
    expect(promptOfCall(1)).toContain("Globex receipt");

    const labelIds = new Map(
      gmailServer.labels.map(({ name, id }) => [name, id]),
    );

    for (const threadId of threadIds) {
      expect(gmailServer.thread(threadId)[0]?.labelIds).toContain(
        labelIds.get("Reconciled"),
      );
    }

    expect(gmailServer.filters).toEqual([
      expect.objectContaining({
        criteria: expect.objectContaining({
          from: "receipts@acme.example.com",
        }),
        action: expect.objectContaining({
          addLabelIds: [labelIds.get("Reconciled")],
        }),
      }),
    ]);

    expect(gmailServer.sent).toEqual([]);
    expect(gmailServer.drafts).toEqual([]);
  });
});
