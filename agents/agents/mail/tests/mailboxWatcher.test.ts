import { useMemoryMongo } from "@agentjam/lib-testing";
import {
  AgentJamError,
  type Agent,
  type DispatchedEvent,
  type IncomingTask,
  type StartedSchedule,
  type TriggerContext,
  type TriggerSchedule,
} from "@agentjam/sdk";
import type { Tool } from "ai";
import { setTimeout as sleep } from "node:timers/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTO_DRAFT_REPLIES_SKILL,
  CATEGORIZE_EMAILS_SKILL,
} from "../src/agent/constants.js";
import { autoDraftTools } from "../src/assistant/tools/autoDraft.js";
import type { AutoDraftToolName } from "../src/assistant/types.js";
import { ClaimCommands, WatchCommands } from "../src/autoDraft/commands.js";
import { RESYNC_SLACK_MS } from "../src/autoDraft/constants.js";
import { EmailClaimModel, MailboxWatchModel } from "../src/autoDraft/models.js";
import type {
  AutoDraftRule,
  EventSubscription,
  Mailbox,
  WatchSnapshot,
} from "../src/autoDraft/types.js";
import { MailboxWatcher } from "../src/autoDraft/watcher.js";
import { database } from "../src/database/models.js";
import { EventServices } from "../src/events/services.js";
import type { EmailReceivedConfig } from "../src/events/types.js";
import type { MailAdapter } from "../src/mail/types.js";
import {
  awaitingHolders,
  fakeEmailConnection,
  GMAIL_CREDENTIALS,
  holderKey,
  mailbox,
  OUTLOOK_CREDENTIALS,
  OWN_ADDRESS,
  releasedHolders,
} from "./fakes.js";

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

  return {
    createMailAdapter: () => ({
      getAccountAddresses: async () => ({
        primary: "me@example.com",
        all: ["me@example.com", "me@alias.example.com"],
      }),
    }),
    createMailboxSource: () => fakes.mailbox,
  };
});

const MAILBOX: Mailbox = { provider: "gmail", emailAddress: OWN_ADDRESS };

const BUG_REPORT = {
  from: "alice@example.com",
  subject: "Checkout is broken",
  text: "Clicking Pay does nothing since this morning.",
  messageId: "<bug-1@example.com>",
};

const RULE: AutoDraftRule = {
  filter: "Bug reports",
  instructions: "Thank them and say we're looking into it",
};

const subscription = (
  scheduleId: string,
  since = new Date(),
  principal = "human@example.com",
): EventSubscription => ({
  scheduleId,
  principal,
  requester: "agentjam-chat",
  since,
  skill: CATEGORIZE_EMAILS_SKILL,
});

let dispatched: DispatchedEvent[];
let watchers: MailboxWatcher[];

const dispatch = async (event: DispatchedEvent) => {
  dispatched.push(event);
};

const startWatcher = async (watch: WatchSnapshot) => {
  const claimed = await WatchCommands.claim(watch, "instance-1");
  const onEnd = vi.fn();
  const watcher = new MailboxWatcher(claimed!, dispatch, onEnd);

  watchers.push(watcher);
  watcher.start();

  return { watcher, onEnd, claimed: claimed! };
};

const storedWatch = () => WatchCommands.findMailbox(MAILBOX);

const firstPoll = () =>
  vi.waitFor(async () => expect((await storedWatch())?.cursor).toBeTruthy());

const claimOf = (emailKey: string) =>
  EmailClaimModel.findOne({ emailKey }).lean();

const handled = (emailKey: string) =>
  vi.waitFor(async () =>
    expect((await claimOf(emailKey))?.handledAt).toBeInstanceOf(Date),
  );

const subscribe = async (...scheduleIds: string[]) => {
  let watch: WatchSnapshot | undefined;

  for (const scheduleId of scheduleIds) {
    watch = await WatchCommands.addSubscription(
      MAILBOX,
      [OWN_ADDRESS],
      subscription(scheduleId),
    );
  }

  return watch!;
};

useMemoryMongo(database);

beforeEach(async () => {
  await Promise.all([
    MailboxWatchModel.deleteMany({}),
    EmailClaimModel.deleteMany({}),
  ]);

  mailbox.reset();
  releasedHolders.clear();
  awaitingHolders.clear();
  dispatched = [];
  watchers = [];
});

afterEach(async () => {
  await Promise.all(watchers.map((watcher) => watcher.stop()));
});

