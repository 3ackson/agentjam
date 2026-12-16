import { errorMessage } from "@agentjam/lib-errors";
import { mapWithConcurrency, truncate } from "@agentjam/lib-utils";
import { tool, type ToolSet } from "ai";
import { toTextOutput } from "../catalog/utils.js";
import { timeIsUp } from "../clock/utils.js";
import { CrewServices } from "../crew/services.js";
import type { RequesterGuard } from "../requester/types.js";
import type { LoopClock } from "../toolbox/types.js";
import { filteredTools, toModelContent } from "../toolbox/utils.js";
import {
  DEFAULT_SUBAGENT_STEPS,
  HAND_IN_TOOL,
  MAX_HANDED_IN_CHARS,
  MAX_SUBAGENT_PIECES,
  SUBAGENT_CONCURRENCY,
  SUBAGENT_NAME,
  WITHHELD_WORKER_TOOLS,
} from "./constants.js";
import {
  handInInputSchema,
  runSubagentsInputSchema,
  type SubagentContext,
  type SubagentPiece,
  type SubagentReport,
  type SubagentTools,
} from "./types.js";
import { constructWorkerInstructions, constructWorkerPrompt } from "./utils.js";

class Services {
  public tools(
    context: SubagentContext,
    guard: RequesterGuard = (work) => work(),
  ): SubagentTools {
    return {
      runSubagents: tool({
        description:
          `Runs a worker on each of up to ${MAX_SUBAGENT_PIECES} pieces of your task that don't depend on each other, ` +
          `${SUBAGENT_CONCURRENCY} at a time, and returns what each handed in. A worker sees only its piece's brief, ` +
          "and shares your time and budget.",
        inputSchema: runSubagentsInputSchema,
        execute: ({ pieces }) =>
          guard(async () => {
            const workers = await mapWithConcurrency(
              pieces,
              SUBAGENT_CONCURRENCY,
              (piece) => this.runWorker(piece, context),
            );

            return toTextOutput(JSON.stringify({ workers }));
          }),
        toModelOutput: ({ output }) => toModelContent(output),
      }),
    };
  }

  private async runWorker(
    piece: SubagentPiece,
    context: SubagentContext,
  ): Promise<SubagentReport> {
    const {
      task,
      model,
      clock,
      instructions,
      filter,
      signal = task.signal,
    } = context;

    const { title } = piece;
    const steps = { used: 0, max: context.maxSteps ?? DEFAULT_SUBAGENT_STEPS };

    signal.throwIfAborted();

    if (timeIsUp(clock)) return { title, status: "unfinished", steps: 0 };

    let handedIn: string | undefined;

    const pieceTools = {
      ...this.getWorkerTools(piece, context, {
        clock,
        steps,
        closingTool: HAND_IN_TOOL,
        ...(filter && { filter }),
      }),
      [HAND_IN_TOOL]: tool({
        description: "Hands in your piece's result, which ends your work",
        inputSchema: handInInputSchema,
        execute: async ({ result }) => {
          handedIn = result;

          return "Handed in.";
        },
      }),
    };

    const tools =
      filter === undefined ? pieceTools : filteredTools(pieceTools, filter);

    try {
      await task.step(
        title,
        async (update) => {
          await CrewServices.work({
            name: SUBAGENT_NAME,
            model,
            instructions: constructWorkerInstructions(instructions),
            prompt: constructWorkerPrompt(piece),
            tools,
            steps,
            done: () => handedIn !== undefined,
            signal,
            clock,
            task,
          });

          if (handedIn === undefined) await update.fail();
        },
        { group: title },
      );
    } catch (error) {
      if (signal.aborted) throw error;

      return {
        title,
        status: "failed",
        error: errorMessage(error),
        steps: steps.used,
      };
    }

    if (handedIn === undefined) {
      return { title, status: "unfinished", steps: steps.used };
    }

    return {
      title,
      status: "handedIn",
      result: truncate(handedIn, MAX_HANDED_IN_CHARS),
      steps: steps.used,
    };
  }

  private getWorkerTools(
    piece: SubagentPiece,
    { tools, closingTool }: SubagentContext,
    loop: LoopClock,
  ): ToolSet {
    const workerTools = tools(piece, loop);

    const withheld = [
      ...WITHHELD_WORKER_TOOLS,
      ...(closingTool === undefined ? [] : [closingTool]),
    ].filter((name) => name in workerTools);

    if (withheld.length > 0) {
      throw new Error(`A worker never gets ${withheld.join(", ")}`);
    }

    return workerTools;
  }
}

export const SubagentServices = new Services();
