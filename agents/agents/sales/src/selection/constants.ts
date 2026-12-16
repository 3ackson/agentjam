import type { Budget, RequesterTools } from "@agentjam/lib-harness";
import {
  ACCOUNT_BRIEF_SKILL,
  DRAFT_OUTREACH_SKILL,
  ENRICH_PERSON_SKILL,
  EXPORT_SKILL,
  REFRESH_LIST_SKILL,
  VERIFY_EMAIL_SKILL,
} from "../agent/constants.js";
import { ICP_SKILL, LEAD_SCORING_SKILL } from "../craft/constants.js";
import { MAIL_AGENT_NAME, MANAGE_INBOX_SKILL } from "../outreach/constants.js";
import type { SelectionPreset } from "./types.js";

export const SELECTION_BUDGET: Budget = {
  targetMs: 4 * 60_000,
  ceilingMs: 8 * 60_000,
  maxCents: 40,
  pricedAt: "gpt-6-luna",
};

export const MAX_SELECTION_STEPS = 40;
export const MAX_NUDGES = 2;
export const MAX_SUBMISSION_REFUSALS = 2;
export const GRACE_STEPS = 2;
export const MAX_LISTED_PROBLEMS = 8;

export const MAX_RESEARCH_REQUESTS = 2;
export const MAX_SKILL_REQUESTS = 4;

export const COUNTED_TOOLS: (keyof RequesterTools)[] = [
  "runSkill",
  "scheduleForRequester",
];

// INVARIANT: each of these waits on a task with its own budget, so the sandbox is paused and the
// clock stopped while it does.
export const WAITING_TOOLS: (keyof RequesterTools)[] = [
  "runSkill",
  "delegateTask",
  "waitForTasks",
];

export const SENDING_FIELD = "allowSending";

export const SEND_REFUSAL =
  `Error: a task this one starts never sends email, so start it with ${SENDING_FIELD} off. Sending needs ` +
  "the requester to ask for it directly, once their human confirms it.";

export const MAIL_ONLY_REFUSAL =
  `Error: this task sends email only by delegating to ${MAIL_AGENT_NAME}'s ${MANAGE_INBOX_SKILL} with ${SENDING_FIELD} on, so start ` +
  "any other skill or task with it off. draft-outreach only saves drafts when this agent runs it.";

export const DEFAULT_SEARCH_RESULTS = 10;
export const MAX_SEARCH_RESULTS = 25;
export const OVERSAMPLE = 3;

export const SAMPLE_LEADS = 3;
export const WEB_SNIPPET_CHARS = 300;
export const MAX_FINDINGS_CHARS = 6000;

export const CLOSING_TOOLS: Record<SelectionPreset, string> = {
  open: "finish",
  prospect: "submitProspects",
};

// INVARIANT: never lists prospect, which the loop does itself.
export const RUNNABLE_SKILLS = [
  VERIFY_EMAIL_SKILL,
  ENRICH_PERSON_SKILL,
  ACCOUNT_BRIEF_SKILL,
  DRAFT_OUTREACH_SKILL,
  EXPORT_SKILL,
  REFRESH_LIST_SKILL,
];

export const EARLIER_LEADS = "earlier";
export const SELECTION_SKILLS = [ICP_SKILL, LEAD_SCORING_SKILL];

export const CUSTOMER_LIST_EXTENSIONS = ["csv", "tsv", "xlsx", "json", "jsonl"];
export const CUSTOMER_LIST_FORMATS = "CSV, TSV, XLSX, JSON or JSONL";
export const DEFAULT_CUSTOMER_LIST_EXTENSION = "csv";
export const MAX_CUSTOMER_LIST_BYTES = 5 * 1024 * 1024;

export const NO_ICP_SUMMARY =
  "The research ran out of time before its ideal customer profile was summarised.";

export const NO_ANSWER =
  "The work ran out of time before an answer was written. The people it found are listed with this answer.";
