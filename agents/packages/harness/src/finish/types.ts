import type { IncomingTask } from "@agentjam/sdk";
import type { LanguageModel } from "ai";
import type { Clock } from "../clock/types.js";

/** How often a task's finish has been refused, and how often it may be before the work is delivered as it stands. */
export interface FinishGate {
  refusals: number;
  maxRefusals: number;
  /** The tool the model hands its work in with, which a refusal names. Defaults to `finish`. */
  closingTool?: string;
}

/**
 * Runs one check of the work before it is delivered, such as a build, a measurement or a blind review.
 *
 * @param forced Whether the work is delivered whatever the check finds, so a check that can't go on without a fix throws.
 * @return What is wrong with the work, written for the model that must fix it, or undefined when nothing is.
 */
export type FinishRun = (forced: boolean) => Promise<string | undefined>;

/** A check that runs only when the request asked for what it checks, such as a report with citations. */
export interface ScopedFinishCheck {
  run: FinishRun;
  /** Whether the request asked for what the check checks, read each time the work is handed in. */
  appliesTo: () => boolean;
}

/** One thing checked of the work before it is delivered, on every request or only on the requests it applies to. */
export type FinishCheck = FinishRun | ScopedFinishCheck;

/** The work a task hands in, and what turns it into the output its requester asked for. */
export interface OutputCheck {
  task: IncomingTask;
  /** The model that fills the output from the work, whose calls are billed to the task and its clock. */
  model: LanguageModel;
  clock: Clock | undefined;
  /** The work as it is handed in, which every value of the output is taken from. */
  answer: string;
}

/**
 * A check threw on work delivered as it stands, which fails the task with `cause`. A closing tool's model loop
 * can't catch it, since the AI SDK turns what a tool throws into a result, so the loop stops on it and throws `cause`.
 */
export class FinishError extends Error {
  public constructor(cause: unknown) {
    super(cause instanceof Error ? cause.message : String(cause), { cause });
  }
}

export type FinishOutcome =
  | { finished: true; forced: boolean; overridden: string[] }
  | { finished: false; refusal: string };
