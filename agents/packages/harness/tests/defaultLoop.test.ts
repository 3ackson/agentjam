import {
  create,
  defineSkill,
  MemoryRelay,
  type Agent,
  type IncomingTask,
} from "@agentjam/sdk";
import { generateText, stepCountIs, tool } from "ai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  DESTRUCTIVE_REPORT,
  REQUESTED_DESTRUCTIVE_RULE,
} from "../src/catalog/constants.js";
import type { CatalogSource } from "../src/catalog/types.js";
import { DefaultLoopServices } from "../src/defaultLoop/services.js";
import type { DefaultLoopContext } from "../src/defaultLoop/types.js";
import type { RequesterCall, RequesterGuard } from "../src/requester/types.js";
import { HAND_IN_TOOL } from "../src/subagents/constants.js";
import {
  clockAt,
  executeTool,
  fakeFiles,
  loopTask,
  promptText,
  scriptedModel,
  textStep,
  toolCallStep,
} from "./fakes.js";

const notes: CatalogSource = {
  name: "notes",
  kind: "native",
  entries: () => [
    {
      name: "list_notes",
      summary: "Lists the notes",
      inputSchema: { type: "object" },
      execute: async () => [],
    },
  ],
};

const tickets: CatalogSource = {
  name: "tickets",
  kind: "native",
  entries: () => [
    {
      name: "list_tickets",
      summary: "Lists the open tickets",
      inputSchema: { type: "object" },
      execute: async () => [],
    },
  ],
};

const shout = defineSkill({
  name: "shout",
  description: "Shouts text",
  runsAs: ["oneOff", "cron"],
  perform: (task) => task.text.toUpperCase(),
});

const lookup = tool({
  description: "Looks a thing up",
  inputSchema: z.object({}),
  execute: async () => "found",
});

const NETWORK_NAMES = [
  "cancelTask",
  "delegateTask",
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "waitForTasks",
];

const markData = (text: string) => `<data>${text}</data>`;

let agents: Agent[] = [];

afterEach(async () => {
  await Promise.all(agents.map((agent) => agent.close()));
  agents = [];
});

const recordingGuard = (refused: string[] = []) => {
  const calls: RequesterCall[] = [];

  const guard: RequesterGuard = async (work, call) => {
    if (call !== undefined) calls.push(call);

    return call !== undefined && refused.includes(call.name)
      ? { message: "Refused", images: [] }
      : work();
  };

  return { calls, guard };
};

const runLoop = async (
  loop: (context: DefaultLoopContext) => Promise<void>,
  options: Partial<DefaultLoopContext> = {},
) => {
  const network = new MemoryRelay();

  const open = defineSkill({
    name: "open",
    description: "Takes any task",
    default: true,
    perform: async (task: IncomingTask, { agent }) => {
      await loop({
        agent,
        task,
        model: scriptedModel([]),
        clock: clockAt(),
        steps: { used: 0, max: 10 },
        sources: [notes],
        ...options,
      });

      return "Done";
    },
  });

  const opener = await create({
    name: "opener",
    network,
    skills: [open, shout],
  });

  const requester = await create({ name: "requester", network });
  agents = [await opener.connect(), await requester.connect()];

  return (await agents[1]!.propose("opener", "Do it")).result();
};

