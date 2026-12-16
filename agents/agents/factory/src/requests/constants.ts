import type { Budget } from "@agentjam/lib-harness";
import { AGENT_ADDRESS } from "../agent/constants.js";
import {
  CODER_AGENT_NAME,
  EXPLORE_REPOSITORY_SKILL_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  REVIEW_PULL_REQUEST_SKILL_NAME,
} from "../coder/constants.js";
import type { DelegationRule } from "./types.js";

export const REQUEST_LOOP = "request";

// WARNING: the loop waits on the skills and coder tasks it starts, which can take most of an hour, so its
// ceiling is far longer than a loop that works alone, while its cost ceiling covers only its own model calls.
export const REQUEST_BUDGET: Budget = {
  targetMs: 40 * 60_000,
  ceilingMs: 120 * 60_000,
  maxCents: 200,
  pricedAt: "gpt-6-luna",
};

export const REQUEST_STEP_BACKSTOP = 60;

export const MAX_REQUEST_NUDGES = 2;

export const MAX_REQUEST_REFUSALS = 2;

export const DECLINE_TOOL_NAME = "decline";

export const ANSWER_REPORT_NAME = "answer.md";

export const REVIEW_REPORT_NAME = "review.md";

export const MAX_LISTED_INCIDENTS = 20;

export const RESULTS_DIRECTORY = "results";

export const WORKERS_DIRECTORY = "workers";

export const HOST_RESULTS_PREFIX = "agentjam-request-";

export const MAX_READ_LINES = 200;

export const MAX_READ_CHARS = 8_000;

// INVARIANT: the loop's own tools pin a skill's input, attach the request's files and deliver the reports, so
// it never delegates the same work around them.
export const LOOP_DELEGATION_RULES: DelegationRule[] = [
  {
    agent: AGENT_ADDRESS,
    refusal:
      "Run the factory's own skills with runSkill rather than delegating to the factory.",
  },
  {
    agent: CODER_AGENT_NAME,
    skill: IMPLEMENT_CHANGE_SKILL_NAME,
    refusal:
      "Have the coder change the code with implementChange rather than delegating Implement Change.",
  },
  {
    agent: CODER_AGENT_NAME,
    skill: EXPLORE_REPOSITORY_SKILL_NAME,
    refusal:
      "Ask the coder about the code with exploreRepository rather than delegating Explore Repository.",
  },
  {
    agent: CODER_AGENT_NAME,
    skill: REVIEW_PULL_REQUEST_SKILL_NAME,
    refusal:
      "Have the coder review with reviewPullRequest rather than delegating Review Pull Request.",
  },
];

export const WORKER_DELEGATION_RULES: DelegationRule[] = [
  {
    agent: AGENT_ADDRESS,
    refusal:
      "A worker runs none of the factory's skills, so hand in what you found and the request's loop runs them.",
  },
  {
    agent: CODER_AGENT_NAME,
    skill: IMPLEMENT_CHANGE_SKILL_NAME,
    refusal:
      "A worker changes no code, so hand in the fix you propose instead.",
  },
];
