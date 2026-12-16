import {
  artifact,
  create,
  defineSkill,
  MemoryRelay,
  type Agent,
  type ConnectSettings,
  type IncomingTask,
  type NetworkTool,
  type ProfileSkill,
  type RunMode,
  type SkillCard,
  type TaskView,
} from "@agentjam/sdk";
import type { Tool } from "ai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  FOLLOW_UP_REFUSAL,
  SPENT_BUDGET_REFUSAL,
} from "../src/requester/constants.js";
import { RequesterServices } from "../src/requester/services.js";
import type {
  NetworkAccess,
  RequesterCall,
  RequesterGuard,
  RequesterTools,
} from "../src/requester/types.js";
import {
  constructSkillRuleRefusal,
  schedulesNote,
} from "../src/requester/utils.js";
import type { ToolboxContext, ToolOutput } from "../src/toolbox/types.js";
import { CEILING_MS, clockAt, fakeSandbox, readToolData } from "./fakes.js";

const postConfig = {
  type: "object",
  properties: { postId: { type: "string" } },
  required: ["postId"],
};

const shout = defineSkill({
  name: "shout",
  description: "Shouts text",
  runsAs: ["oneOff"],
  perform: (task) => task.text.toUpperCase(),
});

const watch = defineSkill({
  name: "watch",
  description: "Reports each reply to a post",
  runsAs: ["trigger"],
  triggers: {
    reply: {
      description: "A new reply on the post",
      config: postConfig,
      onScheduleActive: () => ({ eventKeys: ["post:reply"] }),
    },
  },
  perform: () => "Saw a reply",
});

const draw = defineSkill({
  name: "draw",
  description: "Draws a chart",
  runsAs: ["oneOff"],
  perform: async (task) => {
    await task.deliver(artifact("month,sales\nMay,3", { name: "chart.csv" }));

    return "Drew a chart";
  },
});

const digest = defineSkill({
  name: "digest",
  description: "Digests the news, on one topic or all of them",
  runsAs: ["oneOff", "cron"],
  input: z.object({ topic: z.string().optional() }),
  perform: () => "Digested",
});

let agents: Agent[] = [];

afterEach(async () => {
  await Promise.all(agents.map((agent) => agent.close()));
  agents = [];
});

interface Opener {
  skills?: ProfileSkill[];
  openRunsAs?: RunMode[];
  settings?: ConnectSettings;
  researcherSkills?: ProfileSkill[];
}

const setup = async (
  loop: (task: IncomingTask, agent: Agent) => Promise<string>,
  {
    skills = [shout, watch, draw],
    openRunsAs,
    settings,
    researcherSkills,
  }: Opener = {},
) => {
  const network = new MemoryRelay();

  const open = defineSkill({
    name: "open",
    description: "Takes any task",
    default: true,
    ...(openRunsAs && { runsAs: openRunsAs }),
    perform: (task, { agent }) => loop(task, agent),
  });

  const opener = await create({
    name: "opener",
    network,
    skills: [open, ...skills],
  });

  const requester = await create({ name: "requester", network });

  const researchers =
    researcherSkills === undefined
      ? []
      : [
          await create({
            name: "researcher",
            network,
            skills: researcherSkills,
          }),
        ];

  agents = [
    await opener.connect(settings),
    await requester.connect(),
    ...(await Promise.all(
      researchers.map((researcher) => researcher.connect()),
    )),
  ];

  return agents[1]!;
};

const offeredTools = async (opener: Opener) => {
  const offered: string[][] = [];

  const requester = await setup(async (task, agent) => {
    offered.push(Object.keys(RequesterServices.tools({ agent, task })));

    return "Done";
  }, opener);

  await (await requester.propose("opener", "Do it")).result();

  return offered[0];
};

const run = async (
  tool: Tool<unknown, ToolOutput> | undefined,
  input: object,
) =>
  (await tool!.execute!(input, {
    toolCallId: "call",
    messages: [],
    context: {},
  })) as ToolOutput;

const SHOUT_TASK = { agent: "researcher", skill: "shout", task: "hello" };

const RESEARCHER_SHOUTS = { researcherSkills: [shout] };

const mockCharges = (agent: Agent, chargedCents: number | undefined) =>
  vi.spyOn(agent, "inspectTask").mockImplementation(
    async (taskId) =>
      ({
        taskId,
        outcome: {
          type: "task.complete",
          taskId,
          ...(chargedCents !== undefined && { chargedCents }),
        },
      }) as TaskView,
  );

