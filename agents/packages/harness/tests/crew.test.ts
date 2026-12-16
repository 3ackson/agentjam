import { tool, type ToolSet } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { OVERTIME_GRACE_MS } from "../src/clock/constants.js";
import type { StepCount } from "../src/clock/types.js";
import { CrewServices } from "../src/crew/services.js";
import type { DirectorSession, DirectorSteering } from "../src/crew/types.js";
import { DraftServices } from "../src/draft/services.js";
import { DraftError } from "../src/draft/types.js";
import { outputNote } from "../src/draft/utils.js";
import { FinishServices } from "../src/finish/services.js";
import { FinishError, type FinishGate } from "../src/finish/types.js";
import { judgeRows, openRows, unmetRows } from "../src/ledger/utils.js";
import { ReviewServices } from "../src/review/services.js";
import { reviewSchema } from "../src/review/types.js";
import { SteeringServices } from "../src/steering/services.js";
import type { Change } from "../src/steering/types.js";
import {
  CEILING_MS,
  clockAt,
  fakeSandbox,
  fakeTask,
  projectPath,
  promptText,
  scriptedModel,
  steeredTask,
  textStep,
  toolCallStep,
} from "./fakes.js";

const signal = () => new AbortController().signal;

const closingTool = (accept: () => string) =>
  tool({
    description: "Hands the work in",
    inputSchema: z.object({ notes: z.string() }),
    execute: async () => accept(),
  });

const planSchema = z.object({ steps: z.array(z.string()).min(1) });

const reviewStep = (
  rows: { id: string; pass: boolean; note?: string }[],
  remarks: object[] = [],
) =>
  textStep(
    JSON.stringify({
      rows: rows.map(({ id, pass, note = "" }) => ({
        id,
        seen: `Evidence of ${id}.`,
        pass,
        note,
      })),
      remarks,
    }),
  );

const directorSession = (max = 10): DirectorSession => ({
  messages: [{ role: "user", content: "Fix the bug" }],
  steps: { used: 0, max },
  nudges: 0,
});

const draftRequest = (steps: Parameters<typeof scriptedModel>[0]) => ({
  model: scriptedModel(steps),
  output: "json" as const,
  schema: planSchema,
  noun: "plan",
  instructions: `Plan the change. ${outputNote("json", planSchema, "plan")}`,
  prompt: "Add a retry",
  maxDrafts: 2,
  problems: ({ steps: planned }: z.infer<typeof planSchema>) =>
    planned.length > 3 ? ["The plan has more than three steps"] : [],
  signal: signal(),
  clock: undefined,
  ...fakeTask(),
});

const structuredRequest = (steps: Parameters<typeof scriptedModel>[0]) => ({
  ...draftRequest([]),
  output: "structured" as const,
  model: new MockLanguageModelV4({ modelId: "gpt-6.1-sol", doGenerate: steps }),
});

const finishingModel = () =>
  scriptedModel([
    toolCallStep("finish", { notes: "Done" }),
    textStep("never reached"),
  ]);

const passes = async () => undefined;

const fails = (problem: string) => async () => problem;

const steeredJob = (
  model: ReturnType<typeof scriptedModel>,
  tools: ToolSet,
  done: () => boolean,
  steering: DirectorSteering,
) => ({
  model,
  instructions: "Direct the task.",
  session: directorSession(),
  tools,
  nudge: "Call finish.",
  maxNudges: 2,
  done,
  save: async () => undefined,
  signal: signal(),
  clock: clockAt(),
  steering,
  ...fakeTask(),
});

const amendedNote = async (changes: Change[]) =>
  `Ledger amended with ${changes.map(({ text }) => text).join(", ")}`;

const unreadableLedger = async (): Promise<string> => {
  throw new Error("ledger unreadable");
};

