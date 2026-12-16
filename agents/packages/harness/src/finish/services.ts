import { AgentJamError, setStructuredOutput } from "@agentjam/sdk";
import type { Clock } from "../clock/types.js";
import { timeIsUp } from "../clock/utils.js";
import { DraftServices } from "../draft/services.js";
import { DraftError } from "../draft/types.js";
import {
  FinishError,
  type FinishCheck,
  type FinishGate,
  type FinishOutcome,
  type FinishRun,
  type OutputCheck,
  type ScopedFinishCheck,
} from "./types.js";
import { appliedRuns, outputProblem, refusalsNote } from "./utils.js";

class Services {
  public async attempt(
    gate: FinishGate,
    clock: Clock,
    outOfSteps: boolean,
    checks: FinishCheck[],
  ): Promise<FinishOutcome> {
    const forced =
      outOfSteps || timeIsUp(clock) || gate.refusals >= gate.maxRefusals;

    const overridden: string[] = [];

    for (const run of appliedRuns(checks)) {
      const problem = await this.runCheck(run, forced);

      if (problem === undefined) continue;

      if (!forced) {
        gate.refusals += 1;

        return {
          finished: false,
          refusal: `${problem}\n${refusalsNote(gate)}`,
        };
      }

      overridden.push(problem);
    }

    return { finished: true, forced, overridden };
  }

  private async runCheck(run: FinishRun, forced: boolean) {
    try {
      return await run(forced);
    } catch (error) {
      if (forced) throw new FinishError(error);

      throw error;
    }
  }

  public outputCheck({
    task,
    model,
    clock,
    answer,
  }: OutputCheck): ScopedFinishCheck {
    const structured = DraftServices.structuredModel({ model, task, clock });

    return {
      appliesTo: () => task.outputSchema !== undefined,
      run: async (forced) => {
        try {
          await setStructuredOutput(task, answer, structured);
        } catch (error) {
          const unfilled =
            error instanceof DraftError || error instanceof AgentJamError;

          // INVARIANT: a task with an output schema can't complete without its output, so work delivered as it
          // stands fails the task rather than going out without one.
          if (forced || !unfilled || task.outputSchema === undefined) {
            throw error;
          }

          return outputProblem(error.message, task.outputSchema);
        }

        return undefined;
      },
    };
  }
}

export const FinishServices = new Services();
