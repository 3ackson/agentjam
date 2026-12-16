import type { Budget } from "@agentjam/lib-harness";

export const REQUEST_LOOP = "request";

// WARNING: the loop waits on the skills and coder tasks it starts, which can take most of an hour, so its
// ceiling is far longer than a loop that works alone, while its cost ceiling covers only its own model calls.
export const REQUEST_BUDGET: Budget = {
  targetMs: 20 * 60_000,
  ceilingMs: 60 * 60_000,
  maxCents: 100,
  pricedAt: "gpt-6-luna",
};

export const REQUEST_STEP_BACKSTOP = 60;

export const MAX_REQUEST_NUDGES = 2;

export const MAX_REQUEST_REFUSALS = 2;

export const DECLINE_TOOL_NAME = "decline";

export const ANSWER_REPORT_NAME = "answer.md";

export const REVIEW_REPORT_NAME = "review.md";

export const MAX_LISTED_INCIDENTS = 20;
