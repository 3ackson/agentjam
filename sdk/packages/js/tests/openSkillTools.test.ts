import { describe, expect, it, vi } from "vitest";
import type {
  IncomingTask,
  JsonSchema,
  NetworkTool,
  OpenSkillToolOptions,
  ProfileSkill,
  StructuredModel,
} from "../src/index.js";
import {
  AgentJamError,
  MemoryRelay,
  setStructuredOutput,
} from "../src/index.js";
import { chart, notes } from "./files.js";
import { failed, launch } from "./helpers.js";

const greetingSchema: JsonSchema = {
  type: "object",
  properties: { greeting: { type: "string" } },
  required: ["greeting"],
};

const shout = {
  name: "shout",
  description: "Shouts text",
  perform: (task: IncomingTask) => task.text.toUpperCase(),
} satisfies ProfileSkill;

const whisper = {
  name: "whisper",
  description: "Whispers text",
  perform: (task: IncomingTask) => task.text.toLowerCase(),
} satisfies ProfileSkill;

const inspect = {
  name: "inspect",
  description: "Lists the files it receives",
  perform: async (task: IncomingTask) => {
    const files = await Promise.all(
      task.attachments.map(
        async (file) => `${file.name}: ${await file.text()}`,
      ),
    );

    return files.length > 0 ? files.join("\n") : "No files";
  },
} satisfies ProfileSkill;

const findTool = (tools: NetworkTool[], name: string) => {
  const tool = tools.find((candidate) => candidate.name === name);
  if (!tool) throw new Error(`No tool named ${name}`);

  return tool;
};

/** Connects a "shouter" whose default skill runs `loop` with the open skill tools `options` pick, and an "alice" to propose to it. */
const setup = async (
  loop: (tools: NetworkTool[], task: IncomingTask) => Promise<string>,
  options?: OpenSkillToolOptions,
) => {
  const network = new MemoryRelay();
  await launch({
    name: "shouter",
    network,
    skills: [
      {
        name: "open",
        description: "Takes any task",
        default: true,
        perform: (task, { agent }) =>
          loop(agent.getOpenSkillTools(task, options), task),
      },
      shout,
      whisper,
      inspect,
    ],
  });

  return launch({ name: "alice", network });
};

/** Runs the inspect skill with run_skill, passing it `attachments` built from the task's files. */
const inspectWith =
  (attachments?: (task: IncomingTask) => unknown) =>
  async (tools: NetworkTool[], task: IncomingTask) => {
    const run = findTool(tools, "run_skill");
    const { text } = await run.execute({
      skill: "inspect",
      task: "List your files",
      ...(attachments && { attachments: attachments(task) }),
    });

    return text;
  };

