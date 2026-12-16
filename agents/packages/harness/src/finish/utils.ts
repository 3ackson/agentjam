import type { JsonSchema } from "@agentjam/sdk";
import type { StepResult, StopCondition, ToolSet } from "ai";
import { DEFAULT_CLOSING_TOOL } from "./constants.js";
import {
  FinishError,
  type FinishCheck,
  type FinishGate,
  type FinishRun,
} from "./types.js";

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

export const outputProblem = (problem: string, schema: JsonSchema) =>
  `What you handed in couldn't fill the output the requester asked for, which matches this JSON schema: ` +
  `${JSON.stringify(schema)}\n${problem}\nHand the work in again with every value that output needs.`;

export const findFinishError = (steps: StepResult<ToolSet>[]) =>
  steps
    .flatMap(({ content }) => content)
    .map((part) => (part.type === "tool-error" ? part.error : undefined))
    .find((error) => error instanceof FinishError);

export const isFinishFailed: StopCondition<ToolSet> = ({ steps }) =>
  findFinishError(steps) !== undefined;

export const throwFinishError = (steps: StepResult<ToolSet>[]) => {
  const failure = findFinishError(steps);

  if (failure !== undefined) throw failure.cause;
};

export const appliedRuns = (checks: FinishCheck[]): FinishRun[] =>
  checks.flatMap((check) => {
    if (typeof check === "function") return [check];

    return check.appliesTo() ? [check.run] : [];
  });
