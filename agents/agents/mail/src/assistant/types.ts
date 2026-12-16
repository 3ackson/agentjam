import type { Clock, StepCount } from "@agentjam/lib-harness";
import type { Agent, IncomingTask } from "@agentjam/sdk";
import type { LanguageModel, ModelMessage, Tool, ToolSet } from "ai";
import { z } from "zod";
import { BULK_GROUPINGS } from "../bulk/constants.js";
import type { EmailEventData } from "../events/types.js";
import { OUTLOOK_SEARCH_FOLDERS } from "../mail/constants.js";
import type {
  MailAdapter,
  MailChangeAction,
  MailProvider,
} from "../mail/types.js";
import type { ResultFiles } from "./tools/catalog.js";

export type ThreadToolName =
  | "searchEmails"
  | "readThread"
  | "listLabels"
  | "trashThreads"
  | "addLabels"
  | "removeLabels"
  | "archiveThreads"
  | "markThreadsRead";

export type BulkToolName =
  | "countEmails"
  | "listEmails"
  | "previewBulkChange"
  | "applyBulkChange"
  | "undoBulkChange"
  | "listBulkChanges"
  | "categorizeEmails";

export type SendToolName = "sendEmail" | "sendDraft";

export type ComposeToolName = "saveDraft" | SendToolName;

export type MailToolName = ThreadToolName | BulkToolName | ComposeToolName;

export type AutoDraftToolName =
  | "listAutoDraftRules"
  | "addAutoDraftRule"
  | "updateAutoDraftRule"
  | "removeAutoDraftRule"
  | "disableAutoDrafts";

export type ReportToolName =
  "findUnanswered" | "listSubscriptions" | "extractInvoices" | "extractEvents";

export type GuideToolName = "readSkill";

export type RequesterToolName = "askRequester";

export type AssistantToolName =
  | MailToolName
  | AutoDraftToolName
  | ReportToolName
  | GuideToolName
  | RequesterToolName;

/** The update a tool call shows while it runs, and the one it settles to once it returns. */
export interface ToolProgress {
  working: string;
  done: string;
}

/** What a skill has the assistant do in the requester's mailbox. */
export interface AssistantBrief {
  /** The skill's description, as the profile shows it. */
  description: string;
  /** The tools the model may call. */
  toolNames: AssistantToolName[];
  /** What the model adheres to, ahead of the guidelines every skill shares. */
  guidelines: string[];
  /**
   * The changes the skill's bulk plans may make, which are none unless it names them. They are the changes
   * its thread tools make, so a bulk plan gets no power a single tool call lacks.
   */
  bulkActions?: MailChangeAction[];
  /**
   * Whether the skill works from what day it is, so its prompt carries the time. The prompts of the skills
   * that don't are the same from one task to the next.
   */
  dated?: boolean;
  /**
   * Whether the loop is the agent's default one, which reaches beyond the skill's tools: the provider's other
   * operations through its catalog, workers that split the request, the requester tools, and other agents.
   */
  defaultLoop?: boolean;
  /** The email whose arrival started the run, which the prompt holds as untrusted data. */
  receivedEmail?: EmailEventData | undefined;
}

/** A skill's tool loop, whose steps every round of it counts, however often a change restarts it. */
export interface AssistantLoop {
  model: LanguageModel;
  task: IncomingTask;
  instructions: string;
  tools: ToolSet;
  messages: ModelMessage[];
  steps: StepCount;
  /** What the loop, its workers and the tasks it delegates have spent, against what they may. */
  clock: Clock;
  results: ResultFiles;
  /** The text of each step the loop has taken, across every round. */
  texts: string[];
}

/** What the model asks a schedule, a skill or another agent's task to do, as far as whether it sends is checked. */
export const subtaskRequestSchema = z.object({
  input: z.unknown().optional(),
});

export const sendingInputSchema = z.object({ allowSending: z.literal(true) });

export const threadIdsSchema = z.array(z.string()).min(1);

export const labelsSchema = z.array(z.string()).min(1);

export const ruleTextSchema = z.string().min(1);

export const bulkSearchSchema = z.object({
  query: z.string().trim().min(1),
  folder: z.enum(OUTLOOK_SEARCH_FOLDERS).optional(),
});

export const bulkGroupingSchema = z.enum(BULK_GROUPINGS);

export const planIdSchema = z.string().min(1);

/** What the default loop reaches beyond its skill's tools with, and the skill's tools its workers pick from. */
export interface DefaultLoopReach {
  agent: Agent;
  task: IncomingTask;
  model: LanguageModel;
  adapter: MailAdapter;
  provider: MailProvider;
  canSend: boolean;
  tools: Record<AssistantToolName, Tool>;
  /** The same tools as `tools`, built for workers, whose bulk plans may not trash. */
  workerTools: Record<AssistantToolName, Tool>;
  toolNames: AssistantToolName[];
  loop: Pick<AssistantLoop, "clock" | "steps" | "results">;
}
