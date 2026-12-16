import type {
  Clock,
  FinishGate,
  Skill,
  StepCount,
  Workspace,
} from "@agentjam/lib-harness";
import type { SupportedModel } from "@agentjam/lib-models";
import type { Attachment } from "@agentjam/sdk";
import type { LanguageModel } from "ai";
import { z } from "zod";
import type { EnrichedPerson } from "../enrichment/types.js";
import { PROSPECTS_FILE } from "../leads/constants.js";
import type { CustomerList, Lead } from "../leads/types.js";
import type { Prospect, ProspectingContext } from "../prospecting/types.js";
import { DEFAULT_SEARCH_RESULTS, MAX_SEARCH_RESULTS } from "./constants.js";

export const searchInputSchema = z.object({
  query: z.string().describe("A semantic description of what to find"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_SEARCH_RESULTS)
    .optional()
    .describe(
      `How many results to return, ${DEFAULT_SEARCH_RESULTS} by default`,
    ),
});

export const researchInputSchema = z.object({
  request: z.string().describe("A complete description of what to research"),
});

export const submissionSchema = z.object({
  icp: z
    .string()
    .describe("A short description of the ideal customer profile you targeted"),
  file: z
    .string()
    .describe(
      `The JSONL file of your prospects in the project, which leads select writes to ${PROSPECTS_FILE}`,
    ),
});

export const finishSchema = z.object({
  answer: z
    .string()
    .describe(
      "Your reply to the request as the requester reads it: what you found or did, what the skills you ran " +
        "returned, and any schedule you started",
    ),
  file: z
    .string()
    .optional()
    .describe(
      `The JSONL file of the people you found in the project, which leads select writes to ${PROSPECTS_FILE}. ` +
        "They are enriched with email addresses and returned beside your answer. Leave it out when the request isn't for people",
    ),
});

export const submittedRowSchema = z.object({
  name: z.string().trim().min(1),
  linkedinUrl: z.string().trim().min(1),
  title: z.string().nullish(),
  company: z.string().nullish(),
  companyDomain: z.string().nullish(),
  score: z.number().nullish(),
  rationale: z.string().trim().min(1),
});

// INVARIANT: only the host writes these records, into the task's trace, so the people they list were
// all returned by a host-run search of the task or the earlier tasks it follows up on.
export const selectionRecordSchema = z.object({
  selection: z.object({
    leads: z
      .array(
        z.custom<Lead>(
          (value) =>
            typeof value === "object" &&
            value !== null &&
            "linkedinUrl" in value,
        ),
      )
      .default([]),
    searches: z.number().default(0),
    notes: z.number().default(0),
    sandboxSeconds: z.number().default(0),
  }),
});

export type SearchInput = z.infer<typeof searchInputSchema>;

export type SelectionRecord = z.input<
  typeof selectionRecordSchema
>["selection"];

export type EarlierSelection = z.output<
  typeof selectionRecordSchema
>["selection"];

export type Submission = z.infer<typeof submissionSchema>;

export type Finish = z.infer<typeof finishSchema>;

/** Which brief and closing tool the loop runs with: an open request, or the prospect skill's search for people. */
export type SelectionPreset = "open" | "prospect";

export interface SelectedProspect {
  name: string;
  linkedinUrl: string;
  title?: string | undefined;
  company?: string | undefined;
  companyDomain?: string | undefined;
  score?: number | undefined;
  rationale: string;
}

/** What a loop hands its requester: the model's answer when its preset asks for one, and the prospects, enriched, with the profile they were chosen by. */
export interface HandedIn {
  answer: string | undefined;
  icp: string | undefined;
  prospects: Prospect[];
}

/** The rows of a submitted file that may be handed in, and what is wrong with the rest. */
export interface CheckedSubmission {
  prospects: SelectedProspect[];
  problems: string[];
}

export interface SelectionBrief {
  preset: SelectionPreset;
  request: string;
  company?: string | undefined;
  companyUrl?: string | undefined;
  limit: number;
  customers: CustomerList | undefined;
  attachments: Attachment[];
  model: SupportedModel;
  // INVARIANT: true only for an open task whose requester proposed it directly with allowSending on, and then only a
  // delegation to the mail agent may send.
  sending: boolean;
}

/** The sandbox a task's search works in, and whether it holds the files of the attempt or task the search picks up from. */
export interface SelectionWorkspace {
  workspace: Workspace;
  filesKept: boolean;
}

/** One task's search for prospects: its sandbox, its budget, and what its searches have found. */
export interface SelectionSession {
  context: ProspectingContext;
  brief: SelectionBrief;
  model: LanguageModel;
  workspace: Workspace;
  clock: Clock;
  steps: StepCount;
  skills: Skill[];
  read: string[];
  // INVARIANT: holds every person a host-run search returned, by LinkedIn profile, and nobody else,
  // so a prospect is submitted only when a search really found them.
  found: Map<string, Lead>;
  searches: number;
  notes: number;
  researchRequests: number;
  skillRequests: number;
  gate: FinishGate;
  stepsAtTimeUp: number | undefined;
  abandoned: boolean;
  // INVARIANT: holds each person enriched so far, by the LinkedIn URL their search returned, so nobody is billed twice.
  enriched: Map<string, EnrichedPerson>;
  handedIn: HandedIn | undefined;
}