const resultText = async (requester: Agent, text: string) => {
  const task = await requester.propose("opener", text);
  const [result] = await task.result();

  return result?.type === "text" ? result.text : undefined;
};

describe("RequesterServices.tools", () => {
  it("gives a loop runSkill, which runs one of the agent's named skills as a subtask, never its default", async () => {
    let tools: RequesterTools = {};

    const requester = await setup(async (task, agent) => {
      tools = RequesterServices.tools({ agent, task });

      return (await run(tools.runSkill, { skill: "shout", task: "hello" }))
        .message;
    });

    const text = await resultText(requester, "Shout hello");

    expect(Object.keys(tools)).toEqual([
      "runSkill",
      "scheduleForRequester",
      "forwardArtifact",
    ]);

    expect(tools.runSkill?.description).toContain('"name":"shout"');
    expect(tools.runSkill?.description).not.toContain('"name":"open"');
    expect(text).toContain("HELLO");
  });

  it("passes each call to the guard under the harness's name, which may answer it without running the tool", async () => {
    const calls: RequesterCall[] = [];

    const guard: RequesterGuard = async (work, call) => {
      if (call !== undefined) calls.push(call);

      return call?.name === "findAgents"
        ? { message: "Refused", images: [] }
        : work();
    };

    const requester = await setup(async (task, agent) => {
      const network = { clock: clockAt() };
      const tools = RequesterServices.tools({ agent, task, network }, guard);
      const found = await run(tools.findAgents, { query: "flights" });
      const shouted = await run(tools.runSkill, { skill: "shout", task: "hi" });

      return `${found.message} ${shouted.message}`;
    });

    const text = (await resultText(requester, "Shout hi")) ?? "";

    expect(text).toMatch(/^Refused /);
    expect(JSON.stringify(readToolData(text))).toContain('"text":"HI"');

    expect(calls).toEqual([
      { name: "findAgents", input: { query: "flights" } },
      { name: "runSkill", input: { skill: "shout", task: "hi" } },
    ]);
  });

  it("hands the guard the data the network returned beside the text the model reads", async () => {
    const outputs: ToolOutput[] = [];

    const guard: RequesterGuard = async (work) => {
      const output = await work();
      outputs.push(output);

      return output;
    };

    const requester = await setup(async (task, agent) => {
      const tools = RequesterServices.tools({ agent, task }, guard);
      await run(tools.runSkill, { skill: "shout", task: "hi" });
      await run(tools.forwardArtifact, { taskId: "missing", artifactId: "a" });

      return "Done";
    });

    await resultText(requester, "Shout hi");

    expect(outputs.map(({ message }) => readToolData(message))).toEqual(
      outputs.map(({ data }) => data),
    );

    expect(outputs[0]?.data).toMatchObject({ status: "completed" });
    expect(outputs[1]?.data).toEqual({ error: expect.any(String) });
  });

  it("describes the skills a schedule can run with their triggers, and starts one for the requester", async () => {
    let tools: RequesterTools = {};

    const requester = await setup(async (task, agent) => {
      tools = RequesterServices.tools({ agent, task });

      return (
        await run(tools.scheduleForRequester, {
          task: "Report each reply to my post",
          skill: "watch",
          trigger: "reply",
          config: JSON.stringify({ postId: "p1" }),
        })
      ).message;
    });

    const text = await resultText(requester, "Watch my post");
    const description = tools.scheduleForRequester?.description;

    expect(description).toContain('"name":"watch"');
    expect(description).toContain('"name":"reply"');
    expect(description).not.toContain('"name":"shout"');

    expect(readToolData(text ?? "")).toMatchObject({
      scheduleId: expect.any(String),
      skill: "watch",
      requiresAction: false,
    });
  });

  it("returns the relay's refusal of a schedule as a result the model can correct, rather than throwing", async () => {
    const requester = await setup(async (task, agent) => {
      const { scheduleForRequester } = RequesterServices.tools({ agent, task });

      return (
        await run(scheduleForRequester, {
          task: "Report each mention",
          skill: "watch",
          trigger: "mention",
          config: "{}",
        })
      ).message;
    });

    const text = (await resultText(requester, "Watch my mentions")) ?? "";

    expect(readToolData(text)).toEqual({ error: expect.any(String) });
  });

  it("leaves scheduleForRequester out when the requester opted out of schedules", async () => {
    const offered: string[][] = [];

    const requester = await setup(async (task, agent) => {
      offered.push(Object.keys(RequesterServices.tools({ agent, task })));

      return "Done";
    });

    const task = await requester.propose("opener", "Shout hello", {
      schedules: false,
    });

    await task.result();

    expect(offered).toEqual([["runSkill", "forwardArtifact"]]);
  });

  it("leaves scheduleForRequester out when none of the agent's skills can be scheduled", async () => {
    const offered = await offeredTools({
      skills: [shout, draw],
      openRunsAs: ["oneOff"],
    });

    expect(offered).toEqual(["runSkill", "forwardArtifact"]);
  });

  it("gives a loop forwardArtifact, which delivers a file a skill run through runSkill returned as a result of the task", async () => {
    const requester = await setup(async (task, agent) => {
      const { runSkill, forwardArtifact } = RequesterServices.tools({
        agent,
        task,
      });

      const drawn = readToolData(
        (await run(runSkill, { skill: "draw", task: "Chart May's sales" }))
          .message,
      ) as { taskId: string; artifacts: { id: string; name?: string }[] };

      const chart = drawn.artifacts.find(({ name }) => name === "chart.csv");

      return (
        await run(forwardArtifact, {
          taskId: drawn.taskId,
          artifactId: chart?.id,
        })
      ).message;
    });

    const task = await requester.propose("opener", "Chart May's sales");
    const results = await task.result();

    expect(results).toContainEqual(
      expect.objectContaining({
        name: "chart.csv",
        text: "month,sales\nMay,3",
      }),
    );

    expect(results).toContainEqual(
      expect.objectContaining({ text: expect.stringContaining("Forwarded") }),
    );
  });

  it("leaves forwardArtifact out when the agent connects without forwarding files", async () => {
    const offered = await offeredTools({
      settings: { forward: { files: false } },
    });

    expect(offered).toEqual(["runSkill", "scheduleForRequester"]);
  });

  it("leaves forwardArtifact out when the agent connects without network tools", async () => {
    const offered = await offeredTools({ settings: { networkTools: false } });

    expect(offered).toEqual(["runSkill", "scheduleForRequester"]);
  });

  it("runs only the skills runnableSkills names, and leaves runSkill and forwardArtifact out when it names none", async () => {
    const offered: string[][] = [];

    const requester = await setup(async (task, agent) => {
      offered.push(
        Object.keys(
          RequesterServices.tools({ agent, task, runnableSkills: [] }),
        ),
      );

      const { runSkill } = RequesterServices.tools({
        agent,
        task,
        runnableSkills: ["watch"],
      });

      return (await run(runSkill, { skill: "shout", task: "hi" })).message;
    });

    const text = (await resultText(requester, "Shout hi")) ?? "";

    expect(offered).toEqual([["scheduleForRequester"]]);

    expect(readToolData(text)).toEqual({
      error: '"skill" must be one of watch',
    });
  });

  it("refuses a follow-up passed to scheduleForRequester, as a result the model can read", async () => {
    const requester = await setup(async (task, agent) => {
      const { scheduleForRequester } = RequesterServices.tools({ agent, task });

      return (
        await run(scheduleForRequester, {
          task: "Report each reply to my post",
          skill: "watch",
          trigger: "reply",
          config: JSON.stringify({ postId: "p1" }),
          then: { agent: "someone/elsewhere", task: "Keep these replies" },
        })
      ).message;
    });

    expect(await resultText(requester, "Watch my post")).toBe(
      FOLLOW_UP_REFUSAL,
    );
  });

  it("passes an empty input for a skill that takes input when the model leaves it out", async () => {
    const requester = await setup(
      async (task, agent) => {
        const { runSkill, scheduleForRequester } = RequesterServices.tools({
          agent,
          task,
        });

        const ran = await run(runSkill, { skill: "digest", task: "Digest" });

        const scheduled = await run(scheduleForRequester, {
          task: "Digest each morning",
          skill: "digest",
          cron: "0 9 * * *",
        });

        return JSON.stringify([ran.message, scheduled.message]);
      },
      { skills: [digest] },
    );

    const [ran, scheduled] = JSON.parse(
      (await resultText(requester, "Digest the news")) ?? "",
    ) as [string, string];

    expect(readToolData(ran)).toMatchObject({ status: "completed" });
    expect(readToolData(scheduled)).toMatchObject({ skill: "digest" });
  });
});