describe("CrewServices.work", () => {
  it("runs a worker with its tools until its closing tool accepts the work, billing every step", async () => {
    const sandbox = fakeSandbox();
    const { task, incrementCost } = fakeTask();
    const clock = clockAt();
    const steps: StepCount = { used: 0, max: 10 };
    let accepted = false;

    const tools = {
      ...sandbox.toolbox.tools({
        workspace: sandbox.workspace,
        signal: signal(),
        clock,
        steps,
        skills: [],
        read: [],
        scope: "parts/a",
        closingTool: "submit",
      }),
      submit: closingTool(() => {
        accepted = true;

        return "Accepted.";
      }),
    };

    const model = scriptedModel([
      toolCallStep("write", {
        path: "parts/a/page.html",
        content: "<h1>A</h1>",
      }),
      toolCallStep("submit", { notes: "One heading" }),
      textStep("never reached"),
    ]);

    const log = await CrewServices.work({
      model,
      instructions: "Build the part.",
      prompt: "Build part a",
      tools,
      steps,
      done: () => accepted,
      signal: signal(),
      clock,
      task,
    });

    expect(sandbox.files.get(projectPath("parts/a/page.html"))).toBe(
      "<h1>A</h1>",
    );

    expect(model.doGenerateCalls).toHaveLength(2);
    expect(steps.used).toBe(2);
    expect(incrementCost).toHaveBeenCalledTimes(2);
    expect(clock.spentCents).toBeGreaterThan(0);
    expect(log[0]).toEqual({ role: "user", content: "Build part a" });
    expect(JSON.stringify(log)).toContain("Wrote parts/a/page.html, 1 lines.");
    expect(promptText(model.doGenerateCalls[0]!)).toContain("cacheControl");
  });

  it("stops a worker that never hands in once its steps run out", async () => {
    const sandbox = fakeSandbox();
    const steps: StepCount = { used: 0, max: 2 };

    const model = scriptedModel([
      toolCallStep("bash", { command: "ls", timeoutSeconds: null }),
      toolCallStep("bash", { command: "ls", timeoutSeconds: null }),
    ]);

    const tools: ToolSet = sandbox.toolbox.tools({
      workspace: sandbox.workspace,
      signal: signal(),
      clock: clockAt(),
      steps,
      skills: [],
      read: [],
      scope: undefined,
      closingTool: "submit",
    });

    await CrewServices.work({
      model,
      instructions: "Work.",
      prompt: "Go",
      tools,
      steps,
      done: () => false,
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    expect(sandbox.commands).toEqual(["ls", "ls"]);
    expect(steps.used).toBe(2);
  });

  it("stops a worker that keeps working once it is overdue, after the step it is taking", async () => {
    const clock = clockAt(CEILING_MS + OVERTIME_GRACE_MS - 1000);
    const steps: StepCount = { used: 0, max: 10 };
    const tick = toolCallStep("tick", { notes: "a" });
    const model = scriptedModel([tick, tick, tick]);

    const tools = {
      tick: closingTool(() => {
        clock.startedAt -= 1000;

        return "Ticked.";
      }),
    };

    await CrewServices.work({
      model,
      instructions: "Work.",
      prompt: "Go",
      tools,
      steps,
      done: () => false,
      signal: signal(),
      clock,
      ...fakeTask(),
    });

    expect(model.doGenerateCalls).toHaveLength(1);
    expect(steps.used).toBe(1);
  });
});

describe("CrewServices.direct", () => {
  it("reminds a director that stops without finishing, saving the session after every step", async () => {
    const directing = directorSession();
    const save = vi.fn(async () => undefined);
    let finished = false;

    const model = scriptedModel([
      textStep("I think I am done."),
      toolCallStep("finish", { notes: "Fixed" }),
    ]);

    const done = await CrewServices.direct({
      model,
      instructions: "Direct the task.",
      session: directing,
      tools: {
        finish: closingTool(() => {
          finished = true;

          return "Delivered.";
        }),
      },
      nudge: "You stopped without calling finish.",
      maxNudges: 2,
      done: () => finished,
      save,
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    expect(done).toBe(true);
    expect(directing.nudges).toBe(1);
    expect(directing.steps.used).toBe(2);
    expect(save).toHaveBeenCalledTimes(2);

    expect(directing.messages.map(({ role }) => role)).toEqual([
      "user",
      "assistant",
      "user",
      "assistant",
      "tool",
    ]);

    expect(promptText(model.doGenerateCalls[1]!)).toContain(
      "You stopped without calling finish.",
    );
  });

  it("gives up on a director that keeps stopping, and on one that runs out of steps", async () => {
    const idle = directorSession();
    const busy = directorSession(2);

    const job = {
      instructions: "Direct.",
      nudge: "Call finish.",
      maxNudges: 1,
      done: () => false,
      save: async () => undefined,
    };

    const stopped = await CrewServices.direct({
      ...job,
      model: scriptedModel([
        textStep("Done."),
        textStep("Done."),
        textStep("never reached"),
      ]),
      session: idle,
      tools: {},
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    const exhausted = await CrewServices.direct({
      ...job,
      model: scriptedModel([
        toolCallStep("note", { notes: "a" }),
        toolCallStep("note", { notes: "b" }),
        textStep("never reached"),
      ]),
      session: busy,
      tools: { note: closingTool(() => "Noted.") },
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    expect(stopped).toBe(false);
    expect(idle.nudges).toBe(2);
    expect(exhausted).toBe(false);
    expect(busy.steps.used).toBe(2);
  });

  it("stops a director that is overdue on time or cost, without reminding it", async () => {
    const late = directorSession();
    const overspent = directorSession();

    const job = {
      instructions: "Direct.",
      nudge: "Call finish.",
      maxNudges: 2,
      done: () => false,
      save: async () => undefined,
    };

    const costly = clockAt();

    const lateModel = scriptedModel([
      toolCallStep("note", { notes: "a" }),
      textStep("never reached"),
    ]);

    const costlyModel = scriptedModel([
      toolCallStep("note", { notes: "a" }),
      textStep("never reached"),
    ]);

    const overspend = closingTool(() => {
      costly.spentCents = costly.maxCents + costly.graceCents;

      return "Noted.";
    });

    const stoppedLate = await CrewServices.direct({
      ...job,
      model: lateModel,
      session: late,
      tools: { note: closingTool(() => "Noted.") },
      signal: signal(),
      clock: clockAt(CEILING_MS + OVERTIME_GRACE_MS),
      ...fakeTask(),
    });

    const stoppedCostly = await CrewServices.direct({
      ...job,
      model: costlyModel,
      session: overspent,
      tools: { note: overspend },
      signal: signal(),
      clock: costly,
      ...fakeTask(),
    });

    expect(stoppedLate).toBe(false);
    expect(lateModel.doGenerateCalls).toHaveLength(0);
    expect(late.nudges).toBe(0);
    expect(stoppedCostly).toBe(false);
    expect(costlyModel.doGenerateCalls).toHaveLength(1);
    expect(overspent.nudges).toBe(0);
    expect(JSON.stringify(overspent.messages)).not.toContain("Call finish.");
  });

  it("carries on from a saved session's steps", async () => {
    const resumed: DirectorSession = {
      messages: [{ role: "user", content: "Fix the bug" }],
      steps: { used: 8, max: 10 },
      nudges: 0,
    };

    const model = scriptedModel([
      toolCallStep("note", { notes: "a" }),
      toolCallStep("note", { notes: "b" }),
      textStep("never reached"),
    ]);

    await CrewServices.direct({
      model,
      instructions: "Direct.",
      session: resumed,
      tools: { note: closingTool(() => "Noted.") },
      nudge: "Call finish.",
      maxNudges: 2,
      done: () => false,
      save: async () => undefined,
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    expect(model.doGenerateCalls).toHaveLength(2);
    expect(resumed.steps.used).toBe(10);
  });
});

describe("CrewServices.direct with steering", () => {
  it("stops the director after the step a change arrives in, and goes on with the change", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);
    let finished = false;

    const tools = {
      look: tool({
        description: "Looks around",
        inputSchema: z.object({}),
        execute: async () => {
          steer("m1", "Use cents");

          return "Looked.";
        },
      }),
      finish: closingTool(() => {
        finished = true;

        return "Delivered.";
      }),
    };

    const model = scriptedModel([
      toolCallStep("look", {}),
      toolCallStep("finish", { notes: "In cents" }),
      textStep("never reached"),
    ]);

    const job = steeredJob(model, tools, () => finished, {
      steering,
      reopen: () => {},
    });

    const done = await CrewServices.direct(job);
    await SteeringServices.end(task);

    expect(done).toBe(true);
    expect(job.session.nudges).toBe(0);
    expect(model.doGenerateCalls).toHaveLength(2);
    expect(promptText(model.doGenerateCalls[1]!)).toContain("Use cents");
    expect(steering.changes[0]?.appliedAt).toBeInstanceOf(Date);
  });

  it("reopens accepted work for a change that arrives as the director finishes", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);
    let finished = false;

    const reopen = vi.fn(() => {
      finished = false;
    });

    const tools = {
      finish: closingTool(() => {
        if (reopen.mock.calls.length === 0) steer("m1", "Round down");
        finished = true;

        return "Delivered.";
      }),
    };

    const model = scriptedModel([
      toolCallStep("finish", { notes: "First take" }),
      toolCallStep("finish", { notes: "Rounded down" }),
    ]);

    const done = await CrewServices.direct(
      steeredJob(model, tools, () => finished, {
        steering,
        apply: amendedNote,
        reopen,
      }),
    );

    await SteeringServices.end(task);

    expect(done).toBe(true);
    expect(reopen).toHaveBeenCalledOnce();
    expect(model.doGenerateCalls).toHaveLength(2);

    expect(promptText(model.doGenerateCalls[1]!)).toContain(
      "Ledger amended with Round down",
    );
  });

  it("leaves a late change unapplied once the director has no rounds left", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);
    const reopen = vi.fn();
    let finished = false;

    while (steering.claimRound());

    const tools = {
      finish: closingTool(() => {
        steer("m1", "Round down");
        finished = true;

        return "Delivered.";
      }),
    };

    const model = scriptedModel([toolCallStep("finish", { notes: "Done" })]);

    const done = await CrewServices.direct(
      steeredJob(model, tools, () => finished, { steering, reopen }),
    );

    await SteeringServices.end(task);

    expect(done).toBe(true);
    expect(reopen).not.toHaveBeenCalled();
    expect(model.doGenerateCalls).toHaveLength(1);
    expect(steering.changes[0]?.appliedAt).toBeUndefined();
  });

  it("leaves a late change unapplied when reopening can't take the acceptance back", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);
    const reopen = vi.fn();
    let finished = false;

    const tools = {
      finish: closingTool(() => {
        steer("m1", "Round down");
        finished = true;

        return "Delivered.";
      }),
    };

    const model = scriptedModel([toolCallStep("finish", { notes: "Done" })]);

    const done = await CrewServices.direct(
      steeredJob(model, tools, () => finished, { steering, reopen }),
    );

    await SteeringServices.end(task);

    expect(done).toBe(true);
    expect(reopen).toHaveBeenCalledOnce();
    expect(model.doGenerateCalls).toHaveLength(1);
    expect(steering.changes[0]?.appliedAt).toBeUndefined();
  });

  it("gives a change back when applying it fails", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);

    steer("m1", "Use cents");

    const job = steeredJob(scriptedModel([]), {}, () => false, {
      steering,
      apply: unreadableLedger,
      reopen: () => {},
    });

    await expect(CrewServices.direct(job)).rejects.toThrow("ledger unreadable");

    expect(await steering.hasPending()).toBe(true);

    await SteeringServices.end(task);
  });
});

