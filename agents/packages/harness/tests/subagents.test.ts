import type {
  LanguageModelV4CallOptions,
  LanguageModelV4GenerateResult,
} from "@ai-sdk/provider";
import { tool } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { setTimeout as sleep } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { Clock } from "../src/clock/types.js";
import {
  HAND_IN_TOOL,
  SUBAGENT_CONCURRENCY,
} from "../src/subagents/constants.js";
import { SubagentServices } from "../src/subagents/services.js";
import type {
  SubagentContext,
  SubagentReport,
} from "../src/subagents/types.js";
import {
  TEST_MODEL,
  clockAt,
  executeTool,
  loopTask,
  promptText,
  textStep,
  toolCallStep,
} from "./fakes.js";

const titled = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    title: `Piece ${index + 1}`,
    brief: `Look into area ${index + 1}`,
  }));

const titleOf = (options: LanguageModelV4CallOptions) =>
  promptText(options).match(/Piece \d+/)?.[0] ?? "unknown";

const workerModel = (
  answer: (title: string) => LanguageModelV4GenerateResult = (title) =>
    toolCallStep(HAND_IN_TOOL, { result: `Found ${title}` }),
) => {
  const usage = { active: 0, peak: 0, calls: 0 };

  const model = new MockLanguageModelV4({
    modelId: TEST_MODEL,
    doGenerate: async (options) => {
      usage.calls += 1;
      usage.active += 1;
      usage.peak = Math.max(usage.peak, usage.active);
      await sleep(5);
      usage.active -= 1;

      return answer(titleOf(options));
    },
  });

  return { model, usage };
};

const runPieces = async (
  context: Pick<SubagentContext, "model"> &
    Partial<Pick<SubagentContext, "clock" | "tools">>,
  count: number,
) => {
  const fake = loopTask();

  const { runSubagents } = SubagentServices.tools({
    task: fake.task,
    clock: clockAt(),
    closingTool: "finish",
    tools: () => ({}),
    ...context,
  });

  const output = await executeTool(runSubagents, { pieces: titled(count) });

  return {
    ...fake,
    workers: (JSON.parse(output.message) as { workers: SubagentReport[] })
      .workers,
  };
};

describe("runSubagents", () => {
  it(`runs a worker per piece, at most ${SUBAGENT_CONCURRENCY} at a time, each as a step of its own group`, async () => {
    const { model, usage } = workerModel();

    const { workers, steps } = await runPieces({ model }, 7);

    expect(usage.peak).toBe(SUBAGENT_CONCURRENCY);

    expect(workers).toEqual(
      titled(7).map(({ title }) => ({
        title,
        status: "handedIn",
        result: `Found ${title}`,
        steps: 1,
      })),
    );

    expect(steps.map(({ text, group }) => [text, group])).toEqual(
      titled(7).map(({ title }) => [title, title]),
    );
  });

  it("starts no worker once the budget is spent, reporting the rest unfinished", async () => {
    const { model, usage } = workerModel();
    const clock: Clock = { ...clockAt(), maxCents: 0.0001 };

    const { workers } = await runPieces(
      { model, clock },
      SUBAGENT_CONCURRENCY + 2,
    );

    expect(usage.calls).toBe(SUBAGENT_CONCURRENCY);

    expect(workers.slice(SUBAGENT_CONCURRENCY)).toEqual([
      { title: "Piece 5", status: "unfinished", steps: 0 },
      { title: "Piece 6", status: "unfinished", steps: 0 },
    ]);
  });

  it("stops every worker once the task is cancelled, throwing rather than reporting", async () => {
    const fake = loopTask();

    const { model, usage } = workerModel((title) => {
      fake.controller.abort();

      return toolCallStep(HAND_IN_TOOL, { result: title });
    });

    const { runSubagents } = SubagentServices.tools({
      task: fake.task,
      model,
      clock: clockAt(),
      closingTool: "finish",
      tools: () => ({}),
    });

    await expect(
      executeTool(runSubagents, { pieces: titled(SUBAGENT_CONCURRENCY + 2) }),
    ).rejects.toThrow(/abort/i);

    expect(usage.calls).toBeLessThanOrEqual(SUBAGENT_CONCURRENCY);
  });

  it("reports a failed worker and one that never hands in, rather than throwing", async () => {
    const { model } = workerModel((title) => {
      if (title === "Piece 1") throw new Error("the model is down");

      return title === "Piece 2"
        ? textStep("I looked around")
        : toolCallStep(HAND_IN_TOOL, { result: "Found it" });
    });

    const { workers, steps } = await runPieces({ model }, 3);

    expect(workers).toEqual([
      {
        title: "Piece 1",
        status: "failed",
        error: "the model is down",
        steps: 1,
      },
      { title: "Piece 2", status: "unfinished", steps: 1 },
      { title: "Piece 3", status: "handedIn", result: "Found it", steps: 1 },
    ]);

    expect(steps.map(({ failed }) => failed)).toEqual([true, true, false]);
  });

  it("gives each worker the tools for its piece, and refuses to give one the tools that start workers, schedule, ask or finish", async () => {
    const { model } = workerModel();

    const lookup = tool({
      description: "Looks a thing up",
      inputSchema: z.object({}),
      execute: async () => "found",
    });

    const { workers } = await runPieces(
      { model, tools: ({ title }) => ({ [`lookup${title.at(-1)}`]: lookup }) },
      2,
    );

    const calls = model.doGenerateCalls.map(({ tools = [] }) =>
      tools.map(({ name }) => name).toSorted(),
    );

    expect(workers.map(({ status }) => status)).toEqual([
      "handedIn",
      "handedIn",
    ]);

    expect(calls).toEqual(
      expect.arrayContaining([
        [HAND_IN_TOOL, "lookup1"],
        [HAND_IN_TOOL, "lookup2"],
      ]),
    );

    for (const withheld of [
      "runSubagents",
      "scheduleForRequester",
      "ask",
      "askRequester",
      "finish",
    ]) {
      await expect(
        runPieces({ model, tools: () => ({ [withheld]: lookup }) }, 1),
      ).rejects.toThrow(`A worker never gets ${withheld}`);
    }
  });

  it("gives workers any tool but the ones no worker gets when the main loop has no closing tool", async () => {
    const { model } = workerModel();

    const finish = tool({
      description: "Finishes something",
      inputSchema: z.object({}),
      execute: async () => "finished",
    });

    const { runSubagents } = SubagentServices.tools({
      task: loopTask().task,
      model,
      clock: clockAt(),
      tools: () => ({ finish }),
    });

    const output = await executeTool(runSubagents, { pieces: titled(1) });
    const offered = model.doGenerateCalls[0]?.tools?.map(({ name }) => name);

    expect(output.message).toContain('"status":"handedIn"');
    expect(offered).toEqual(["finish", HAND_IN_TOOL]);
  });
});