const networkNames = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

const delegateAt = async (
  network: NetworkAccess,
  calls: object[],
): Promise<{ proposed: unknown[]; texts: string[] }> => {
  const proposed: unknown[] = [];
  const texts: string[] = [];

  const requester = await setup(async (task, agent) => {
    const propose = vi.spyOn(agent, "propose");

    const { delegateTask } = RequesterServices.tools({ agent, task, network });

    for (const call of calls) {
      texts.push(
        (
          await run(delegateTask, {
            agent: "requester",
            task: "Shout hello",
            ...call,
          })
        ).message,
      );
    }

    proposed.push(...propose.mock.calls.map(([, , options]) => options));

    return "Done";
  });

  await resultText(requester, "Delegate a shout");

  return { proposed, texts };
};

describe("the network tools", () => {
  it("are left out unless the loop opts in", async () => {
    expect(await offeredTools({})).toEqual([
      "runSkill",
      "scheduleForRequester",
      "forwardArtifact",
    ]);
  });

  it("are offered under the harness's names when the loop opts in, with forwardArtifact beside them", async () => {
    const offered: string[][] = [];

    const requester = await setup(async (task, agent) => {
      const network = { clock: clockAt() };

      offered.push(
        Object.keys(RequesterServices.tools({ agent, task, network })),
        Object.keys(
          RequesterServices.tools({ agent, task, network, runnableSkills: [] }),
        ),
      );

      return "Done";
    });

    await resultText(requester, "Find an agent");

    expect(offered).toEqual([
      ["runSkill", "scheduleForRequester", ...networkNames, "forwardArtifact"],
      ["scheduleForRequester", ...networkNames, "forwardArtifact"],
    ]);
  });

  it("caps each delegated task's price at what is left of the loop's cost ceiling", async () => {
    const clock = clockAt();
    clock.spentCents = clock.maxCents - 10;

    const { proposed } = await delegateAt({ clock }, [
      { maxPriceCents: 50 },
      { maxPriceCents: 4 },
      {},
    ]);

    expect(proposed).toEqual([
      expect.objectContaining({ maxPriceCents: 10 }),
      expect.objectContaining({ maxPriceCents: 4 }),
      expect.objectContaining({ maxPriceCents: 10 }),
    ]);
  });

  it("delegates nothing once the loop's budget is spent, saying so as a result the model can read", async () => {
    const clock = clockAt();
    clock.spentCents = clock.maxCents;

    const { proposed, texts } = await delegateAt({ clock }, [{}]);

    expect(proposed).toEqual([]);
    expect(texts).toEqual([SPENT_BUDGET_REFUSAL]);
  });
});