describe("DraftServices", () => {
  it("reads an object from a reply with prose around it", async () => {
    const drafting = draftRequest([
      textStep('Here it is:\n```json\n{"steps": ["Wrap the call"]}\n```'),
    ]);

    expect(await DraftServices.object(drafting)).toEqual({
      steps: ["Wrap the call"],
    });

    expect(drafting.incrementCost).toHaveBeenCalledOnce();
    expect(drafting.instructions).toContain('"steps"');
  });

  it("sends a draft's problems back to the model, and fails once the drafts run out", async () => {
    const fixed = draftRequest([
      textStep('{"steps": []}'),
      textStep('{"steps": ["Wrap the call"]}'),
    ]);

    const stuck = draftRequest([
      textStep('{"steps": ["a", "b", "c", "d"]}'),
      textStep("no object here"),
    ]);

    expect(await DraftServices.object(fixed)).toEqual({
      steps: ["Wrap the call"],
    });

    expect(promptText(fixed.model.doGenerateCalls[1]!)).toContain(
      "The plan's steps",
    );

    await expect(DraftServices.object(stuck)).rejects.toThrow(
      "The plan couldn't be read after 2 drafts: Reply with only the plan",
    );

    expect(promptText(stuck.model.doGenerateCalls[1]!)).toContain(
      "The plan has more than three steps",
    );
  });

  it("redrafts structured output that doesn't match the schema, and fails once the drafts run out", async () => {
    const fixed = structuredRequest([
      textStep('{"steps": "Wrap the call"}'),
      textStep('{"steps": ["Wrap the call"]}'),
    ]);

    const stuck = structuredRequest([
      textStep('{"steps": []}'),
      textStep("{}"),
    ]);

    expect(await DraftServices.object(fixed)).toEqual({
      steps: ["Wrap the call"],
    });

    expect(promptText(fixed.model.doGenerateCalls[1]!)).toContain(
      "The plan's steps",
    );

    expect(fixed.incrementCost).toHaveBeenCalledTimes(2);

    await expect(DraftServices.object(stuck)).rejects.toThrow(DraftError);
  });
});

