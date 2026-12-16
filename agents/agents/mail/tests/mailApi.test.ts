import { describe, expect, it } from "vitest";
import { GmailAdapter } from "../src/mail/adapters/gmail.js";
import { OutlookAdapter } from "../src/mail/adapters/outlook.js";

const PROVIDERS = [
  {
    provider: "gmail",
    api: new GmailAdapter("token").api,
    sending: /\.send$/,
    drafting: /\.drafts\.(create|update)$/,
    trashing: /\.trash$/,
  },
  {
    provider: "outlook",
    api: new OutlookAdapter("token").api,
    sending: /_(send|reply|replyAll|forward)$/,
    drafting: /(_CreateMessage|_create(Reply|ReplyAll|Forward))$/,
    trashing: /_DeleteMessage$/,
  },
];

describe.each(PROVIDERS)(
  "$provider's API operations",
  ({ api, ...patterns }) => {
    const ids = api.operations.map(({ id }) => id);

    it("groups only operations its committed list holds", () => {
      for (const id of Object.values(api.groups).flat()) {
        expect(ids).toContain(id);
      }
    });

    it.each(["sending", "drafting", "trashing"] as const)(
      "puts every %s operation in its group",
      (group) => {
        const matching = ids.filter((id) => patterns[group].test(id));

        expect(matching).not.toEqual([]);
        expect(api.groups[group]).toEqual(expect.arrayContaining(matching));
      },
    );

    it("holds no operation that deletes email permanently", () => {
      expect(
        ids.filter((id) =>
          /messages\.(delete|batchDelete)$|threads\.delete$|drafts\.delete$|permanentDelete/.test(
            id,
          ),
        ),
      ).toEqual([]);
    });
  },
);