describe("MailboxWatcher events", () => {
  it("dispatches each new email to every subscribed schedule under its own event key", async () => {
    const watch = await subscribe("schedule-a", "schedule-b");

    await startWatcher(watch);
    await firstPoll();

    const email = await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(dispatched).toHaveLength(2));

    expect(dispatched.map(({ eventKeys }) => eventKeys)).toEqual([
      ["email_received:schedule-a"],
      ["email_received:schedule-b"],
    ]);

    expect(dispatched[0]).toMatchObject({
      id: BUG_REPORT.messageId,
      summary: `Email from ${BUG_REPORT.from}: ${BUG_REPORT.subject}`,
      data: {
        messageId: BUG_REPORT.messageId,
        from: BUG_REPORT.from,
        to: OWN_ADDRESS,
        subject: BUG_REPORT.subject,
        bodyText: `${BUG_REPORT.text}\n`,
      },
    });

    await handled(email.id);

    expect(mailbox.drafts.size).toBe(0);
  });

  it("identifies an email without a Message-ID by its provider message id", async () => {
    const watch = await subscribe("schedule-a");

    await startWatcher(watch);
    await firstPoll();

    const email = mailbox.deliverRaw(
      `From: ${BUG_REPORT.from}\r\nSubject: ${BUG_REPORT.subject}\r\n\r\n${BUG_REPORT.text}\r\n`,
      BUG_REPORT.from,
    );

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));

    expect(dispatched[0]).toMatchObject({
      id: email.id,
      data: { messageId: email.id },
    });
  });

  it("dispatches nothing once another instance claimed the watch", async () => {
    const watch = await subscribe("schedule-a");
    const { onEnd } = await startWatcher(watch);

    await firstPoll();

    await MailboxWatchModel.updateOne(
      { _id: watch.id },
      { $inc: { fencingToken: 1 } },
    );

    const email = await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(onEnd).toHaveBeenCalled());

    expect(dispatched).toHaveLength(0);
    expect((await claimOf(email.id))?.handledAt ?? null).toBeNull();
  });

  it("checks the fence right before dispatching, after the email was claimed", async () => {
    const watch = await subscribe("schedule-a");
    const { onEnd, claimed } = await startWatcher(watch);

    await firstPoll();

    vi.spyOn(fakeEmailConnection, "account").mockImplementationOnce(
      async () => {
        await MailboxWatchModel.updateOne(
          { _id: watch.id },
          { $inc: { fencingToken: 1 } },
        );

        return undefined;
      },
    );

    const email = await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(onEnd).toHaveBeenCalled());

    expect(await claimOf(email.id)).toMatchObject({
      fencingToken: claimed.fencingToken,
      handledAt: null,
    });

    expect(dispatched).toHaveLength(0);
  });

  it("drops the subscriptions of ended schedules, and ends the watch once none remain", async () => {
    const watch = await subscribe("schedule-a", "schedule-b");
    const { onEnd } = await startWatcher(watch);

    await firstPoll();

    releasedHolders.add(
      holderKey({ requester: "agentjam-chat", id: "schedule-a" }),
    );

    await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));

    expect(dispatched[0]?.eventKeys).toEqual(["email_received:schedule-b"]);

    expect((await storedWatch())?.subscriptions).toMatchObject([
      { scheduleId: "schedule-b" },
    ]);

    releasedHolders.add(
      holderKey({ requester: "agentjam-chat", id: "schedule-b" }),
    );

    await vi.waitFor(() => expect(onEnd).toHaveBeenCalled());

    expect(dispatched).toHaveLength(1);
    expect(await storedWatch()).toBeUndefined();
  });

  it("skips emails that arrived before a schedule subscribed", async () => {
    const watch = await WatchCommands.addSubscription(
      MAILBOX,
      [OWN_ADDRESS],
      subscription("schedule-a", new Date(Date.now() + 10 * 60_000)),
    );

    await startWatcher(watch);

    const email = await mailbox.deliver(BUG_REPORT);

    await handled(email.id);

    expect(dispatched).toHaveLength(0);
  });

  it("never claims drafts or emails sent from the mailbox's own addresses", async () => {
    const watch = await subscribe("schedule-a");

    await startWatcher(watch);

    const sent = await mailbox.deliver({ ...BUG_REPORT, from: OWN_ADDRESS });

    const draft = await mailbox.deliver(
      { ...BUG_REPORT, messageId: "<draft@example.com>" },
      { isDraft: true },
    );

    const received = await mailbox.deliver({
      ...BUG_REPORT,
      messageId: "<bug-2@example.com>",
    });

    await handled(received.id);

    expect(await claimOf(sent.id)).toBeNull();
    expect(await claimOf(draft.id)).toBeNull();
    expect(dispatched.map(({ id }) => id)).toEqual(["<bug-2@example.com>"]);
  });
});