describe("getOpenSkillTools", () => {
  it("gives a loop of the agent's own run_skill and schedule_for_requester", async () => {
    const seen: string[][] = [];
    const alice = await setup(async (tools) => {
      seen.push(tools.map(({ name }) => name));
      const run = findTool(tools, "run_skill");
      const { text } = await run.execute({ skill: "shout", task: "hello" });

      return text;
    });

    const task = await alice.propose("shouter", "Shout hello");

    await expect(task.result()).resolves.toMatchObject([
      { text: expect.stringContaining("HELLO") },
    ]);
    expect(seen).toEqual([["run_skill", "schedule_for_requester"]]);
  });

  it("lets run_skill run only the skills runnableSkills lists", async () => {
    const descriptions: string[] = [];
    const alice = await setup(
      async (tools) => {
        const run = findTool(tools, "run_skill");
        descriptions.push(run.description);
        const { text } = await run.execute({ skill: "whisper", task: "HI" });

        return text;
      },
      { runnableSkills: ["shout"] },
    );

    const task = await alice.propose("shouter", "Whisper hi");
    const [result] = await task.result();

    expect(descriptions[0]).toContain('"shout"');
    expect(descriptions[0]).not.toContain('"whisper"');
    expect(result).toMatchObject({
      text: failed('"skill" must be one of shout'),
    });
  });

  it("leaves out run_skill when runnableSkills lists none", async () => {
    const seen: string[][] = [];
    const alice = await setup(
      async (tools) => {
        seen.push(tools.map(({ name }) => name));

        return "Done";
      },
      { runnableSkills: [] },
    );

    const task = await alice.propose("shouter", "Say hi");
    await task.result();

    expect(seen).toEqual([["schedule_for_requester"]]);
  });

  it("never offers the default skill or the task's own, even from a named skill's loop", async () => {
    const offered: unknown[] = [];
    const network = new MemoryRelay();
    await launch({
      name: "shouter",
      network,
      skills: [
        { name: "open", description: "Takes any task", default: true },
        {
          name: "loop",
          description: "Loops over a model",
          perform: (task, { agent }) => {
            const tools = agent.getOpenSkillTools(task);
            offered.push(findTool(tools, "run_skill").inputSchema);

            return "Done";
          },
        },
        shout,
      ],
      run: () => "Opened",
    });
    const alice = await launch({ name: "alice", network });

    const task = await alice.propose("shouter", "Loop", { skill: "loop" });
    await task.result();

    expect(offered).toMatchObject([
      { properties: { skill: { enum: ["shout"] } } },
    ]);
  });

  it("refuses runnableSkills naming the default skill", async () => {
    const alice = await setup(async () => "Done", {
      runnableSkills: ["shout", "open"],
    });

    const task = await alice.propose("shouter", "Open");

    await expect(task.result()).rejects.toThrow(
      'The "open" skill is the agent\'s default, which run_skill never runs',
    );
  });

  it("lets run_skill attach the files the task came with that the model picks", async () => {
    const alice = await setup(
      inspectWith((task) => [{ fileId: task.attachments[1]?.id }]),
    );

    const task = await alice.propose("shouter", "Inspect the notes", {
      attachments: [chart, notes],
    });
    const [result] = await task.result();

    expect(result).toMatchObject({
      text: expect.stringContaining('"text":"notes.csv: a,b\\n1,2"'),
    });
  });

  it("refuses to run_skill with a file the task didn't come with, so the model can correct it", async () => {
    const alice = await setup(inspectWith(() => [{ fileId: "missing" }]));

    const task = await alice.propose("shouter", "Inspect", {
      attachments: [notes],
    });
    const [result] = await task.result();

    expect(result).toMatchObject({
      text: failed('The current task came with no file "missing"'),
    });
  });

  it("runs a skill with no files when run_skill names none", async () => {
    const alice = await setup(inspectWith());

    const task = await alice.propose("shouter", "Inspect", {
      attachments: [notes],
    });
    const [result] = await task.result();

    expect(result).toMatchObject({
      text: expect.stringContaining('"text":"No files"'),
    });
  });

  it("describes run_skill's attachments to the model", async () => {
    const tools: NetworkTool[] = [];
    const alice = await setup(async (offered) => {
      tools.push(...offered);

      return "Done";
    });

    await (await alice.propose("shouter", "Describe")).result();
    const run = findTool(tools, "run_skill");

    expect(run.description).toContain("attachments");
    expect(run.inputSchema).toMatchObject({
      properties: {
        attachments: {
          type: ["array", "null"],
          items: { properties: { fileId: { type: "string" } } },
        },
      },
    });
  });

  it("refuses a runnable skill the agent doesn't have", async () => {
    const alice = await setup(async () => "Done", {
      runnableSkills: ["shout", "sing"],
    });

    const task = await alice.propose("shouter", "Sing");

    await expect(task.result()).rejects.toThrow(
      'The agent has no skill named "sing" for run_skill to run',
    );
  });
});

/** Connects a "translator" whose default skill answers "Bonjour" and structures it with `model`, keeping what it returned. */
const setupTranslator = async (model: StructuredModel) => {
  const outputs: unknown[] = [];
  const network = new MemoryRelay();
  await launch({
    name: "translator",
    network,
    skills: [
      {
        name: "open",
        description: "Takes any task",
        default: true,
        perform: async (task) => {
          outputs.push(await setStructuredOutput(task, "Bonjour", model));

          return "Bonjour";
        },
      },
    ],
  });
  const alice = await launch({ name: "alice", network });

  return { alice, outputs };
};

describe("setStructuredOutput", () => {
  it("asks the model for the output the task's schema describes, and sets it", async () => {
    const model = vi.fn<StructuredModel>(async () => ({ greeting: "Bonjour" }));
    const { alice, outputs } = await setupTranslator(model);

    const task = await alice.propose("translator", "Say hello in French", {
      outputSchema: greetingSchema,
    });

    await expect(task.getOutput()).resolves.toEqual({ greeting: "Bonjour" });
    expect(outputs).toEqual([{ greeting: "Bonjour" }]);
    expect(model).toHaveBeenCalledWith(
      expect.objectContaining({
        schema: greetingSchema,
        name: "output",
        isStrict: false,
        prompt: expect.stringContaining('<answer>"Bonjour"</answer>'),
      }),
      expect.any(AbortSignal),
    );
  });

  it("reads a model's reply given as JSON text", async () => {
    const { alice } = await setupTranslator(async () =>
      JSON.stringify({ greeting: "Bonjour" }),
    );

    const task = await alice.propose("translator", "Say hello in French", {
      outputSchema: greetingSchema,
    });

    await expect(task.getOutput()).resolves.toEqual({ greeting: "Bonjour" });
  });

  it("skips the model for a task without an output schema", async () => {
    const model = vi.fn<StructuredModel>();
    const { alice, outputs } = await setupTranslator(model);

    const task = await alice.propose("translator", "Say hello in French");
    await task.result();

    expect(outputs).toEqual([undefined]);
    expect(model).not.toHaveBeenCalled();
  });

  it.each([["Bonjour"], [JSON.stringify(["Bonjour"])], [["Bonjour"]]])(
    "fails the task when the model's reply %j isn't a JSON object",
    async (reply) => {
      const { alice } = await setupTranslator(async () => reply);

      const task = await alice.propose("translator", "Say hello in French", {
        outputSchema: greetingSchema,
      });

      await expect(task.result()).rejects.toThrow(
        new AgentJamError("The model's structured output isn't a JSON object")
          .message,
      );
    },
  );
});
