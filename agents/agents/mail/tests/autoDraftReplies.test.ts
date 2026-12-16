import { useMemoryMongo } from "@agentjam/lib-testing";
import {
  create,
  MemoryRelay,
  type Agent,
  type Artifact,
  type IncomingTask,
} from "@agentjam/sdk";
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
import {
  AGENT_NAME,
  AUTO_DRAFT_REPLIES_SKILL,
} from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { WatchCommands } from "../src/autoDraft/commands.js";
import {
  DraftClaimModel,
  EmailClaimModel,
  MailboxWatchModel,
} from "../src/autoDraft/models.js";
import type { AutoDraftRule, Mailbox } from "../src/autoDraft/types.js";
import { MailboxWatcher } from "../src/autoDraft/watcher.js";
import { database } from "../src/database/models.js";
import { EMAIL_RECEIVED_TRIGGER_NAME } from "../src/events/constants.js";
import { GmailMailboxSource } from "../src/mail/adapters/gmailMailboxSource.js";
import { OutlookMailboxSource } from "../src/mail/adapters/outlookMailboxSource.js";
import { gmailServer, OWN_ADDRESS } from "./fakes.js";
import { graphServer } from "./graphFakes.js";
import { conversationText, textResult } from "./modelFakes.js";

const mocks = vi.hoisted(() => ({ probability: 0 }));

vi.mock("ioredis", async () => ({
  Redis: (await import("./fakes.js")).OfflineRedis,
}));

vi.mock("../src/connections/constants.js", async () => ({
  emailConnection: (await import("./fakes.js")).fakeEmailConnection,
}));

vi.mock("../src/autoDraft/constants.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  WATCH_POLL_INTERVAL_MS: 10,
}));

vi.mock("../src/mail/commands.js", async () => {
  const fakes = await import("./fakes.js");

  const { GmailMailboxSource: Source } =
    await import("../src/mail/adapters/gmailMailboxSource.js");

  return {
    createMailAdapter: () => ({
      getAccountAddresses: async () => ({
        primary: "me@example.com",
        all: ["me@example.com"],
      }),
    }),
    createMailboxSource: (mailbox: Mailbox, accessToken: string) =>
      new Source(accessToken, mailbox.emailAddress, fakes.gmailServer.rootUrl),
  };
});

vi.mock("@ai-sdk/openai", async () => {
  const {
    Experimental_DecisionMockModelV4,
    MockLanguageModelV4: ResponderModel,
  } = await import("ai/test");

  const decisionModel = new Experimental_DecisionMockModelV4({
    supportedQuestionTypes: ["boolean"],
    doDecide: async (options) => ({
      answers: Object.fromEntries(
        Object.keys(options.questions).map((id) => [
          id,
          { type: "boolean", probability: mocks.probability },
        ]),
      ),
      usage: { inputTokens: 1000, outputTokens: 2 },
      warnings: [],
    }),
  });

  const responderModel = new ResponderModel({ modelId: "gpt-6-luna" });

  return {
    openai: Object.assign(() => responderModel, {
      decisionModel: () => decisionModel,
    }),
  };
});

const MAILBOX: Mailbox = { provider: "gmail", emailAddress: OWN_ADDRESS };

const RULE: AutoDraftRule = {
  filter: "Bug reports",
  instructions: "Thank them and say we're looking into it",
};

const BUG_REPORT = {
  from: "alice@example.com",
  subject: "Checkout is broken",
  text: "Clicking Pay does nothing since this morning.",
  messageId: "<bug-1@example.com>",
};

let network: MemoryRelay;
let mail: Agent;
let requester: Agent;
let writer: MockLanguageModelV4;
let watchers: MailboxWatcher[];
let billedCents: number[];

const scheduleDrafting = () =>
  requester.schedule(AGENT_NAME, "Draft replies to bug reports", {
    skill: AUTO_DRAFT_REPLIES_SKILL,
    input: RULE,
    trigger: { name: EMAIL_RECEIVED_TRIGGER_NAME, config: {} },
  });

const startWatcher = async (subscriptions: number) => {
  const watch = await vi.waitFor(async () => {
    const stored = await WatchCommands.findMailbox(MAILBOX);

    expect(stored?.subscriptions).toHaveLength(subscriptions);

    return stored!;
  });

  const claimed = await WatchCommands.claim(watch, "instance-1");

  const watcher = new MailboxWatcher(
    claimed!,
    (event) => mail.dispatch(event),
    () => undefined,
  );

  watchers.push(watcher);
  watcher.start();

  await vi.waitFor(async () =>
    expect((await WatchCommands.findMailbox(MAILBOX))?.cursor).toBeTruthy(),
  );
};

const resultTexts = (artifacts: Artifact[]) =>
  artifacts.flatMap((artifact) =>
    artifact.type === "text" ? [artifact.text] : [],
  );