describe("ReviewServices", () => {
  const rows = openRows(["The export has a header row", "Dates are ISO 8601"]);

  const request = (steps: Parameters<typeof scriptedModel>[0]) => ({
    model: scriptedModel(steps),
    output: "json" as const,
    instructions: `You check an export against what was asked of it. ${outputNote("json", reviewSchema, "review")}`,
    evidence:
      "r1: The export has a header row\nr2: Dates are ISO 8601\n\nid,date\n1,03/04/2026",
    rows,
    maxDrafts: 2,
    signal: signal(),
    clock: clockAt(),
    ...fakeTask(),
  });

  it("returns a finding for every row, noting what the evidence showed", async () => {
    const reviewing = request([
      reviewStep(
        [
          { id: "r1", pass: true, note: "ignored for a pass" },
          { id: "r2", pass: false, note: "The date reads 03/04/2026." },
          { id: "r9", pass: true },
        ],
        [
          {
            where: "row 1",
            issue: "The id column is unlabelled",
            broken: false,
          },
        ],
      ),
    ]);

    const { findings, remarks } = await ReviewServices.review(reviewing);
    const judged = judgeRows(rows, findings);

    expect(findings).toEqual([
      { id: "r1", pass: true, note: "Evidence of r1." },
      {
        id: "r2",
        pass: false,
        note: "Evidence of r2. The date reads 03/04/2026.",
      },
    ]);

    expect(remarks).toHaveLength(1);
    expect(unmetRows(judged).map(({ id }) => id)).toEqual(["r2"]);
    expect(reviewing.clock.spentCents).toBeGreaterThan(0);
  });

  it("asks again for a review that leaves a row out", async () => {
    const reviewing = request([
      reviewStep([{ id: "r1", pass: true }]),
      reviewStep([
        { id: "r1", pass: true },
        { id: "r2", pass: true },
      ]),
    ]);

    expect((await ReviewServices.review(reviewing)).findings).toHaveLength(2);

    expect(promptText(reviewing.model.doGenerateCalls[1]!)).toContain(
      "The review has no verdict for r2",
    );
  });
});

