import { DEFAULT_CLOSING_TOOL } from "./constants.js";
import type { FinishCheck, FinishGate, FinishRun } from "./types.js";

export const refusalsNote = ({
  refusals,
  maxRefusals,
  closingTool = DEFAULT_CLOSING_TOOL,
}: FinishGate) => {
  const left = maxRefusals - refusals;

  return left > 0
    ? `${closingTool} can be refused ${left} more ${left === 1 ? "time" : "times"} before the work is delivered as it stands.`
    : `The next ${closingTool} delivers the work as it stands.`;
};

export const appliedRuns = (checks: FinishCheck[]): FinishRun[] =>
  checks.flatMap((check) => {
    if (typeof check === "function") return [check];

    return check.appliesTo() ? [check.run] : [];
  });