const runOnBugReport = async () => {
  const schedule = await scheduleDrafting();
  const nextRun = schedule.runs()[Symbol.asyncIterator]().next();

  await startWatcher(1);
  await gmailServer.deliver(BUG_REPORT);

  const { value: run } = await nextRun;
  const artifacts = await run.result();

  await schedule.end();

  return { run, artifacts };
};

useMemoryMongo(database);

beforeAll(async () => {
  await Promise.all([gmailServer.start(), graphServer.start()]);
});

afterAll(async () => {
  await Promise.all([gmailServer.stop(), graphServer.stop()]);
});

beforeEach(async () => {
  await Promise.all([
    MailboxWatchModel.deleteMany({}),
    EmailClaimModel.deleteMany({}),
    DraftClaimModel.deleteMany({}),
  ]);

  gmailServer.reset();
  graphServer.reset();
  mocks.probability = 0;
  watchers = [];
  billedCents = [];
  network = new MemoryRelay();

  writer = new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doGenerate: async () => textResult("Thanks, we're looking into it."),
  });

  const mailHandle = await create({
    name: AGENT_NAME,
    network,
    ...AgentServices.profile(),
  });

  mail = await mailHandle.connect({
    ...AgentServices.connection({
      model: new MockLanguageModelV4(),
      autoDraftModel: writer,
    }),
    onTaskStarted: (task: IncomingTask) => {
      const incrementCost = task.incrementCost.bind(task);

      vi.spyOn(task, "incrementCost").mockImplementation((costCents) => {
        billedCents.push(costCents);
        incrementCost(costCents);
      });
    },
  });

  requester = await (await create({ name: "alice", network })).connect();
});

afterEach(async () => {
  await Promise.all(watchers.map((watcher) => watcher.stop()));
  await requester.close();
  await mail.close();
});

describe("Auto Draft Replies", () => {
  it("drafts a reply to a matching email in its thread, billing the decision and the reply", async () => {
    mocks.probability = 0.9;

    const { run, artifacts } = await runOnBugReport();
    const draftText = gmailServer.drafts[0]?.message.raw.toString();
    const prompt = conversationText(writer.doGenerateCalls[0]?.prompt);

    expect(resultTexts(artifacts)).toEqual([
      "Drafted a reply to the email, saved for review and never sent.",
    ]);

    expect(await run.getOutput()).toEqual({
      messageId: BUG_REPORT.messageId,
      status: "drafted",
    });

    expect(gmailServer.drafts).toHaveLength(1);
    expect(draftText).toContain("Thanks, we're looking into it.");
    expect(draftText).toContain(`In-Reply-To: ${BUG_REPORT.messageId}`);
    expect(prompt).toContain(RULE.instructions);
    expect(billedCents).toHaveLength(2);
    expect(billedCents.every((cents) => cents > 0)).toBe(true);
    expect(gmailServer.sent).toEqual([]);
  });

  it("drafts nothing for an email that doesn't match, billing only the decision", async () => {
    const { run, artifacts } = await runOnBugReport();

    expect(resultTexts(artifacts)).toEqual([
      "Drafted no reply, since the email doesn't match the rule.",
    ]);

    expect(await run.getOutput()).toMatchObject({ status: "notMatching" });
    expect(gmailServer.drafts).toEqual([]);
    expect(writer.doGenerateCalls).toHaveLength(0);
    expect(billedCents).toHaveLength(1);
  });

  it("drafts one reply to an email that several schedules match", async () => {
    mocks.probability = 0.9;

    const schedules = [await scheduleDrafting(), await scheduleDrafting()];

    const nextRuns = schedules.map((schedule) =>
      schedule.runs()[Symbol.asyncIterator]().next(),
    );

    await startWatcher(2);
    await gmailServer.deliver(BUG_REPORT);

    const runs = await Promise.all(nextRuns);
    await Promise.all(runs.map(({ value: run }) => run.result()));

    const outputs = await Promise.all(
      runs.map(({ value: run }) => run.getOutput()),
    );

    expect(outputs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ status: "drafted" }),
        expect.objectContaining({ status: "alreadyDrafted" }),
      ]),
    );

    expect(gmailServer.drafts).toHaveLength(1);
    expect(writer.doGenerateCalls).toHaveLength(1);

    await Promise.all(schedules.map((schedule) => schedule.end()));
  });
});

describe("Mailbox sources", () => {
  it("find a Gmail email by its Message-ID", async () => {
    const email = await gmailServer.deliver(BUG_REPORT);

    const source = new GmailMailboxSource(
      "token",
      OWN_ADDRESS,
      gmailServer.rootUrl,
    );

    expect(await source.findByMessageId(BUG_REPORT.messageId)).toBe(email.id);
    expect(await source.findByMessageId("<other@example.com>")).toBeUndefined();
  });

  it("find an Outlook email by its Message-ID", async () => {
    const email = await graphServer.deliver(BUG_REPORT);
    const source = new OutlookMailboxSource("token", graphServer.rootUrl);

    expect(await source.findByMessageId(BUG_REPORT.messageId)).toBe(email.id);
    expect(await source.findByMessageId("<other@example.com>")).toBeUndefined();
  });
});
