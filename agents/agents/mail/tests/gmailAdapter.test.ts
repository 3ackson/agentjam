import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GmailAdapter } from "../src/mail/adapters/gmail.js";
import { gmailServer, OWN_ADDRESS } from "./fakes.js";

const BUG_REPORT = {
  from: "Alice <alice@example.com>",
  subject: "Checkout is broken",
  text: "Clicking Pay does nothing since this morning.",
};

const THREAD_ID = "checkout";

const labelsOfThread = () =>
  gmailServer.thread(THREAD_ID).map(({ labelIds }) => labelIds);

let adapter: GmailAdapter;

beforeAll(async () => {
  await gmailServer.start();
});

afterAll(async () => {
  await gmailServer.stop();
});

beforeEach(async () => {
  gmailServer.reset();
  adapter = new GmailAdapter("google-test-token", gmailServer.rootUrl);

  for (const messageId of ["<bug-1@example.com>", "<bug-2@example.com>"]) {
    await gmailServer.deliver(
      { ...BUG_REPORT, messageId },
      { labelIds: ["INBOX", "UNREAD", "STARRED"], threadId: THREAD_ID },
    );
  }
});

describe("GmailAdapter threads", () => {
  it("archives a thread by taking every message out of the inbox, keeping its other labels", async () => {
    await adapter.archiveThread(THREAD_ID);

    expect(labelsOfThread()).toEqual([
      ["UNREAD", "STARRED"],
      ["UNREAD", "STARRED"],
    ]);
  });

  it("marks every message of a thread read, then unread again", async () => {
    await adapter.markThreadRead(THREAD_ID, true);

    expect(labelsOfThread()).toEqual([
      ["INBOX", "STARRED"],
      ["INBOX", "STARRED"],
    ]);

    await adapter.markThreadRead(THREAD_ID, false);

    expect(labelsOfThread()).toEqual([
      ["INBOX", "STARRED", "UNREAD"],
      ["INBOX", "STARRED", "UNREAD"],
    ]);
  });
});

describe("GmailAdapter labels", () => {
  it("lists only the labels the mailbox's owner made", async () => {
    await adapter.addLabels(THREAD_ID, ["Bug"]);

    expect(await adapter.listLabels()).toEqual(["Bug"]);
  });

  it("removes a label the owner made, matched ignoring case", async () => {
    await adapter.addLabels(THREAD_ID, ["Bug"]);
    await adapter.removeLabels(THREAD_ID, ["bug"]);

    expect(labelsOfThread()).toEqual([
      ["INBOX", "UNREAD", "STARRED"],
      ["INBOX", "UNREAD", "STARRED"],
    ]);
  });

  it("refuses to remove a system label, which archiving and marking read handle instead", async () => {
    await expect(adapter.removeLabels(THREAD_ID, ["INBOX"])).rejects.toThrow(
      'No label named "INBOX" exists in the mailbox',
    );

    expect(labelsOfThread()).toEqual([
      ["INBOX", "UNREAD", "STARRED"],
      ["INBOX", "UNREAD", "STARRED"],
    ]);
  });
});

describe("GmailAdapter search", () => {
  it("finds the emails sent to a participant or copying them, skipping the rest", async () => {
    await gmailServer.deliver(
      {
        from: OWN_ADDRESS,
        to: "alice@example.com",
        subject: "Re: Checkout is broken",
        text: "Looking into it now.",
      },
      { labelIds: ["SENT"], threadId: THREAD_ID },
    );

    await gmailServer.deliver({
      from: "bob@example.com",
      cc: "alice@example.com",
      subject: "Checkout postmortem",
      text: "Notes from today's incident.",
    });

    await gmailServer.deliver({
      from: "carol@example.com",
      subject: "Lunch?",
      text: "Free on Friday?",
    });

    const found = await adapter.searchMessages({
      participant: "alice@example.com",
      limit: 10,
    });

    expect(found.map(({ subject }) => subject)).toEqual([
      "Checkout postmortem",
      "Re: Checkout is broken",
    ]);
  });

  it("matches a subject of several words, whatever their order in the subject", async () => {
    await gmailServer.deliver({
      from: "bob@example.com",
      subject: "Broken checkout button",
      text: "Same problem here.",
    });

    await gmailServer.deliver({
      from: "carol@example.com",
      subject: "Checkout redesign",
      text: "Mockups attached.",
    });

    const found = await adapter.searchMessages({
      subject: "checkout broken",
      limit: 10,
    });

    expect(found.map(({ subject }) => subject)).toEqual([
      "Broken checkout button",
      "Checkout is broken",
    ]);
  });
});
