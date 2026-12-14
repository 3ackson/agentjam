import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GmailAdapter } from "../src/mail/adapters/gmail.js";
import { gmailServer, headerOf } from "./fakes.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const PROMOTION = "Half off everything";

const INVOICE = "Invoice 1042";

const PLAN = "Quarterly plan draft";

const PHOTOS = "Photos from the trip";

const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

const subjectOf = (messageId: string) =>
  headerOf(
    gmailServer.messages.find(({ id }) => id === messageId)!.raw,
    "Subject",
  );

let adapter: GmailAdapter;

const searchSubjects = async (query: string) => {
  const subjects: string[] = [];
  let pageToken: string | undefined;

  do {
    const page = await adapter.searchPage({ query }, pageToken);
    subjects.push(...page.matches.map(({ id }) => subjectOf(id)!));
    pageToken = page.nextPageToken;
  } while (pageToken);

  return subjects.toSorted();
};

const fetchGmail = (path: string, init?: RequestInit) =>
  fetch(new URL(`gmail/v1/users/me${path}`, gmailServer.rootUrl), init);

beforeAll(async () => {
  await gmailServer.start();
});

afterAll(async () => {
  await gmailServer.stop();
});

beforeEach(async () => {
  gmailServer.reset();
  gmailServer.labels.push({ id: "Label_plans", name: "Plans", type: "user" });
  adapter = new GmailAdapter("google-test-token", gmailServer.rootUrl);

  await gmailServer.deliver(
    { from: "carol@example.com", subject: PHOTOS, text: "Here they are." },
    { labelIds: ["INBOX", "CATEGORY_SOCIAL"], receivedAt: daysAgo(400) },
  );

  await gmailServer.deliver(
    { from: "deals@shop.example", subject: PROMOTION, text: "This week only." },
    { labelIds: ["INBOX", "CATEGORY_PROMOTIONS"], receivedAt: daysAgo(10) },
  );

  await gmailServer.deliver(
    {
      from: "billing@vendor.example",
      subject: INVOICE,
      text: "Your invoice is attached.",
      attachments: [{ filename: "invoice-1042.pdf", content: "%PDF-1.7" }],
    },
    { labelIds: ["INBOX", "CATEGORY_UPDATES"], receivedAt: daysAgo(1) },
  );

  await gmailServer.deliver(
    { from: "bob@example.com", subject: PLAN, text: "Comments welcome." },
    { labelIds: ["INBOX", "CATEGORY_PERSONAL", "Label_plans"] },
  );
});

describe("the fake Gmail server's search", () => {
  it.each([
    ["{from:deals@shop.example from:carol@example.com}", [PROMOTION, PHOTOS]],
    ["from:deals@shop.example OR from:carol@example.com", [PROMOTION, PHOTOS]],
    ["-{from:deals@shop.example from:carol@example.com}", [INVOICE, PLAN]],
    ["(from:bob@example.com OR has:attachment) newer_than:2d", [INVOICE, PLAN]],
    ["subject:(plan quarterly)", [PLAN]],
    ['subject:"plan draft"', [PLAN]],
    ['subject:"draft plan"', []],
    ['"your invoice"', [INVOICE]],
    ["newer_than:2d", [INVOICE, PLAN]],
    ["newer_than:1m", [PROMOTION, INVOICE, PLAN]],
    ["older_than:7d", [PROMOTION, PHOTOS]],
    ["older_than:1y", [PHOTOS]],
    ["has:attachment", [INVOICE]],
    ["has:userlabels", [PLAN]],
    ["has:nouserlabels", [PROMOTION, INVOICE, PHOTOS]],
    ["category:primary", [PLAN]],
    ["category:promotions", [PROMOTION]],
    ["-category:social in:inbox", [PROMOTION, INVOICE, PLAN]],
  ])("matches %s", async (query, subjects) => {
    expect(await searchSubjects(query)).toEqual(subjects.toSorted());
  });
});

describe("the fake Gmail server's errors", () => {
  it.each([
    ["frobnicate:yes", "The fake Gmail server can't search for frobnicate:yes"],
    ["has:drive", "The fake Gmail server can't search for has:drive"],
    ["older_than:2w", "The fake Gmail server can't search for older_than:2w"],
    [
      "{from:bob@example.com",
      'The search "{from:bob@example.com" leaves a "{" unclosed',
    ],
    [
      "from:bob@example.com)",
      'The search "from:bob@example.com)" closes a ")" it never opened',
    ],
  ])(
    "answers the search %s with a 400 naming what it can't search",
    async (query, message) => {
      const response = await fetchGmail(
        `/messages?q=${encodeURIComponent(query)}`,
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: { code: 400, message } });
    },
  );

  it("passes a search it can't run on to the adapter as an error, rather than hanging", async () => {
    await expect(
      adapter.searchPage({ query: "frobnicate:yes" }),
    ).rejects.toThrow("The fake Gmail server can't search for frobnicate:yes");
  });

  it("answers a request that fails while it's served with a 500", async () => {
    const response = await fetchGmail("/messages/batchModify", {
      method: "POST",
      body: "{}",
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ error: { code: 500 } });
  });
});