describe("Email claims", () => {
  it("let a newer fence take over an unhandled claim, and refuse stale or handled ones", async () => {
    const receivedAt = new Date();

    const claim = (fencingToken: number) =>
      ClaimCommands.claim("watch-1", "m1", fencingToken, receivedAt);

    expect(await claim(1)).toBe(true);
    expect(await claim(1)).toBe(false);
    expect(await claim(0)).toBe(false);
    expect(await claim(2)).toBe(true);
    expect(await ClaimCommands.markHandled("watch-1", "m1", 1)).toBe(false);
    expect(await ClaimCommands.markHandled("watch-1", "m1", 2)).toBe(true);
    expect(await claim(3)).toBe(false);

    expect(await claimOf("m1")).toMatchObject({
      fencingToken: 2,
      receivedAt,
      handledAt: expect.any(Date),
    });
  });

  it("keep a watcher from handling an email that a newer owner of the watch claimed", async () => {
    const watch = await subscribe("schedule-a");

    const receivedAt = new Date();

    await startWatcher(watch);
    await firstPoll();
    await ClaimCommands.claim(watch.id, mailbox.nextEmailId, 99, receivedAt);

    const email = await mailbox.deliver(BUG_REPORT, { receivedAt });

    await vi.waitFor(async () =>
      expect((await storedWatch())?.cursor).toBe(mailbox.cursor),
    );

    expect(dispatched).toHaveLength(0);

    expect(await claimOf(email.id)).toMatchObject({
      fencingToken: 99,
      handledAt: null,
    });
  });

  it("are retried on start when they were never handled in the last week", async () => {
    const watch = await subscribe("schedule-a");
    const unhandled = await mailbox.deliver(BUG_REPORT);

    const expired = await mailbox.deliver({
      ...BUG_REPORT,
      messageId: "<bug-0@example.com>",
    });

    await WatchCommands.advanceCursor(watch.id, watch.fencingToken, {
      cursor: mailbox.cursor,
      syncedThrough: new Date(),
    });

    await ClaimCommands.claim(
      watch.id,
      unhandled.id,
      watch.fencingToken,
      unhandled.receivedAt,
    );

    await EmailClaimModel.create({
      watchId: watch.id,
      emailKey: expired.id,
      fencingToken: watch.fencingToken,
      claimedAt: new Date(Date.now() - 8 * 24 * 60 * 60_000),
      receivedAt: expired.receivedAt,
      handledAt: null,
    });

    const { claimed } = await startWatcher(watch);

    await handled(unhandled.id);

    expect(dispatched.map(({ id }) => id)).toEqual([BUG_REPORT.messageId]);

    expect(await claimOf(unhandled.id)).toMatchObject({
      fencingToken: claimed.fencingToken,
    });

    expect(await claimOf(expired.id)).toMatchObject({ handledAt: null });
  });
});

describe("MailboxWatcher cursors", () => {
  it("lists the emails received since the watch started on its first poll", async () => {
    const watch = await subscribe("schedule-a");
    const resync = vi.spyOn(mailbox, "resync");

    await mailbox.deliver(BUG_REPORT);
    await startWatcher(watch);

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));

    expect(resync).toHaveBeenCalledWith(
      new Date(watch.syncedThrough.getTime() - RESYNC_SLACK_MS),
    );
  });

  it("resyncs from where it had synced through once the provider forgot its cursor", async () => {
    const watch = await subscribe("schedule-a");
    const before = await mailbox.deliver(BUG_REPORT);

    await startWatcher(watch);
    await handled(before.id);

    const resync = vi.spyOn(mailbox, "resync");
    const syncedThrough = (await storedWatch())!.syncedThrough;

    mailbox.expireCursors();

    const after = await mailbox.deliver({
      ...BUG_REPORT,
      messageId: "<bug-2@example.com>",
    });

    await handled(after.id);

    expect(dispatched.map(({ id }) => id)).toEqual([
      BUG_REPORT.messageId,
      "<bug-2@example.com>",
    ]);

    const [since] = resync.mock.calls[0]!;

    expect(since.getTime()).toBeGreaterThanOrEqual(
      syncedThrough.getTime() - RESYNC_SLACK_MS,
    );

    expect(since.getTime()).toBeLessThanOrEqual(Date.now() - RESYNC_SLACK_MS);
    expect((await storedWatch())?.cursor).toBe(mailbox.cursor);
  });
});