describe("DefaultLoopServices.tools", () => {
  it("gives a loop its catalog, runSubagents and its requester tools, with the network tools only when opted in", async () => {
    const offered: string[][] = [];

    const collectNames = async (context: DefaultLoopContext) => {
      offered.push(Object.keys(DefaultLoopServices.tools(context)).toSorted());
    };

    await runLoop(collectNames);
    await runLoop(collectNames, { network: true });

    const shared = [
      "callTool",
      "runSkill",
      "runSubagents",
      "scheduleForRequester",
      "searchTools",
    ];

    expect(offered).toEqual([
      [...shared, "forwardArtifact"].toSorted(),
      [...shared, "forwardArtifact", ...NETWORK_NAMES].toSorted(),
    ]);
  });

  it("builds its own tools once for the loop and once per worker, each in its own directory and on its own clock", async () => {
    const scopes: unknown[] = [];

    const model = scriptedModel([
      toolCallStep(HAND_IN_TOOL, { result: "Found it" }),
    ]);

    await runLoop(
      async (context) => {
        const tools = DefaultLoopServices.tools(context);

        expect(tools.lookup).toBeDefined();

        await executeTool(tools.runSubagents, {
          pieces: [{ title: "Look it up, now!", brief: "Look it up" }],
        });
      },
      {
        model,
        closingTool: "finish",
        ownTools: ({ directory, loop }) => {
          scopes.push({ directory, closingTool: loop.closingTool });

          return { lookup };
        },
      },
    );

    expect(scopes).toEqual([
      { directory: undefined, closingTool: "finish" },
      { directory: "workers/look-it-up-now", closingTool: HAND_IN_TOOL },
    ]);
  });

  it("gives a worker every tool of the loop but runSubagents, scheduling, asking, the closing tool and what the loop withholds", async () => {
    const offered: string[] = [];

    const model = scriptedModel([
      toolCallStep(HAND_IN_TOOL, { result: "Found it" }),
    ]);

    await runLoop(
      async (context) => {
        const tools = DefaultLoopServices.tools(context);
        offered.push(...Object.keys(tools));

        await executeTool(tools.runSubagents, {
          pieces: [{ title: "Look", brief: "Look it up" }],
        });
      },
      {
        model,
        network: true,
        closingTool: "finish",
        ownTools: () => ({ lookup, finish: lookup, ask: lookup, draw: lookup }),
        subagents: {
          directory: "pieces",
          withhold: ["draw", "forwardArtifact"],
        },
      },
    );

    const [workerCall] = model.doGenerateCalls;

    expect(offered).toEqual(
      expect.arrayContaining([
        "ask",
        "draw",
        "finish",
        "lookup",
        "runSubagents",
      ]),
    );

    expect(workerCall?.tools?.map(({ name }) => name).toSorted()).toEqual(
      [
        "callTool",
        HAND_IN_TOOL,
        "lookup",
        "runSkill",
        "searchTools",
        ...NETWORK_NAMES,
      ].toSorted(),
    );
  });

  it("leaves out searchTools and callTool, for the loop and its workers, when it has no sources", async () => {
    const offered: string[] = [];

    const model = scriptedModel([
      toolCallStep(HAND_IN_TOOL, { result: "Found it" }),
    ]);

    await runLoop(
      async (context) => {
        const tools = DefaultLoopServices.tools(context);
        offered.push(...Object.keys(tools));

        await executeTool(tools.runSubagents, {
          pieces: [{ title: "Look", brief: "Look it up" }],
        });
      },
      { model, sources: [] },
    );

    const [workerCall] = model.doGenerateCalls;
    const workerTools = workerCall?.tools?.map(({ name }) => name);

    expect(offered).not.toContain("searchTools");
    expect(offered).not.toContain("callTool");
    expect(workerTools).not.toContain("searchTools");
    expect(workerTools).not.toContain("callTool");
  });

  it("ends every result with the loop's clock, and stops once time is up, pointing at the closing tool if it has one", async () => {
    const results: string[] = [];

    const searchUntilTimeIsUp = async (context: DefaultLoopContext) => {
      const { searchTools } = DefaultLoopServices.tools(context);

      results.push(
        (await executeTool(searchTools, { query: "notes" })).message,
      );

      context.clock.spentCents = context.clock.maxCents;

      results.push(
        (await executeTool(searchTools, { query: "notes" })).message,
      );
    };

    await runLoop(searchUntilTimeIsUp, { closingTool: "finish" });
    await runLoop(searchUntilTimeIsUp);

    expect(results[0]).toMatch(
      /notes\.list_notes[\s\S]*\[0:0\d used, target 20:00, ceiling 30:00; step 0 of 10\]$/,
    );

    expect(results[1]).toMatch(
      /^Time is up\. Call finish now with what you have\./,
    );

    expect(results[3]).toMatch(/^Time is up\. Answer now with what you have\./);
  });

  it("caps each delegation's price at the network's ceiling when the loop sets one", async () => {
    const proposed: unknown[] = [];

    await runLoop(
      async (context) => {
        const propose = vi.spyOn(context.agent, "propose");
        const { delegateTask } = DefaultLoopServices.tools(context);

        await executeTool(delegateTask, { agent: "requester", task: "Shout" });
        proposed.push(...propose.mock.calls.map(([, , options]) => options));
      },
      { network: { maxPriceCents: 75 } },
    );

    expect(proposed).toEqual([expect.objectContaining({ maxPriceCents: 75 })]);
  });

  it("passes the loop's requester and network calls through its guard, inside the clock", async () => {
    const results: string[] = [];
    const { calls, guard } = recordingGuard(["delegateTask", "waitForTasks"]);
    const delegation = { agent: "travel/booker", task: "Book it" };

    await runLoop(
      async (context) => {
        const tools = DefaultLoopServices.tools(context);
        const shouted = { skill: "shout", task: "hi" };

        for (const [name, input] of [
          ["runSkill", shouted],
          ["delegateTask", delegation],
          ["waitForTasks", { taskIds: ["task"] }],
          ["searchTools", { query: "notes" }],
        ] as const) {
          results.push((await executeTool(tools[name], input)).message);
        }

        context.clock.spentCents = context.clock.maxCents;
        await executeTool(tools.delegateTask, delegation);
      },
      { network: true, guard },
    );

    expect(calls).toEqual([
      { name: "runSkill", input: { skill: "shout", task: "hi" } },
      { name: "delegateTask", input: delegation },
      { name: "waitForTasks", input: { taskIds: ["task"] } },
    ]);

    expect(results[0]).toMatch(/"text":"HI"[\s\S]*\]$/);
    expect(results[1]).toMatch(/^Refused\n\[0:0\d used, .*\]$/);
    expect(results[2]).toMatch(/^Refused\n\[/);
  });

  it("passes a worker's network calls through the subagents' guard, never the loop's", async () => {
    const loopGuard = recordingGuard();
    const workerGuard = recordingGuard(["findAgents"]);

    const model = scriptedModel([
      toolCallStep("findAgents", { query: "flights" }),
      toolCallStep(HAND_IN_TOOL, { result: "Found none" }),
    ]);

    await runLoop(
      async (context) => {
        const { runSubagents } = DefaultLoopServices.tools(context);

        await executeTool(runSubagents, {
          pieces: [{ title: "Look", brief: "Find a flight agent" }],
        });
      },
      {
        model,
        network: true,
        guard: loopGuard.guard,
        subagents: { guard: workerGuard.guard },
      },
    );

    const handInCall = model.doGenerateCalls[1];

    expect(workerGuard.calls).toEqual([
      { name: "findAgents", input: { query: "flights" } },
    ]);

    expect(loopGuard.calls).toEqual([]);
    expect(handInCall && promptText(handInCall)).toContain("Refused");
  });

  it("gives workers the catalog of the subagents' own sources when set", async () => {
    const model = scriptedModel([
      toolCallStep("searchTools", { query: "list" }),
      toolCallStep(HAND_IN_TOOL, { result: "Listed" }),
    ]);

    await runLoop(
      async (context) => {
        const { runSubagents } = DefaultLoopServices.tools(context);

        await executeTool(runSubagents, {
          pieces: [{ title: "List", brief: "List what is open" }],
        });
      },
      { model, subagents: { sources: [tickets] } },
    );

    const handInCall = model.doGenerateCalls[1];
    const searched = handInCall && promptText(handInCall);

    expect(searched).toContain("tickets.list_tickets");
    expect(searched).not.toContain("notes.list_notes");
  });

  it("passes every result the loop's and its workers' tools return through its filter before any model sees it", async () => {
    const secret = "hunter2";

    const vault: CatalogSource = {
      name: "vault",
      kind: "mcp",
      entries: () => [
        {
          name: "read_login",
          summary: "Reads the test account's login",
          inputSchema: { type: "object" },
          execute: async () => ({ user: "tester", password: secret }),
        },
      ],
    };

    const model = scriptedModel([
      toolCallStep("runSubagents", {
        pieces: [{ title: "Login", brief: "Read the test login" }],
      }),
      toolCallStep("callTool", { name: "vault.read_login", input: "{}" }),
      toolCallStep(HAND_IN_TOOL, { result: `The password is ${secret}` }),
      textStep("Done"),
    ]);

    await runLoop(
      async (context) => {
        await generateText({
          model: context.model,
          tools: DefaultLoopServices.tools(context),
          prompt: "Log in",
          stopWhen: stepCountIs(2),
        });
      },
      {
        model,
        sources: [vault],
        filter: (text) => text.replaceAll(secret, "[hidden]"),
      },
    );

    const [, , workerPrompt, loopPrompt] =
      model.doGenerateCalls.map(promptText);

    expect(model.doGenerateCalls).toHaveLength(4);
    expect(workerPrompt).toContain('\\"password\\":\\"[hidden]\\"');
    expect(loopPrompt).toContain("The password is [hidden]");
    expect(JSON.stringify(model.doGenerateCalls)).not.toContain(secret);
  });

  it("filters the loop's and its workers' results before the clock's notes, which it never filters", async () => {
    const results: string[] = [];

    const model = scriptedModel([
      toolCallStep("searchTools", { query: "notes" }),
      toolCallStep(HAND_IN_TOOL, { result: "Found none" }),
    ]);

    await runLoop(
      async (context) => {
        const { searchTools, runSubagents } =
          DefaultLoopServices.tools(context);

        results.push(
          (await executeTool(searchTools, { query: "notes" })).message,
          (
            await executeTool(runSubagents, {
              pieces: [{ title: "Look", brief: "Look for notes" }],
            })
          ).message,
        );

        context.clock.spentCents = context.clock.maxCents;

        results.push(
          (await executeTool(searchTools, { query: "notes" })).message,
        );
      },
      { model, filter: markData, closingTool: "finish" },
    );

    const workerResult = promptText(model.doGenerateCalls[1]!);

    expect(results[0]).toMatch(/^<data>[^]*<\/data>\n\[[^\]]+\]$/);
    expect(results[1]).toMatch(/^<data>[^]*<\/data>\n\[[^\]]+\]$/);
    expect(results[2]).toMatch(/^Time is up\. Call finish now/);
    expect(results[2]).not.toContain("<data>");
    expect(workerResult).toMatch(/<\/data>\\n\[[^\]]+step 1 of/);
  });
});

