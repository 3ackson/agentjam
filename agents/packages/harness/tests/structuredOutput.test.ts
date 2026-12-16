import {
  create,
  defineSkill,
  MemoryRelay,
  setStructuredOutput,
  type Agent,
  type IncomingTask,
  type JsonSchema,
} from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it } from "vitest";
import { FinishServices } from "../src/finish/services.js";
import type { FinishGate, FinishOutcome } from "../src/finish/types.js";
import { clockAt, promptText, scriptedModel, textStep } from "./fakes.js";

const greetingSchema: JsonSchema = {
  type: "object",
  properties: { greeting: { type: "string" } },
  required: ["greeting"],
};

let agents: Agent[] = [];

afterEach(async () => {
  await Promise.all(agents.map((agent) => agent.close()));
  agents = [];
});

const setup = async (finish: (task: IncomingTask) => Promise<void>) => {
  const network = new MemoryRelay();

  const open = defineSkill({
    name: "open",
    description: "Translates anything",
    default: true,
    perform: async (task) => {
      await finish(task);

      return "Bonjour";
    },
  });

  const translator = await create({
    name: "translator",
    network,
    skills: [open],
  });

  const requester = await create({ name: "requester", network });
  agents = [await translator.connect(), await requester.connect()];

  return agents[1]!;
};

const propose = (requester: Agent, outputSchema?: JsonSchema) =>
  requester.propose(
    "translator",
    "Say hello in French",
    outputSchema === undefined ? {} : { outputSchema },
  );

describe("FinishServices.outputCheck", () => {
  it("makes the handed-in answer the output the requester asked for, billing the model's calls", async () => {
    const model = scriptedModel([textStep('{"greeting": "Bonjour"}')]);
    const clock = clockAt();
    const outcomes: FinishOutcome[] = [];

    const requester = await setup(async (task) => {
      const gate: FinishGate = { refusals: 0, maxRefusals: 2 };

      outcomes.push(
        await FinishServices.attempt(gate, clock, false, [
          FinishServices.outputCheck({ task, model, clock, answer: "Bonjour" }),
        ]),
      );
    });

    const task = await propose(requester, greetingSchema);
    await task.result();

    expect(outcomes).toEqual([
      { finished: true, forced: false, overridden: [] },
    ]);

    expect(await task.getOutput()).toEqual({ greeting: "Bonjour" });
    expect(clock.spentCents).toBeGreaterThan(0);
    expect(promptText(model.doGenerateCalls[0]!)).toContain("Bonjour");
    expect(promptText(model.doGenerateCalls[0]!)).toContain('\\"greeting\\"');
  });

  it("asks a model with structured outputs for the output through them", async () => {
    const model = new MockLanguageModelV4({
      modelId: "gpt-6.1-sol",
      doGenerate: [textStep('{"greeting": "Bonjour"}')],
    });

    const requester = await setup(async (task) => {
      await FinishServices.attempt(
        { refusals: 0, maxRefusals: 2 },
        clockAt(),
        false,
        [
          FinishServices.outputCheck({
            task,
            model,
            clock: undefined,
            answer: "Bonjour",
          }),
        ],
      );
    });

    const task = await propose(requester, greetingSchema);
    await task.result();

    expect(await task.getOutput()).toEqual({ greeting: "Bonjour" });

    expect(model.doGenerateCalls[0]?.responseFormat).toMatchObject({
      type: "json",
    });
  });

  it("refuses an answer a model with structured outputs can't fit to the output, rather than failing the task", async () => {
    const wrong = textStep('{"greeting": 5}');
    const outcomes: FinishOutcome[] = [];

    const model = new MockLanguageModelV4({
      modelId: "gpt-6.1-sol",
      doGenerate: [wrong, wrong],
    });

    const requester = await setup(async (task) => {
      outcomes.push(
        await FinishServices.attempt(
          { refusals: 0, maxRefusals: 2 },
          clockAt(),
          false,
          [
            FinishServices.outputCheck({
              task,
              model,
              clock: undefined,
              answer: "Bonjour",
            }),
          ],
        ),
      );

      await setStructuredOutput(task, '{"greeting": "Bonjour"}', async () => ({
        greeting: "Bonjour",
      }));
    });

    const task = await propose(requester, greetingSchema);
    await task.result();

    const refusal = outcomes[0]?.finished === false ? outcomes[0].refusal : "";

    expect(model.doGenerateCalls).toHaveLength(2);
    expect(refusal).toContain("The output's greeting");
  });

  it("skips a task whose requester asked for no output", async () => {
    const model = scriptedModel([]);
    const outcomes: FinishOutcome[] = [];

    const requester = await setup(async (task) => {
      outcomes.push(
        await FinishServices.attempt(
          { refusals: 0, maxRefusals: 2 },
          clockAt(),
          false,
          [
            FinishServices.outputCheck({
              task,
              model,
              clock: undefined,
              answer: "Bonjour",
            }),
          ],
        ),
      );
    });

    const task = await propose(requester);
    await task.result();

    expect(outcomes).toEqual([
      { finished: true, forced: false, overridden: [] },
    ]);

    expect(model.doGenerateCalls).toHaveLength(0);
    expect(await task.getOutput()).toBeUndefined();
  });

  it("refuses an answer that can't fill the output, and fails the task once the work is delivered as it stands", async () => {
    const wrong = textStep('{"greeting": 5}');
    const model = scriptedModel([wrong, wrong, wrong, wrong]);
    const gate: FinishGate = { refusals: 0, maxRefusals: 1 };
    const outcomes: FinishOutcome[] = [];

    const requester = await setup(async (task) => {
      const check = FinishServices.outputCheck({
        task,
        model,
        clock: undefined,
        answer: "Bonjour",
      });

      for (let attempt = 0; attempt < 2; attempt++) {
        outcomes.push(
          await FinishServices.attempt(gate, clockAt(), false, [check]),
        );
      }
    });

    const task = await propose(requester, greetingSchema);

    await expect(task.result()).rejects.toThrow(
      "The output couldn't be read after 2 drafts",
    );

    expect(outcomes).toHaveLength(1);
    expect(outcomes[0]).toMatchObject({ finished: false });

    const refusal = outcomes[0]?.finished === false ? outcomes[0].refusal : "";

    expect(refusal).toContain(
      "couldn't fill the output the requester asked for",
    );

    expect(refusal).toContain("The output's greeting");
    expect(refusal).toContain(JSON.stringify(greetingSchema));

    expect(refusal).toContain(
      "The next finish delivers the work as it stands.",
    );
  });
});