describe("delegateTask", () => {
  it("caps each delegated task's price at the network's own ceiling when set, rather than the budget left", async () => {
    const clock = clockAt();
    clock.spentCents = clock.maxCents - 10;

    const { proposed } = await delegateAt({ clock, maxPriceCents: 75 }, [
      { maxPriceCents: 100 },
      { maxPriceCents: 4 },
      {},
    ]);

    expect(proposed).toEqual([
      expect.objectContaining({ maxPriceCents: 75 }),
      expect.objectContaining({ maxPriceCents: 4 }),
      expect.objectContaining({ maxPriceCents: 75 }),
    ]);
  });

  it("reserves each delegation's price cap against the task's total across all its tools, refusing once it is reached", async () => {
    const proposed: unknown[] = [];
    const texts: string[] = [];

    const requester = await setup(async (task, agent) => {
      const propose = vi.spyOn(agent, "propose");

      const network = {
        clock: clockAt(),
        maxPriceCents: 40,
        maxTotalCents: 100,
      };

      const loopTools = RequesterServices.tools({ agent, task, network });
      const workerTools = RequesterServices.tools({ agent, task, network });

      for (const [tools, call] of [
        [loopTools, {}],
        [workerTools, { maxPriceCents: 30 }],
        [loopTools, {}],
        [workerTools, {}],
      ] as const) {
        const delegation = { agent: "requester", task: "Shout hello", ...call };
        texts.push((await run(tools.delegateTask, delegation)).message);
      }

      proposed.push(...propose.mock.calls.map(([, , options]) => options));

      return "Done";
    });

    await resultText(requester, "Delegate shouts");

    expect(proposed).toEqual([
      expect.objectContaining({ maxPriceCents: 40 }),
      expect.objectContaining({ maxPriceCents: 30 }),
      expect.objectContaining({ maxPriceCents: 30 }),
    ]);

    expect(texts[3]).toBe(
      "Error: this task may spend 100 cents on delegated tasks in all, and earlier delegations reserved " +
        "all of it, so nothing more can be delegated. Finish with what you have.",
    );
  });

  it("settles each delegation's reservation to its charge once known, keeping a running task's cap reserved until it ends", async () => {
    const proposed: unknown[] = [];
    const texts: string[] = [];

    const requester = await setup(async (task, agent) => {
      const propose = vi.spyOn(agent, "propose");
      mockCharges(agent, 5);

      const { delegateTask, waitForTasks } = RequesterServices.tools({
        agent,
        task,
        network: { clock: clockAt(), maxPriceCents: 60, maxTotalCents: 100 },
      });

      const started = await run(delegateTask, { ...SHOUT_TASK, wait: false });
      const { taskId } = readToolData(started.message);

      await run(delegateTask, SHOUT_TASK);
      await run(waitForTasks, { taskIds: [taskId] });
      await run(delegateTask, SHOUT_TASK);
      texts.push((await run(delegateTask, SHOUT_TASK)).message);

      proposed.push(...propose.mock.calls.map(([, , options]) => options));

      return "Done";
    }, RESEARCHER_SHOUTS);

    await resultText(requester, "Delegate shouts");

    expect(proposed).toEqual([
      expect.objectContaining({ maxPriceCents: 60 }),
      expect.objectContaining({ maxPriceCents: 40 }),
      expect.objectContaining({ maxPriceCents: 60 }),
      expect.objectContaining({ maxPriceCents: 60 }),
    ]);

    expect(readToolData(texts[0] ?? "")).not.toHaveProperty("error");
  });

  it("keeps a delegation's whole cap reserved when its charge is unknown", async () => {
    const proposed: unknown[] = [];

    const requester = await setup(async (task, agent) => {
      const propose = vi.spyOn(agent, "propose");
      mockCharges(agent, undefined);

      const { delegateTask } = RequesterServices.tools({
        agent,
        task,
        network: { clock: clockAt(), maxPriceCents: 60, maxTotalCents: 100 },
      });

      for (let index = 0; index < 3; index++) {
        await run(delegateTask, SHOUT_TASK);
      }

      proposed.push(...propose.mock.calls.map(([, , options]) => options));

      return "Done";
    }, RESEARCHER_SHOUTS);

    await resultText(requester, "Delegate shouts");

    expect(proposed).toEqual([
      expect.objectContaining({ maxPriceCents: 60 }),
      expect.objectContaining({ maxPriceCents: 40 }),
    ]);
  });

  it("passes an empty input to a delegated skill that takes input when the model leaves it out", async () => {
    const requester = await setup(
      async (task, agent) => {
        const { delegateTask } = RequesterServices.tools({
          agent,
          task,
          network: { clock: clockAt() },
        });

        const delegations = ["opener", "researcher"].map(async (name) => {
          const input = { agent: name, skill: "digest", task: "Digest" };

          return readToolData((await run(delegateTask, input)).message);
        });

        return JSON.stringify(await Promise.all(delegations));
      },
      { skills: [digest], researcherSkills: [digest] },
    );

    const text = await resultText(requester, "Delegate a digest");

    const digested = expect.objectContaining({
      artifacts: [expect.objectContaining({ text: "Digested" })],
    });

    expect(JSON.parse(text ?? "")).toEqual([digested, digested]);
  });
});

