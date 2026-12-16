import { describe, expect, it } from "vitest";
import { findLinkedRepositories } from "../src/github/utils.js";

describe("findLinkedRepositories", () => {
  it("finds each repository the text links once, without a .git suffix or trailing period", () => {
    const text =
      "Fix https://github.com/acme/widgets/issues/3 in github.com/Acme/Widgets.git, " +
      "like https://github.com/vercel/next.js.";

    expect(findLinkedRepositories(text)).toEqual([
      "acme/widgets",
      "vercel/next.js",
    ]);
  });

  it("finds nothing in a bare owner/name or a link to an owner alone", () => {
    expect(
      findLinkedRepositories("Fix acme/widgets, see https://github.com/acme"),
    ).toEqual([]);
  });
});
