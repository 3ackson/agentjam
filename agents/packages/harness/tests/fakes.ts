import type {
  AnyOfCredentials,
  IncomingMessage,
  IncomingTask,
} from "@agentjam/sdk";
import type {
  LanguageModelV4CallOptions,
  LanguageModelV4GenerateResult,
} from "@ai-sdk/provider";
import type { Tool } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { Sandbox } from "e2b";
import { vi, type Mock } from "vitest";
import type { CatalogFiles } from "../src/catalog/types.js";
import type { Clock } from "../src/clock/types.js";
import { startClock } from "../src/clock/utils.js";
import { Toolbox } from "../src/toolbox/services.js";
import type { ToolboxCommands, ToolOutput } from "../src/toolbox/types.js";
import type {
  CommandOutcome,
  Workspace,
  WorkspaceLayout,
} from "../src/workspace/types.js";
import type { FakeHandler, FakeSandbox, FakeStep } from "./types.js";

export const TEST_MODEL = "claude-opus-5-5";
export const FAKE_JPEG = new Uint8Array([0xff, 0xd8, 0xff]);
export const TARGET_MS = 20 * 60_000;
export const CEILING_MS = 30 * 60_000;

export const LAYOUT: WorkspaceLayout = {
  root: "/home/user/work",
  project: "/home/user/work/project",
  skills: "/home/user/work/skills",
  uploads: "/home/user/work/uploads",
  outputs: "/home/user/work/outputs",
};

const usage = {
  inputTokens: { total: 1000, noCache: 1000, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 100, text: 100, reasoning: 0 },
};

export const textStep = (text: string): LanguageModelV4GenerateResult => ({
  content: [{ type: "text", text }],
  finishReason: { unified: "stop", raw: undefined },
  usage,
  warnings: [],
});

export const toolCallStep = (
  toolName: string,
  input: object,
): LanguageModelV4GenerateResult => ({
  content: [
    {
      type: "tool-call",
      toolCallId: `${toolName}-call`,
      toolName,
      input: JSON.stringify(input),
    },
  ],
  finishReason: { unified: "tool-calls", raw: undefined },
  usage,
  warnings: [],
});

export const scriptedModel = (steps: LanguageModelV4GenerateResult[]) =>
  new MockLanguageModelV4({ modelId: TEST_MODEL, doGenerate: steps });

export const promptText = ({ prompt }: LanguageModelV4CallOptions) =>
  JSON.stringify(prompt);

export const projectPath = (path: string) => `${LAYOUT.project}/${path}`;

export const readToolData = (text: string) => {
  const [, json] =
    /<network_data>\n# [^\n]*\n([\s\S]*?)\n<\/network_data>/.exec(text) ?? [];

  if (json === undefined) {
    throw new Error(`Expected network data in the tool result: ${text}`);
  }

  return JSON.parse(json) as Record<string, unknown>;
};

export const clockAt = (elapsedMs = 0): Clock =>
  startClock(
    {
      targetMs: TARGET_MS,
      ceilingMs: CEILING_MS,
      maxCents: 1000,
      pricedAt: TEST_MODEL,
    },
    TEST_MODEL,
    Date.now() - elapsedMs,
  );

export const fakeE2bSandbox = (sandboxId = "fake") =>
  new Sandbox({ sandboxId, envdVersion: "0.0.0" });

export const fakeTask = () => {
  const incrementCost: Mock<(costCents: number) => void> = vi.fn();

  return { task: { incrementCost }, incrementCost };
};

export const loopTask = (token = "fake-token") => {
  const credentials: Mock<() => Promise<string | AnyOfCredentials>> = vi.fn(
    async () => token,
  );

  const incrementCost: Mock<(costCents: number) => void> = vi.fn();
  const deliver: Mock<IncomingTask["deliver"]> = vi.fn(async () => {});
  const controller = new AbortController();
  const steps: FakeStep[] = [];

  const step: IncomingTask["step"] = async (text, run, { group } = {}) => {
    const recorded: FakeStep = { text, group, failed: false };
    steps.push(recorded);

    const fail = async () => {
      recorded.failed = true;
    };

    try {
      return await run({
        key: text,
        update: async () => {},
        complete: async () => {},
        fail,
      });
    } catch (error) {
      await fail();
      throw error;
    }
  };

  const task = {
    id: "task-1",
    signal: controller.signal,
    credentials,
    incrementCost,
    deliver,
    step,
  } as unknown as IncomingTask;

  return { task, credentials, deliver, controller, steps };
};

