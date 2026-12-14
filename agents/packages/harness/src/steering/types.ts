import type { LanguageModel } from "ai";
import { z } from "zod";
import type { Clock } from "../clock/types.js";

/** A change the requester steered a running task with, applied once the work first reads it. */
export interface Change {
  id: string;
  text: string;
  receivedAt: Date;
  appliedAt?: Date;
}

export type ChangeListener = (changes: Change[]) => Promise<void>;

/** Where a task's changes come from before it starts, and what happens to them as they arrive and are applied. */
export interface SteeringOptions {
  /** The changes an earlier attempt at the task received, of which this one replays those it never applied. */
  replayed?: Change[];
  /** Persists every change received so far, so a resumed attempt can replay them. */
  save?: (changes: Change[]) => Promise<unknown>;
  /** Hears each change once it's applied, such as to record it in the task's trace. */
  onApplied?: (change: Change) => void;
}

/** The task that delegated a subtask, whose model decides whether each change reaches it and how it's worded for it. */
export interface Delegator {
  model: LanguageModel;
  /** What the task asked the subtask to do. */
  brief: string;
  clock?: Clock;
}

/** What the delegator decided for one change and one subtask: the message it sends, unless it keeps the change. */
export interface Forward {
  message: string | undefined;
  taken: boolean;
}

/** A subtask a task waits on, with what its delegator decided for each change passed on while it runs. */
export interface Delegation {
  delegator: Delegator;
  forwards: Map<Change, Forward>;
}

export const steerSubtaskInputSchema = z.object({
  message: z
    .string()
    .min(1)
    .describe(
      "The change, worded for the subtask's work, with whatever it needs from your task to act on it",
    ),
});
