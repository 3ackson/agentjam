import {
  EXPLORE_REPOSITORY_SKILL_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  REVIEW_PULL_REQUEST_SKILL_NAME,
} from "../coder/constants.js";
import {
  exploreRepositoryInputSchema,
  implementChangeInputSchema,
  reviewPullRequestInputSchema,
  type Route,
} from "./types.js";

export const CODER_ROUTES: Route[] = [
  {
    kind: "coder",
    skill: IMPLEMENT_CHANGE_SKILL_NAME,
    input: implementChangeInputSchema,
  },
  {
    kind: "coder",
    skill: EXPLORE_REPOSITORY_SKILL_NAME,
    input: exploreRepositoryInputSchema,
  },
  {
    kind: "coder",
    skill: REVIEW_PULL_REQUEST_SKILL_NAME,
    input: reviewPullRequestInputSchema,
  },
];

export const ROUTE_NOUN = "route";

export const MAX_ROUTE_DRAFTS = 3;

export const ANSWER_REPORT_NAME = "answer.md";

export const REVIEW_REPORT_NAME = "review.md";
