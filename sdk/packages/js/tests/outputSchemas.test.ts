import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type {
  IncomingTask,
  JsonSchema,
  OutgoingTask,
  Proposal,
  Skill,
} from "../src/index.js";
import {
  accept,
  AgentJamError,
  InvalidInputError,
  MemoryRelay,
  TaskFailedError,
} from "../src/index.js";
import {
  card,
  join,
  launch,
  type LaunchOptions,
  readToolData,
  type TaskRunner,
} from "./helpers.js";

const hour = 60 * 60 * 1000;

const start = new Date("2026-01-05T08:00:00Z");

const daily = { expression: "0 9 * * *", timeZone: "UTC" };

const settle = () => vi.advanceTimersByTimeAsync(0);

const summarySchema: JsonSchema = {
  type: "object",
  properties: { title: { type: "string" }, words: { type: "integer" } },
  required: ["title", "words"],
  additionalProperties: false,
};

const summary = { title: "Rate limits", words: 120 };

const classify = {
  name: "classify",
  description: "Classifies an email",
  output: z.object({ label: z.enum(["urgent", "later"]) }),
} satisfies Skill;

const summarize = { name: "summarize", description: "Summarizes a thread" };

const digest = {
  name: "digest",
  description: "Summarizes the day",
  runsAs: ["cron"],
} satisfies Skill;

/** Connects a "writer" running each task with `run`, and an "alice" to propose them. */
const setup = async (run: TaskRunner, writer: Partial<LaunchOptions> = {}) => {
  const relay = new MemoryRelay();
  const executor = await launch({
    name: "writer",
    network: relay,
    skills: [classify, summarize, digest],
    run,
    ...writer,
  });

  const requester = await launch({ name: "alice", network: relay });
  return { relay, executor, requester };
};

/** Runs each task by setting `output` with the one-argument `setOutput()`, keeping each task it ran. */
const constructWriter = (output: Record<string, unknown> = summary) => {
  const tasks: IncomingTask[] = [];
  const run: TaskRunner = async (task) => {
    tasks.push(task);
    await task.setOutput(output);

    return "Done";
  };

  return { tasks, run };
};

