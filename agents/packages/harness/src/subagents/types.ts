import type { IncomingTask } from "@agentjam/sdk";
import type { LanguageModel, Tool, ToolSet } from "ai";
import { z } from "zod";
import type { Clock } from "../clock/types.js";
import type { LoopClock, ResultFilter, ToolOutput } from "../toolbox/types.js";
import { MAX_PIECE_TITLE_CHARS, MAX_SUBAGENT_PIECES } from "./constants.js";

export const pieceSchema = z.object({
  title: z
    .string()
    .min(1)
    .max(MAX_PIECE_TITLE_CHARS)
    .describe(
      "A few words naming the piece, which the requester sees while it runs",
    ),
  brief: z
    .string()
    .min(1)
    .describe(
      "Everything the worker needs to do the piece, since it sees nothing else of the task",
    ),
});

export const runSubagentsInputSchema = z.object({
  pieces: z.array(pieceSchema).min(1).max(MAX_SUBAGENT_PIECES),
});

export const handInInputSchema = z.object({
  result: z
    .string()
    .min(1)
    .describe(
      "Everything the piece found or made that the task needs, and what is missing if it isn't done",
    ),
});

export type SubagentPiece = z.infer<typeof pieceSchema>;

export type RunSubagentsInput = z.infer<typeof runSubagentsInputSchema>;

export type HandInInput = z.infer<typeof handInInputSchema>;

export type SubagentStatus = "handedIn" | "unfinished" | "failed";

/** How a worker's piece went, as the main loop reads it. */
export interface SubagentReport {
  title: string;
  status: SubagentStatus;
  result?: string;
  error?: string;
  steps: number;
}

/** What a task's workers share with its main loop, and the tools each of them works its piece with. */
export interface SubagentContext {
  task: IncomingTask;
  /** Stops every worker, the task's signal unless set. */
  signal?: AbortSignal;
  model: LanguageModel;
  clock: Clock;
  /** The main loop's closing tool, if it has one, which no worker gets. */
  closingTool?: string;
  /** What the agent tells its workers beyond how to work a piece and hand it in. */
  instructions?: string;
  maxSteps?: number;
  /** What every string in every result of a worker's tools, `handIn` included, passes through before its model sees it. */
  filter?: ResultFilter;
  // INVARIANT: no worker gets a tool that starts workers, schedules, asks the requester or closes the main loop.
  /** A worker's tools for its piece, guarded by `loop`, which holds the worker's own steps. */
  tools: (piece: SubagentPiece, loop: LoopClock) => ToolSet;
}

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
export type SubagentTools = {
  runSubagents: Tool<RunSubagentsInput, ToolOutput>;
};