describe("FinishServices", () => {
  it("refuses a finish at the first check that finds something wrong, counting the refusal", async () => {
    const gate: FinishGate = { refusals: 0, maxRefusals: 2 };
    const review = vi.fn(passes);

    const outcome = await FinishServices.attempt(gate, clockAt(), false, [
      passes,
      fails("The build fails: missing import."),
      review,
    ]);

    expect(outcome).toEqual({
      finished: false,
      refusal:
        "The build fails: missing import.\nfinish can be refused 1 more time before the work is delivered as it stands.",
    });

    expect(gate.refusals).toBe(1);
    expect(review).not.toHaveBeenCalled();
  });

  it("names the gate's closing tool in a refusal, when it isn't finish", async () => {
    const gate: FinishGate = {
      refusals: 0,
      maxRefusals: 1,
      closingTool: "submitProspects",
    };

    expect(
      await FinishServices.attempt(gate, clockAt(), false, [
        fails("Row 3 names nobody the search found."),
      ]),
    ).toEqual({
      finished: false,
      refusal:
        "Row 3 names nobody the search found.\nThe next submitProspects delivers the work as it stands.",
    });
  });

  it("finishes when every check passes", async () => {
    const gate: FinishGate = { refusals: 1, maxRefusals: 2 };

    expect(
      await FinishServices.attempt(gate, clockAt(), false, [passes, passes]),
    ).toEqual({ finished: true, forced: false, overridden: [] });

    expect(gate.refusals).toBe(1);
  });

  it("delivers the work as it stands once refusals, steps or time run out, telling each check so", async () => {
    const check = vi.fn(fails("Row r2 is unmet."));

    const forced = {
      finished: true,
      forced: true,
      overridden: ["Row r2 is unmet."],
    };

    expect(
      await FinishServices.attempt(
        { refusals: 2, maxRefusals: 2 },
        clockAt(),
        false,
        [check],
      ),
    ).toEqual(forced);

    expect(
      await FinishServices.attempt(
        { refusals: 0, maxRefusals: 2 },
        clockAt(),
        true,
        [check],
      ),
    ).toEqual(forced);

    expect(
      await FinishServices.attempt(
        { refusals: 0, maxRefusals: 2 },
        clockAt(31 * 60_000),
        false,
        [check],
      ),
    ).toEqual(forced);

    expect(check.mock.calls).toEqual([[true], [true], [true]]);
  });

  it("runs a scoped check only when the request asked for what it checks", async () => {
    const gate: FinishGate = { refusals: 0, maxRefusals: 2 };
    const report = vi.fn(fails("report.md is missing."));
    let asksForReport = false;
    const checks = [passes, { run: report, appliesTo: () => asksForReport }];

    const attempt = () =>
      FinishServices.attempt(gate, clockAt(), false, checks);

    const skipped = await attempt();
    asksForReport = true;
    const refused = await attempt();

    expect(skipped).toEqual({ finished: true, forced: false, overridden: [] });
    expect(refused).toMatchObject({ finished: false });
    expect(report).toHaveBeenCalledTimes(1);
  });

  it("marks a check that throws on work delivered as it stands as a FinishError, and leaves one that throws otherwise as it is", async () => {
    const missing = new Error("The output is missing");

    const throws = async () => {
      throw missing;
    };

    const forced = FinishServices.attempt(
      { refusals: 2, maxRefusals: 2 },
      clockAt(),
      false,
      [throws],
    );

    const unforced = FinishServices.attempt(
      { refusals: 0, maxRefusals: 2 },
      clockAt(),
      false,
      [throws],
    );

    await expect(forced).rejects.toThrow(FinishError);
    await expect(forced).rejects.toHaveProperty("cause", missing);
    await expect(unforced).rejects.toBe(missing);
  });

  it("ends a director's or worker's loop and fails it when its closing tool's forced check throws", async () => {
    const missing = new Error("The output is missing");

    const failingTool = () =>
      tool({
        description: "Hands the work in",
        inputSchema: z.object({ notes: z.string() }),
        execute: async () => {
          await FinishServices.attempt(
            { refusals: 0, maxRefusals: 0 },
            clockAt(),
            false,
            [
              async () => {
                throw missing;
              },
            ],
          );

          return "Delivered.";
        },
      });

    const directorModel = finishingModel();
    const workerModel = finishingModel();

    const directed = CrewServices.direct({
      model: directorModel,
      instructions: "Direct the task.",
      session: directorSession(),
      tools: { finish: failingTool() },
      nudge: "You stopped without calling finish.",
      maxNudges: 2,
      done: () => false,
      save: async () => undefined,
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    const worked = CrewServices.work({
      model: workerModel,
      instructions: "Build the part.",
      prompt: "Build part a",
      tools: { finish: failingTool() },
      steps: { used: 0, max: 10 },
      done: () => false,
      signal: signal(),
      clock: clockAt(),
      ...fakeTask(),
    });

    await expect(directed).rejects.toBe(missing);
    await expect(worked).rejects.toBe(missing);

    expect(directorModel.doGenerateCalls).toHaveLength(1);
    expect(workerModel.doGenerateCalls).toHaveLength(1);
  });
});