beforeEach(() => {
  vi.useFakeTimers({ now: start });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("requester output schemas", () => {
  it("reach the executor as the task's output schema, and the output the requester reads", async () => {
    const { tasks, run } = constructWriter();
    const { requester } = await setup(run);

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
      outputSchema: summarySchema,
    });

    await expect(task.getOutput()).resolves.toEqual(summary);
    expect(tasks[0]?.outputSchema).toEqual(summarySchema);
  });

  it("show on the proposal the executor considers, which otherwise shows the skill's own", async () => {
    const proposals: Proposal[] = [];
    const { requester } = await setup(
      (task) =>
        task.setOutput(
          task.skill === "classify" ? { label: "urgent" } : summary,
        ),
      {
        onProposal: (proposal) => {
          proposals.push(proposal);

          return accept();
        },
      },
    );

    const summarized = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
      outputSchema: summarySchema,
    });
    const classified = await requester.propose("writer", "Classify it", {
      skill: "classify",
    });
    await Promise.all([summarized.result(), classified.result()]);

    expect(proposals[0]?.outputSchema).toEqual(summarySchema);
    expect(proposals[1]?.outputSchema).toMatchObject({
      properties: { label: { enum: ["urgent", "later"] } },
    });
  });

  it("leave a task of a skill without one with no output schema", async () => {
    const tasks: IncomingTask[] = [];
    const { requester } = await setup((task) => {
      tasks.push(task);
      return "Done";
    });

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
    });
    await task.result();

    expect(tasks[0]?.outputSchema).toBeUndefined();
  });

  it("fail the task when its output doesn't match", async () => {
    const { run } = constructWriter({ title: "Rate limits" });
    const { requester } = await setup(run);

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
      outputSchema: summarySchema,
    });

    await expect(task.result()).rejects.toThrow(
      new TaskFailedError(
        "Output doesn't match the task's output schema: output must have required property 'words'",
      ),
    );
  });

  it("fail a task that completes without output", async () => {
    const { requester } = await setup(() => "Done");

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
      outputSchema: summarySchema,
    });

    await expect(task.result()).rejects.toThrow(
      new TaskFailedError(
        "The requester set an output schema, so the task must call setOutput() before it completes",
      ),
    );
  });

  it("are refused for a skill with an output schema of its own", async () => {
    const { requester } = await setup(() => "Done");

    const proposal = requester.propose("writer", "Classify it", {
      skill: "classify",
      outputSchema: summarySchema,
    });

    await expect(proposal).rejects.toThrow(
      new AgentJamError('The "classify" skill has its own output schema'),
    );
  });

  it.each([
    [[summarySchema], "The output schema must be a JSON Schema object"],
    [
      { type: "nope" },
      "The output schema doesn't compile: schema is invalid: data/type must be equal to one of the allowed values, data/type must be array, data/type must match a schema in anyOf",
    ],
  ])(
    "are refused when they aren't a JSON Schema object that compiles",
    async (schema, problem) => {
      const { requester } = await setup(() => "Done");

      const proposal = requester.propose("writer", "Summarize it", {
        skill: "summarize",
        outputSchema: schema as JsonSchema,
      });

      await expect(proposal).rejects.toThrow(
        new InvalidInputError("writer", problem),
      );
    },
  );

  it("apply to every run of a schedule", async () => {
    const { tasks, run } = constructWriter();
    const { requester } = await setup(run);

    const schedule = await requester.schedule("writer", "Daily digest", {
      skill: "digest",
      cron: daily,
      outputSchema: summarySchema,
    });
    const runs = schedule.runs()[Symbol.asyncIterator]();
    await vi.advanceTimersByTimeAsync(hour);
    const first = (await runs.next()).value as OutgoingTask;

    await expect(first.getOutput()).resolves.toEqual(summary);
    expect(tasks[0]).toMatchObject({
      scheduleId: schedule.id,
      outputSchema: summarySchema,
    });
  });

  it("apply to every run of a schedule a task started", async () => {
    const tasks: IncomingTask[] = [];
    const { requester } = await setup(async (task) => {
      tasks.push(task);
      if (task.scheduleId === undefined) {
        await task.schedule("Daily digest", {
          skill: "digest",
          cron: daily,
          outputSchema: summarySchema,
        });
      }
      await task.setOutput(summary);

      return "Done";
    });

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
      outputSchema: summarySchema,
    });
    const [schedule] = await task.getSchedules();
    const runs = schedule!.runs()[Symbol.asyncIterator]();
    await vi.advanceTimersByTimeAsync(hour);
    const first = (await runs.next()).value as OutgoingTask;

    await expect(first.getOutput()).resolves.toEqual(summary);
    expect(tasks[1]).toMatchObject({
      scheduleId: schedule!.id,
      outputSchema: summarySchema,
    });
  });

  it("are refused on a schedule a task starts on a skill with its own", async () => {
    const outcomes: unknown[] = [];
    const { requester } = await setup(async (task) => {
      outcomes.push(
        await task
          .schedule("Classify daily", {
            skill: "classify",
            cron: daily,
            outputSchema: summarySchema,
          })
          .catch((error: unknown) => error),
      );

      return "Done";
    });

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
    });
    await task.result();

    expect(outcomes).toEqual([
      new AgentJamError('The "classify" skill has its own output schema'),
    ]);
  });
});