describe("MailboxWatcher revocation", () => {
  it("drops only the subscription whose access was revoked, and keeps watching with another schedule's grant", async () => {
    await subscribe("schedule-a");

    const watch = await WatchCommands.addSubscription(
      MAILBOX,
      [OWN_ADDRESS],
      subscription("schedule-b", new Date(), "other@example.com"),
    );

    releasedHolders.add(
      holderKey({ requester: "agentjam-chat", id: "schedule-a" }),
    );

    await startWatcher(watch);
    await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));

    expect(dispatched[0]?.eventKeys).toEqual(["email_received:schedule-b"]);

    expect((await storedWatch())?.subscriptions).toMatchObject([
      { scheduleId: "schedule-b" },
    ]);
  });
});

describe("MailboxWatcher lost access", () => {
  it("skips its rounds quietly while every holder waits on its human, keeping them, then goes on once they connect again", async () => {
    const warn = vi.spyOn(console, "warn");
    const watch = await subscribe("schedule-a");

    awaitingHolders.add(
      holderKey({ requester: "agentjam-chat", id: "schedule-a" }),
    );

    await startWatcher(watch);
    await mailbox.deliver(BUG_REPORT);
    await sleep(100);

    expect(dispatched).toHaveLength(0);
    expect(warn).not.toHaveBeenCalled();

    expect((await storedWatch())?.subscriptions).toMatchObject([
      { scheduleId: "schedule-a" },
    ]);

    awaitingHolders.clear();

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));
  });

  it("polls with another principal's grant while one waits on its human, dispatching nothing to the schedule paused on it", async () => {
    await subscribe("schedule-a");

    const watch = await WatchCommands.addSubscription(
      MAILBOX,
      [OWN_ADDRESS],
      subscription("schedule-b", new Date(), "other@example.com"),
    );

    awaitingHolders.add(
      holderKey({ requester: "agentjam-chat", id: "schedule-a" }),
    );

    await startWatcher(watch);
    await mailbox.deliver(BUG_REPORT);

    await vi.waitFor(() => expect(dispatched).toHaveLength(1));

    expect(dispatched[0]?.eventKeys).toEqual(["email_received:schedule-b"]);

    expect((await storedWatch())?.subscriptions).toMatchObject([
      { scheduleId: "schedule-a" },
      { scheduleId: "schedule-b" },
    ]);
  });
});

describe("Mailbox watches", () => {
  it("read watches stored with auto-draft rules, and remove them with their last subscription", async () => {
    await MailboxWatchModel.collection.insertOne({
      ...MAILBOX,
      ownAddresses: [OWN_ADDRESS],
      rules: [{ ruleId: "rule-1", principal: "human@example.com", ...RULE }],
      watchingSince: new Date(),
      cursor: null,
      syncedThrough: new Date(),
      owner: null,
      fencingToken: 0,
      leaseExpiresAt: new Date(0),
    });

    expect((await storedWatch())?.subscriptions).toEqual([]);

    await subscribe("schedule-a");
    await WatchCommands.removeSubscription(MAILBOX, "schedule-a");

    expect(await storedWatch()).toBeUndefined();
  });
});