export const executeTool = async <Input>(
  tool: Tool<Input, ToolOutput> | undefined,
  input: Input,
) =>
  (await tool!.execute!(input, {
    toolCallId: "call",
    messages: [],
    context: {},
  })) as ToolOutput;

export const steeredTask = () => {
  const queued: IncomingMessage[] = [];
  const update: Mock<(text: string) => Promise<void>> = vi.fn(async () => {});
  const incrementCost: Mock<(costCents: number) => void> = vi.fn();

  const task = {
    id: "task-1",
    from: "alice",
    text: "Total last month's invoices and email the summary to finance",
    signal: new AbortController().signal,
    openInbox: () => ({ take: () => queued.splice(0) }),
    update,
    incrementCost,
  } as unknown as IncomingTask;

  const steer = (id: string, text: string) =>
    queued.push({ id, text } as IncomingMessage);

  return { task, steer, update, incrementCost };
};

/**
 * Stands in for a sandbox with files held in memory and commands answered by handlers, so the
 * toolbox and the loops run without E2B. A command no handler matches succeeds with no output.
 *
 * @return The fake's files and the commands run in it, a toolbox that works in it, and `on`, which
 * adds a handler for commands matching a pattern. Handlers added later are tried first.
 */
export const fakeSandbox = (): FakeSandbox => {
  const files = new Map<string, string | Uint8Array>();
  const commands: string[] = [];
  const handlers: { pattern: RegExp; handler: FakeHandler }[] = [];

  const workspace: Workspace = {
    sandbox: fakeE2bSandbox(),
    runningSince: Date.now(),
    billedSeconds: 0,
  };

  const access: ToolboxCommands = {
    shell: async (_sandbox, script): Promise<CommandOutcome> => {
      commands.push(script);

      const matched = handlers.find(({ pattern }) => pattern.test(script));

      return {
        exitCode: 0,
        output: "",
        ...(matched ? await matched.handler(script) : {}),
      };
    },
    write: async (_sandbox, written) => {
      written.forEach(({ path, data }) =>
        files.set(
          path,
          typeof data === "string" || data instanceof Uint8Array
            ? data
            : "<stream>",
        ),
      );
    },
    readText: async (_sandbox, path) => {
      const file = files.get(path);

      if (typeof file !== "string") throw new Error(`No file at ${path}`);

      return file;
    },
    readBytes: async (_sandbox, path) => {
      const file = files.get(path);

      if (!(file instanceof Uint8Array)) throw new Error(`No file at ${path}`);

      return file;
    },
    size: async (_sandbox, path) => files.get(path)?.length ?? 0,
  };

  const toolbox = new Toolbox({
    layout: LAYOUT,
    commands: access,
    wording: {
      bash: "The sandbox is offline. Charts that plot makes are shown to you with the output.",
      view: "Shows you an image in the sandbox, such as a chart, or returns a text file's contents",
      slowCommands: "A full test run needs more",
      missingImage: "Make it again with plot.",
      skillFile: "references/easing.md",
    },
  });

  return {
    files,
    commands,
    workspace,
    toolbox,
    on: (pattern, handler) => {
      handlers.unshift({ pattern, handler });
    },
  };
};

export const fakeFiles = (
  written: Map<string, string>,
  spilled = new Map<string, Uint8Array>(),
) => {
  const files: CatalogFiles = {
    read: async (path) => {
      const content = written.get(path);

      if (content === undefined) throw new Error(`No file at ${path}`);

      return content;
    },
    write: async (path, content) => {
      written.set(path, content);

      return `/project/${path}`;
    },
    spillBytes: async (name, data) => {
      spilled.set(name, data);

      return `/spills/${name}`;
    },
  };

  return files;
};