describe("the schedule_task tool", () => {
  it("passes the output schema every run must match", async () => {
    const { tasks, run } = constructWriter();
    const { requester } = await setup(run);
    const tool = requester.tools.find(({ name }) => name === "schedule_task");

    await tool?.execute({
      agent: "writer",
      task: "Daily digest",
      skill: "digest",
      cron: daily.expression,
      outputSchema: JSON.stringify(summarySchema),
    });
    await vi.advanceTimersByTimeAsync(hour);

    expect(tasks[0]?.outputSchema).toEqual(summarySchema);
  });
});

describe("the delegate_task tool", () => {
  it("passes the output schema the task's output must match, and returns the output", async () => {
    const { tasks, run } = constructWriter();
    const { requester } = await setup(run);
    const tool = requester.tools.find(({ name }) => name === "delegate_task");

    const result = await tool?.execute({
      agent: "writer",
      task: "Summarize it",
      skill: "summarize",
      outputSchema: JSON.stringify(summarySchema),
    });

    expect(tasks[0]?.outputSchema).toEqual(summarySchema);
    expect(readToolData(String(result?.text))).toMatchObject({
      output: summary,
    });
  });
});

describe("setOutput with only the output", () => {
  it("checks the output against the skill's own output schema", async () => {
    const { run } = constructWriter({ label: "soon" });
    const { requester } = await setup(run);

    const task = await requester.propose("writer", "Classify it", {
      skill: "classify",
    });

    await expect(task.result()).rejects.toThrow(
      new TaskFailedError(
        "Output doesn't match the task's output schema: output/label must be equal to one of the allowed values",
      ),
    );
  });

  it("refuses a task without an output schema", async () => {
    const { run } = constructWriter();
    const { requester } = await setup(run);

    const task = await requester.propose("writer", "Summarize it", {
      skill: "summarize",
    });

    await expect(task.result()).rejects.toThrow(
      new TaskFailedError(
        "The task has no output schema, so it sets no output",
      ),
    );
  });
});

/** Joins a "writer" and an "alice", which proposes "summary" to the writer with `outputSchema` before it accepts. */
const proposeSummary = async (outputSchema?: JsonSchema) => {
  const relay = new MemoryRelay();
  const writer = await join(relay, card("writer", [summarize]));
  const alice = await join(relay, card("alice"));
  await alice.connection.send({
    type: "task.propose",
    id: "summary",
    to: "writer",
    text: "Summarize it",
    skill: "summarize",
    ...(outputSchema && { outputSchema }),
  });
  await settle();
  await writer.connection.send({
    type: "task.accept",
    id: "accept",
    to: "alice",
    replyTo: "summary",
  });

  return { writer, alice };
};

describe("the memory relay", () => {
  const completion = {
    type: "task.complete",
    id: "done",
    to: "alice",
    taskId: "summary",
  } as const;

  it("refuses a completion whose output doesn't match the requester's schema", async () => {
    const { writer } = await proposeSummary(summarySchema);

    const sent = writer.connection.send({
      ...completion,
      output: { title: "Rate limits" },
    });

    await expect(sent).rejects.toThrow(
      new AgentJamError(
        "Output doesn't match the requester's schema: output must have required property 'words'",
      ),
    );
  });

  it("refuses a completion without the output the requester's schema asks for", async () => {
    const { writer } = await proposeSummary(summarySchema);

    await expect(writer.connection.send(completion)).rejects.toThrow(
      new AgentJamError(
        "The requester set an output schema, so the task must call setOutput() before it completes",
      ),
    );
  });

  it("refuses output from a task with no output schema", async () => {
    const { writer } = await proposeSummary();

    const sent = writer.connection.send({ ...completion, output: summary });

    await expect(sent).rejects.toThrow(
      new AgentJamError("Only a task with an output schema can set output"),
    );
  });

  it("delivers a completion whose output matches", async () => {
    const { writer, alice } = await proposeSummary(summarySchema);

    await writer.connection.send({ ...completion, output: summary });
    await settle();

    expect(alice.inbox.at(-1)).toMatchObject({
      type: "task.complete",
      output: summary,
    });
  });
});