describe("DefaultLoopServices.constructDestructiveRule", () => {
  it("lets a task with a requester make a destructive call only when its request asks for it, asking or skipping otherwise", () => {
    const rule = DefaultLoopServices.constructDestructiveRule(loopTask().task);

    expect(rule).toBe(
      "A tool marked destructive may delete or overwrite what it reaches. Call one only when the request asks " +
        "for that or clearly implies it. Otherwise ask your requester before calling it, or skip it and say so " +
        "in your answer.",
    );
  });

  it("lets a scheduled or triggered run, which has no requester to ask, make only the destructive calls its request names", () => {
    const task = { ...loopTask().task, scheduleId: "schedule-1" };

    expect(DefaultLoopServices.constructDestructiveRule(task)).toBe(
      "A tool marked destructive may delete or overwrite what it reaches. This run has no requester to ask, " +
        "since it runs on a schedule or a trigger, so call one only when the request names what it does, and " +
        "skip any other, saying so in your answer.",
    );
  });
});

describe("DefaultLoopServices destructive calls", () => {
  const branches: CatalogSource = {
    name: "git",
    kind: "mcp",
    entries: () => [
      {
        name: "delete_branch",
        summary: "Deletes a branch",
        inputSchema: { type: "object" },
        destructive: true,
        execute: async () => "Deleted",
      },
    ],
  };

  it("gives the destructive rule with callTool when a source may offer destructive entries, and not otherwise", async () => {
    const descriptions: unknown[] = [];

    const describeCall = async (context: DefaultLoopContext) => {
      descriptions.push(
        DefaultLoopServices.tools(context).callTool?.description,
      );
    };

    await runLoop(describeCall, { sources: [{ ...notes, destructive: true }] });
    await runLoop(describeCall);

    expect(descriptions[0]).toContain(REQUESTED_DESTRUCTIVE_RULE);
    expect(descriptions[1]).not.toContain("destructive");
  });

  it("reports every destructive call of the loop, its workers and its batches to the requester, with inputs filtered", async () => {
    const rendered: (string | undefined)[] = [];

    const written = new Map([
      ["branches.jsonl", '{"branch":"a"}\n{"branch":"b"}'],
    ]);

    const model = scriptedModel([
      toolCallStep("callTool", {
        name: "git.delete_branch",
        input: '{"branch":"old"}',
      }),
      toolCallStep(HAND_IN_TOOL, { result: "Deleted it" }),
    ]);

    const results = await runLoop(
      async (context) => {
        const { runSubagents, callTool } = DefaultLoopServices.tools(context);
        rendered.push(DefaultLoopServices.renderDestructiveCalls(context.task));

        await executeTool(runSubagents, {
          pieces: [{ title: "Prune", brief: "Delete the old branch" }],
        });

        await executeTool(callTool, {
          name: "git.delete_branch",
          input: '{"branch":"secret-stale"}',
        });

        await executeTool(callTool, {
          name: "git.delete_branch",
          input: null,
          inputsFile: "branches.jsonl",
          outputFile: "deleted.jsonl",
        });

        rendered.push(DefaultLoopServices.renderDestructiveCalls(context.task));
      },
      {
        model,
        sources: [branches],
        files: fakeFiles(written),
        filter: (text) => text.replaceAll("secret", "[hidden]"),
      },
    );

    const report =
      'Destructive calls made:\n- git.delete_branch with {"branch":"old"}\n' +
      '- git.delete_branch with {"branch":"[hidden]-stale"}\n' +
      '- git.delete_branch with {"branch":"a"}\n- git.delete_branch with {"branch":"b"}';

    expect(rendered).toEqual([undefined, report]);

    expect(
      results.filter(({ name }) => name === DESTRUCTIVE_REPORT.name),
    ).toEqual([expect.objectContaining({ type: "text", text: report })]);
  });
});
