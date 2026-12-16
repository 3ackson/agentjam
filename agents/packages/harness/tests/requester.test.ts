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
} from "@agentjam/sdk";
import type { Tool } from "ai";
import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { FOLLOW_UP_REFUSAL } from "../src/requester/constants.js";
import { RequesterServices } from "../src/requester/services.js";
import type { RequesterTools } from "../src/requester/types.js";
import { schedulesNote } from "../src/requester/utils.js";
import type { ToolboxContext, ToolOutput } from "../src/toolbox/types.js";
import { CEILING_MS, clockAt, fakeSandbox } from "./fakes.js";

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
}

const setup = async (
  loop: (task: IncomingTask, agent: Agent) => Promise<string>,
  { skills = [shout, watch, draw], openRunsAs, settings }: Opener = {},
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
  agents = [await opener.connect(settings), await requester.connect()];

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

    expect(JSON.parse(text ?? "")).toMatchObject({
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

    expect(await resultText(requester, "Watch my mentions")).toMatch(
      /^Error: /,
    );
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

      const drawn = JSON.parse(
        (await run(runSkill, { skill: "draw", task: "Chart May's sales" }))
          .message,
      );

      const chart = drawn.artifacts.find(
        ({ name }: { name?: string }) => name === "chart.csv",
      );

      return (
        await run(forwardArtifact, {
          taskId: drawn.taskId,
          artifactId: chart.id,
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
      expect.objectContaining({ text: expect.stringMatching(/^Forwarded/) }),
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

    const text = await resultText(requester, "Shout hi");

    expect(offered).toEqual([["scheduleForRequester"]]);
    expect(text).toBe('Error: "skill" must be one of watch');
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
    );

    expect(JSON.parse(ran)).toMatchObject({ status: "completed" });
    expect(JSON.parse(scheduled)).toMatchObject({ skill: "digest" });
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