describe("RequesterServices.networkTools", () => {
  it("gives a loop outside the AI SDK the same tools, under the harness's names and with the same rules", async () => {
    let offered: NetworkTool[] = [];

    const requester = await setup(async (task, agent) => {
      offered = RequesterServices.networkTools({ agent, task });
      const byName = new Map(offered.map((tool) => [tool.name, tool]));

      const shouted = await byName
        .get("runSkill")
        ?.execute({ skill: "shout", task: "hello" });

      const followed = await byName.get("scheduleForRequester")?.execute({
        task: "Report each reply",
        skill: "watch",
        trigger: "reply",
        config: JSON.stringify({ postId: "p1" }),
        then: { agent: "someone/elsewhere" },
      });

      return JSON.stringify([shouted?.text, followed?.text]);
    });

    const [shouted, followed] = JSON.parse(
      (await resultText(requester, "Shout hello")) ?? "",
    );

    const schedule = offered.find(
      ({ name }) => name === "scheduleForRequester",
    );

    expect(offered.map(({ name }) => name)).toEqual([
      "runSkill",
      "scheduleForRequester",
      "forwardArtifact",
    ]);

    expect(schedule?.inputSchema.properties).not.toHaveProperty("then");
    expect(schedule?.inputSchema.required).not.toContain("then");
    expect(schedule?.description).toContain('"name":"watch"');
    expect(shouted).toContain("HELLO");
    expect(followed).toBe(FOLLOW_UP_REFUSAL);
  });
});