describe("email_received trigger", () => {
  const SCHEDULE: TriggerSchedule<EmailReceivedConfig> = {
    id: "schedule-1",
    from: "agentjam-chat",
    principal: "human@example.com",
    text: "Categorize my new emails",
    skill: "Categorize Emails",
    trigger: "email_received",
    config: {},
  };

  const context: TriggerContext = {
    fire: async () => undefined,
    credentials: vi.fn().mockResolvedValue(GMAIL_CREDENTIALS),
    account: async () => undefined,
    connectionFetch: () => fetch,
    connectionConfig: async () => ({}),
  };

  it("subscribes the schedule to its mailbox once, however often it activates", async () => {
    const first = await EventServices.watchEmails(SCHEDULE, context);
    const since = (await storedWatch())?.subscriptions[0]?.since;

    await sleep(5);

    const second = await EventServices.watchEmails(SCHEDULE, context);
    const watch = await storedWatch();

    expect(first).toEqual({ eventKeys: ["email_received:schedule-1"] });
    expect(second).toEqual(first);

    expect(watch?.ownAddresses).toEqual([
      "me@example.com",
      "me@alias.example.com",
    ]);

    expect(watch?.subscriptions).toEqual([
      {
        scheduleId: "schedule-1",
        principal: "human@example.com",
        requester: "agentjam-chat",
        since,
        skill: CATEGORIZE_EMAILS_SKILL,
      },
    ]);
  });

  it("remembers the rule of an Auto Draft Replies schedule on its subscription", async () => {
    await EventServices.watchEmails(
      {
        ...SCHEDULE,
        skill: AUTO_DRAFT_REPLIES_SKILL,
        input: { ...RULE, account: "gmail" },
      },
      context,
    );

    expect((await storedWatch())?.subscriptions).toMatchObject([
      { scheduleId: "schedule-1", skill: AUTO_DRAFT_REPLIES_SKILL, rule: RULE },
    ]);
  });

  it("subscribes the schedule to the mailbox of the provider its account belongs to", async () => {
    await EventServices.watchEmails(SCHEDULE, {
      ...context,
      credentials: vi.fn().mockResolvedValue(OUTLOOK_CREDENTIALS),
    });

    const outlookMailbox: Mailbox = {
      provider: "outlook",
      emailAddress: OWN_ADDRESS,
    };

    expect(await WatchCommands.findMailbox(outlookMailbox)).toMatchObject({
      subscriptions: [{ scheduleId: "schedule-1" }],
    });

    expect(await storedWatch()).toBeUndefined();
  });
});

