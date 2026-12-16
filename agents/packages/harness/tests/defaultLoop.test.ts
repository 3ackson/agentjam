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
import type { CatalogSource } from "../src/catalog/types.js";
import { DefaultLoopServices } from "../src/defaultLoop/services.js";
import type { DefaultLoopContext } from "../src/defaultLoop/types.js";
import type { RequesterCall, RequesterGuard } from "../src/requester/types.js";
import { HAND_IN_TOOL } from "../src/subagents/constants.js";
import {
  clockAt,
  executeTool,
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

  await (await agents[1]!.propose("opener", "Do it")).result();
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

  it("gives a worker the catalog, the network tools and its own, but never runSubagents, scheduling, forwarding or finishing", async () => {
    const model = scriptedModel([
      toolCallStep(HAND_IN_TOOL, { result: "Found it" }),
    ]);

    await runLoop(
      async (context) => {
        const { runSubagents } = DefaultLoopServices.tools(context);

        await executeTool(runSubagents, {
          pieces: [{ title: "Look", brief: "Look it up" }],
        });
      },
      {
        model,
        network: true,
        closingTool: "finish",
        subagents: { tools: () => ({ lookup }) },
      },
    );

    const [workerCall] = model.doGenerateCalls;

    expect(workerCall?.tools?.map(({ name }) => name).toSorted()).toEqual(
      [
        "callTool",
        HAND_IN_TOOL,
        "lookup",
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
});