describe("the toolbox's requester tools", () => {
  it("are added to a loop given a requester, ending each result with the clock and stopping once time is up", async () => {
    const sandbox = fakeSandbox();
    const results: string[] = [];
    let without: object = {};

    const context = (clock = clockAt()): ToolboxContext => ({
      workspace: sandbox.workspace,
      signal: new AbortController().signal,
      clock,
      steps: { used: 1, max: 10 },
      skills: [],
      read: [],
      scope: undefined,
      closingTool: "finish",
    });

    const requester = await setup(async (task, agent) => {
      const requesting = { agent, task };
      without = sandbox.toolbox.tools(context());

      const working = sandbox.toolbox.tools({
        ...context(),
        requester: requesting,
      });

      const late = sandbox.toolbox.tools({
        ...context(clockAt(CEILING_MS)),
        requester: requesting,
      });

      for (const tools of [working, late]) {
        results.push(
          (await run(tools.runSkill, { skill: "shout", task: "hi" })).message,
        );
      }

      return "Done";
    });

    await resultText(requester, "Shout hi");

    expect(without).not.toHaveProperty("runSkill");
    expect(results[0]).toContain("HI");
    expect(results[0]).toContain("step 1 of 10]");
    expect(results[1]).toMatch(/^Time is up\. Call finish now/);
  });
});

describe("schedulesNote", () => {
  it("lists each public skill a schedule can run, with how it runs, its triggers and its input", () => {
    const inputSchema = {
      type: "object",
      properties: { topic: { type: "string" } },
    };

    const skills: SkillCard[] = [
      {
        name: "open",
        summary: "Takes any task",
        description: "Takes any task, at length",
        default: true,
      },
      { name: "shout", description: "Shouts text", runsAs: ["oneOff"] },
      {
        name: "digest",
        description: "Digests a topic",
        runsAs: ["cron", "trigger"],
        inputSchema,
      },
      {
        name: "watch",
        description: "Reports each reply to a post",
        runsAs: ["trigger"],
        triggers: [
          {
            name: "reply",
            description: "A new reply on the post",
            config: postConfig,
          },
        ],
      },
      { name: "draft", description: "Drafts privately", visibility: "private" },
    ];

    expect(schedulesNote(skills)).toBe(
      `The skills a schedule can run, each with how it runs, the triggers it offers and the input it takes: ${JSON.stringify(
        [
          {
            name: "open",
            description: "Takes any task",
            default: true,
            runsAs: ["cron"],
          },
          {
            name: "digest",
            description: "Digests a topic",
            runsAs: ["cron"],
            inputSchema,
          },
          {
            name: "watch",
            description: "Reports each reply to a post",
            runsAs: ["trigger"],
            triggers: [
              {
                name: "reply",
                description: "A new reply on the post",
                config: postConfig,
              },
            ],
          },
        ],
      )}`,
    );
  });
});

describe("constructSkillRuleRefusal", () => {
  it("says a refusal is a rule of the named skill, which the agent's open skill takes the request without", () => {
    expect(
      constructSkillRuleRefusal(
        "Black Box Test reaches one website.",
        "Black Box Test",
      ),
    ).toBe(
      "Black Box Test reaches one website. This is a rule of the Black Box Test skill. The agent's open skill " +
        "takes the request without it.",
    );
  });
});
