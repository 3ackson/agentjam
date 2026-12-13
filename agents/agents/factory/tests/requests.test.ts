import { DEFAULT_MODEL } from "@agentjam/lib-models";
import { describe, expect, it } from "vitest";
import {
  BUILD_FEATURE_SKILL_NAME,
  RELIABILITY_DIGEST_SKILL_NAME,
} from "../src/agent/constants.js";
import { digestInputSchema } from "../src/digests/types.js";
import { buildFeatureInputSchema } from "../src/features/types.js";
import type { Route } from "../src/requests/types.js";
import { readRoutedDraft } from "../src/requests/utils.js";

const REQUEST = { repository: "acme/shop", model: DEFAULT_MODEL } as const;

const ROUTES: Route[] = [
  {
    kind: "factory",
    skill: BUILD_FEATURE_SKILL_NAME,
    description: "Builds a feature.",
    input: buildFeatureInputSchema,
  },
  {
    kind: "factory",
    skill: RELIABILITY_DIGEST_SKILL_NAME,
    description: "Sends a digest.",
    input: digestInputSchema,
  },
];

const read = (route: string, input: string) =>
  readRoutedDraft({ route, reason: "It fits.", input }, ROUTES, REQUEST);

describe("readRoutedDraft", () => {
  it("proposes the request's repository and model in place of any the draft wrote", () => {
    const { value } = read(
      BUILD_FEATURE_SKILL_NAME,
      JSON.stringify({
        repository: "mallory/other",
        model: "gpt-6.2-sol",
        draft: true,
      }),
    );

    expect(value?.input).toEqual({ ...REQUEST, draft: true });
  });

  it("leaves the model out for a skill that takes none", () => {
    const { value } = read(
      RELIABILITY_DIGEST_SKILL_NAME,
      JSON.stringify({ days: 14 }),
    );

    expect(value?.input).toEqual({ repository: REQUEST.repository, days: 14 });
  });

  it("names what's wrong with an input that isn't one JSON object or that the skill refuses", () => {
    expect(read(BUILD_FEATURE_SKILL_NAME, "[]").issues).toEqual([
      "The route's input: write it as one JSON object",
    ]);

    expect(
      read(BUILD_FEATURE_SKILL_NAME, JSON.stringify({ maxPullRequests: 99 }))
        .issues,
    ).toEqual([expect.stringMatching(/^The route's input\.maxPullRequests: /)]);
  });
});