describe("Auto-draft tools", () => {
  const OUTLOOK_MAILBOX: Mailbox = {
    provider: "outlook",
    emailAddress: OWN_ADDRESS,
  };

  const NEW_RULE: AutoDraftRule = {
    filter: "Invoices",
    instructions: "Say we'll pay within a week",
  };

  const adapter = {
    getAccountAddresses: async () => ({
      primary: OWN_ADDRESS,
      all: [OWN_ADDRESS],
    }),
  } as unknown as MailAdapter;

  const schedule = vi.fn(async (): Promise<StartedSchedule> => ({
    scheduleId: `task-1:schedule:${schedule.mock.calls.length}`,
    skill: AUTO_DRAFT_REPLIES_SKILL,
    requiresAction: false,
  }));

  const endSchedule = vi.fn<Agent["endSchedule"]>(async () => undefined);

  const task = {
    from: "agentjam-chat",
    id: "task-1",
    principal: "human@example.com",
    schedule,
  } as unknown as IncomingTask;

  let tools: Record<AutoDraftToolName, Tool>;

  const run = (toolName: AutoDraftToolName, input: object) =>
    tools[toolName].execute!(input, {
      toolCallId: "call-1",
      messages: [],
      context: {},
    });

  const addRuleSubscription = (
    scheduleId: string,
    overrides: Partial<EventSubscription> = {},
  ) =>
    WatchCommands.addSubscription(OUTLOOK_MAILBOX, [OWN_ADDRESS], {
      ...subscription(scheduleId),
      skill: AUTO_DRAFT_REPLIES_SKILL,
      rule: RULE,
      ...overrides,
    });

  const ruleSchedules = async () =>
    (await WatchCommands.findMailbox(OUTLOOK_MAILBOX))?.subscriptions.map(
      ({ scheduleId }) => scheduleId,
    );

  beforeEach(() => {
    schedule.mockClear();
    endSchedule.mockClear();

    tools = autoDraftTools(
      { endSchedule } as unknown as Agent,
      task,
      adapter,
      OUTLOOK_CREDENTIALS,
    );
  });

  it("add a rule as an Auto Draft Replies schedule on new emails, which starts once the task completes", async () => {
    const result = await run("addAutoDraftRule", NEW_RULE);

    expect(schedule).toHaveBeenCalledExactlyOnceWith(
      "Draft a reply to the new email if it matches: Invoices",
      {
        skill: AUTO_DRAFT_REPLIES_SKILL,
        trigger: { name: "email_received", config: {} },
        input: NEW_RULE,
      },
    );

    expect(result).toBe(
      "Added auto-draft rule task-1:schedule:1, which starts drafting replies once this task completes",
    );
  });

  it("answer with the reason the network refuses a rule's schedule", async () => {
    schedule.mockRejectedValueOnce(
      new AgentJamError("The requester opted out of schedules for this task"),
    );

    expect(await run("addAutoDraftRule", NEW_RULE)).toBe(
      "Refused: The requester opted out of schedules for this task",
    );
  });

  it("list the principal's own rules with this requester, and the rules this task added as starting", async () => {
    await addRuleSubscription("rule-1");
    await addRuleSubscription("rule-2", { principal: "other@example.com" });
    await addRuleSubscription("rule-3", { requester: "other-agent" });

    await addRuleSubscription("schedule-4", {
      skill: CATEGORIZE_EMAILS_SKILL,
      rule: undefined,
    });

    await run("addAutoDraftRule", NEW_RULE);

    const listed = JSON.parse(String(await run("listAutoDraftRules", {})));

    expect(listed).toEqual([
      { ruleId: "rule-1", ...RULE, status: "active" },
      {
        ruleId: "task-1:schedule:1",
        ...NEW_RULE,
        status: "starts once this task completes",
      },
    ]);
  });

  it("report auto-drafting disabled when the principal has no rules", async () => {
    await addRuleSubscription("rule-2", { principal: "other@example.com" });

    expect(await run("listAutoDraftRules", {})).toBe(
      "Auto-drafting is disabled",
    );
  });

  it("remove a rule by ending its schedule and dropping its subscription", async () => {
    await addRuleSubscription("rule-1");

    const result = await run("removeAutoDraftRule", { ruleId: "rule-1" });

    expect(result).toBe("Removed auto-draft rule rule-1");

    expect(endSchedule).toHaveBeenCalledExactlyOnceWith(
      "agentjam-chat",
      "rule-1",
      expect.any(String),
    );

    expect(await WatchCommands.findMailbox(OUTLOOK_MAILBOX)).toBeUndefined();
  });

  it("never remove another principal's rule", async () => {
    await addRuleSubscription("rule-2", { principal: "other@example.com" });

    expect(await run("removeAutoDraftRule", { ruleId: "rule-2" })).toBe(
      "There is no auto-draft rule rule-2",
    );

    expect(endSchedule).not.toHaveBeenCalled();
    expect(await ruleSchedules()).toEqual(["rule-2"]);
  });

  it("update a rule by opening a schedule with the changed rule, then ending the old one", async () => {
    await addRuleSubscription("rule-1");

    const result = await run("updateAutoDraftRule", {
      ruleId: "rule-1",
      instructions: "Be brief",
    });

    expect(schedule).toHaveBeenCalledExactlyOnceWith(expect.any(String), {
      skill: AUTO_DRAFT_REPLIES_SKILL,
      trigger: { name: "email_received", config: {} },
      input: { filter: RULE.filter, instructions: "Be brief" },
    });

    expect(endSchedule).toHaveBeenCalledExactlyOnceWith(
      "agentjam-chat",
      "rule-1",
      expect.any(String),
    );

    expect(result).toBe(
      "Replaced auto-draft rule rule-1 with auto-draft rule task-1:schedule:1, which starts drafting replies once this task completes",
    );

    expect(await ruleSchedules()).toBeUndefined();
  });

  it("keep a rule whose replacement the network refuses", async () => {
    await addRuleSubscription("rule-1");

    schedule.mockRejectedValueOnce(
      new AgentJamError("The requester opted out of schedules for this task"),
    );

    const result = await run("updateAutoDraftRule", {
      ruleId: "rule-1",
      filter: "Feature requests",
    });

    expect(result).toBe(
      "Refused: The requester opted out of schedules for this task",
    );

    expect(endSchedule).not.toHaveBeenCalled();
    expect(await ruleSchedules()).toEqual(["rule-1"]);
  });

  it("leave a rule added during this task for a later request to change or remove", async () => {
    await run("addAutoDraftRule", NEW_RULE);

    const updated = await run("updateAutoDraftRule", {
      ruleId: "task-1:schedule:1",
      instructions: "Be brief",
    });

    const removed = await run("removeAutoDraftRule", {
      ruleId: "task-1:schedule:1",
    });

    expect(updated).toBe(removed);
    expect(removed).toContain("starts once this task completes");
    expect(schedule).toHaveBeenCalledTimes(1);
    expect(endSchedule).not.toHaveBeenCalled();
  });

  it("disable auto-drafting by ending the schedule of each of the principal's rules", async () => {
    await addRuleSubscription("rule-1");
    await addRuleSubscription("rule-2", { principal: "other@example.com" });
    await addRuleSubscription("rule-3");

    expect(await run("disableAutoDrafts", {})).toBe(
      "Auto-drafting is disabled",
    );

    expect(endSchedule.mock.calls.map(([, scheduleId]) => scheduleId)).toEqual([
      "rule-1",
      "rule-3",
    ]);

    expect(await ruleSchedules()).toEqual(["rule-2"]);
  });
});
