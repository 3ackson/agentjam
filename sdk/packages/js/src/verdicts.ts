import type { DeclaredConnection, Verdict } from "./types.js";

/** Options for `accept()`. */
export type AcceptOptions = {
  /** Optional connections of the skill the requester's human must connect before the work starts, like its `connections`. */
  require?: DeclaredConnection[] | undefined;
};

/**
 * Accepts a proposed task. Return it from a skill's `consider` or from `onProposal`. To refuse from a check in a
 * service that `perform` runs too, throw `AgentDeclinedError` there instead of returning `reject()`.
 *
 * @param options The skill's optional connections the proposal's work needs from the start.
 * @returns A verdict accepting the task.
 */
export const accept = ({ require }: AcceptOptions = {}): Verdict => ({
  accepted: true,
  ...(require && require.length > 0 && { require }),
});

/**
 * Declines a proposed task, telling the requester why. Return it from a skill's `consider` or from `onProposal`. To
 * refuse from a check in a service that `perform` runs too, throw `AgentDeclinedError` there instead.
 *
 * @param reason Why the task was declined, shown to the requester.
 * @returns A verdict rejecting the task.
 */
export const reject = (reason: string): Verdict => ({
  accepted: false,
  reason,
});
