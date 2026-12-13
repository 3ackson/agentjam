import type { IncomingTask } from "@agentjam/sdk";
import { z } from "zod";
import { accountInputSchema } from "../auth/types.js";
import type { BulkContext, BulkPreview } from "../bulk/types.js";
import { emailEventDataSchema, type EmailEventData } from "../events/types.js";
import { GMAIL_SYSTEM_LABEL_NAMES } from "../mail/constants.js";
import { MAX_CATEGORIES, MAX_LABEL_CHARACTERS } from "./constants.js";

export const categorySchema = z.object({
  label: z
    .string()
    .trim()
    .min(1)
    .max(MAX_LABEL_CHARACTERS)
    .refine(
      (label) => !GMAIL_SYSTEM_LABEL_NAMES.includes(label.toUpperCase()),
      "Name the label something other than a system label such as INBOX or STARRED",
    )
    .describe(
      "The name of the label to apply, which can't be a system label such as INBOX, STARRED or SPAM",
    ),
  description: z
    .string()
    .min(1)
    .describe("Which emails belong in the category"),
});

export const categoriesSchema = z
  .array(categorySchema)
  .min(1)
  .max(MAX_CATEGORIES)
  .refine(
    (categories) =>
      new Set(categories.map(({ label }) => label.toLowerCase())).size ===
      categories.length,
    "Give each category its own label",
  )
  .describe("The categories to sort emails into, each with its own label");

export const categorizeInputSchema = accountInputSchema.extend({
  categories: categoriesSchema,
});

export type Category = z.infer<typeof categorySchema>;

/** What a category is judged on: an email's headers and its plain text. */
export type ClassifiedEmail = Pick<
  EmailEventData,
  "from" | "to" | "subject" | "date" | "bodyText"
>;

/** What categorizing a search's matches runs with: the task it bills, and the mailbox its plans are for. */
export interface CategorizeContext extends BulkContext {
  task: Pick<IncomingTask, "step" | "incrementCost">;
}

/** One category's dry run, adding its label to the emails it matched, with no plan when none did. */
export type CategoryPlan = { label: string } & (BulkPreview | { matched: 0 });

export interface CategorizeOutcome {
  /** How many emails the search matched. */
  matched: number;
  /** Whether more emails matched than were classified. */
  capped: boolean;
  classified: number;
  /** The emails whose classification failed, which no plan holds. */
  failed: number;
  categories: CategoryPlan[];
}

export type CategorizeInput = z.infer<typeof categorizeInputSchema>;

/** A run of Categorize Emails, with the schedule's categories and the email whose event started it. */
export type CategorizeTask = IncomingTask<
  CategorizeInput,
  { data: EmailEventData }
>;

export const categorizedEmailSchema = emailEventDataSchema.extend({
  labels: z.array(z.string()),
});

export type CategorizedEmail = z.infer<typeof categorizedEmailSchema>;

/** The token usage OpenAI's Decisions API reports for one decision, which has no cache or reasoning details. */
export interface DecisionUsage {
  inputTokens: number | undefined;
  outputTokens: number | undefined;
  totalTokens: number | undefined;
}
