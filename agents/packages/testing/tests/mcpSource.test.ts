import {
  CatalogServices,
  MAX_IMAGE_BYTES,
  McpServices,
  startClock,
  Toolbox,
  WorkspaceCommands,
  type CatalogFiles,
  type CatalogTools,
  type McpServer,
  type SpillWriter,
  type ToolOutput,
  type Workspace,
} from "@agentjam/lib-harness";
import {
  anyOfConnections,
  oauthConnection,
  type AnyOfCredentials,
  type IncomingTask,
} from "@agentjam/sdk";
import { generateText, stepCountIs } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FakeMcpServer,
  MOCK_FINISH_REASON,
  MOCK_USAGE,
  stubSandbox,
  type FakeMcpTool,
} from "../src/index.js";

const TOKEN = "secret-token-4b7e";

const constructConnection = (provider: string) =>
  oauthConnection({
    provider,
    scopes: ["read"],
    clientId: "client-id",
    clientSecret: "client-secret",
    redirectUri: `https://reader.test/oauth/${provider}/callback`,
    endpoints: {
      authorize: `https://${provider}.test/authorize`,
      token: `https://${provider}.test/token`,
    },
  });

const connection = constructConnection("example");

const emailConnection = anyOfConnections({
  provider: "email",
  label: "email account",
  options: {
    gmail: { connection: constructConnection("gmail"), label: "Gmail" },
    outlook: { connection: constructConnection("outlook"), label: "Outlook" },
  },
});

const noteSchema = {
  type: "object",
  properties: { title: { type: "string" } },
  required: ["title"],
};

const serverTools: FakeMcpTool[] = [
  {
    name: "list_notes",
    description:
      "Lists the notes in a folder. Pass a folder's title to list only its notes.",
    inputSchema: noteSchema,
    annotations: { readOnlyHint: true },
    call: () => [],
  },
  {
    name: "create_note",
    description: "Creates a note",
    inputSchema: noteSchema,
    annotations: { destructiveHint: false },
    call: ({ title }) => ({ created: title, signedInWith: TOKEN }),
  },
  {
    name: "delete_note",
    description: "Deletes a note",
    inputSchema: noteSchema,
    annotations: { destructiveHint: true },
    call: () => {
      throw new Error(`The token ${TOKEN} may not delete notes`);
    },
  },
  {
    name: "drop_database",
    description: "Drops every note",
    inputSchema: { type: "object" },
    call: () => "dropped",
  },
];

const FILE_TEXT = 'export const greet = () => "hello";\n';

const FILE_URI = "repo://octo/app/contents/src/greet.ts";

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const fileTools: FakeMcpTool[] = [
  {
    name: "get_file_contents",
    description: "Gets a file's contents",
    inputSchema: { type: "object" },
    annotations: { readOnlyHint: true },
    content: ({ path }) => [
      { type: "text", text: "successfully downloaded text file (SHA: 3f2a)" },
      {
        type: "resource",
        resource: {
          uri: path === "big.ts" ? "repo://octo/app/contents/big.ts" : FILE_URI,
          mimeType: "text/plain",
          text: path === "big.ts" ? "line\n".repeat(3_000) : FILE_TEXT,
        },
      },
    ],
  },
  {
    name: "get_assets",
    description: "Gets the app's assets",
    inputSchema: { type: "object" },
    annotations: { readOnlyHint: true },
    content: () => [
      {
        type: "resource",
        resource: {
          uri: "repo://octo/app/contents/logo.png",
          mimeType: "image/png",
          blob: PNG_BYTES.toString("base64"),
        },
      },
      {
        type: "resource_link",
        uri: "repo://octo/app/contents/README.md",
        name: "README.md",
      },
      {
        type: "image",
        data: PNG_BYTES.toString("base64"),
        mimeType: "image/png",
      },
      { type: "audio", data: "AAAA", mimeType: "audio/wav" },
    ],
  },
];

const photoTool = (data: Uint8Array): FakeMcpTool => ({
  name: "get_photo",
  description: "Gets a photo",
  inputSchema: { type: "object" },
  annotations: { readOnlyHint: true },
  content: () => [
    {
      type: "image",
      data: Buffer.from(data).toString("base64"),
      mimeType: "image/png",
    },
  ],
});

const LAYOUT = {
  root: "/home/user",
  project: "/home/user/project",
  skills: "/home/user/skills",
  uploads: "/home/user/uploads",
  outputs: "/home/user/outputs",
};

const toolbox = new Toolbox({
  layout: LAYOUT,
  commands: WorkspaceCommands,
  wording: {
    bash: "The sandbox is offline.",
    view: "Shows a file",
    slowCommands: "Builds need more",
    missingImage: "Make it first.",
    skillFile: "references/guide.md",
  },
});

const constructSandboxFiles = ({ sandbox }: Workspace): CatalogFiles => ({
  read: (path) =>
    WorkspaceCommands.readText(sandbox, `${LAYOUT.project}/${path}`),
  write: async (path, content) => {
    await WorkspaceCommands.write(sandbox, [
      { path: `${LAYOUT.project}/${path}`, data: content },
    ]);

    return path;
  },
  spillBytes: async (name, data) => {
    await WorkspaceCommands.write(sandbox, [
      { path: `${LAYOUT.project}/spills/${name}`, data },
    ]);

    return `spills/${name}`;
  },
});

const viewFile = async (workspace: Workspace, path: string) => {
  const { view } = toolbox.tools({
    workspace,
    signal: new AbortController().signal,
    clock: startClock(
      {
        targetMs: 60_000,
        ceilingMs: 120_000,
        maxCents: 100,
        pricedAt: "gpt-6-luna",
      },
      "gpt-6-luna",
    ),
    steps: { used: 0, max: 10 },
    skills: [],
    read: [],
    scope: undefined,
    closingTool: "finish",
  });

  return (await view.execute!(
    { path },
    { toolCallId: "view", messages: [], context: {} },
  )) as ToolOutput;
};

let running: FakeMcpServer | undefined;

afterEach(async () => {
  await running?.close();
  running = undefined;
});

const constructTask = (
  credentials: () => Promise<string | AnyOfCredentials> = async () => TOKEN,
) =>
  ({
    signal: new AbortController().signal,
    credentials,
    deliver: vi.fn(),
  }) as unknown as IncomingTask;

interface FileToolOptions {
  spill?: SpillWriter;
  files?: CatalogFiles;
  tools?: FakeMcpTool[];
}

const callFileTool = async (
  name: string,
  input: object,
  { spill, files, tools = fileTools }: FileToolOptions = {},
) => {
  running = await FakeMcpServer.start({ tools });

  const task = constructTask();

  const source = McpServices.source({
    connection,
    url: running.url,
    access: "read",
  });

  const catalog = CatalogServices.tools({
    task,
    sources: [source],
    ...(spill && { spill }),
    ...(files && { files }),
  });

  return execute(catalog.callTool, {
    name: `example.${name}`,
    input: JSON.stringify(input),
  });
};

const startCatalog = async (
  options: Partial<McpServer> = {},
  credentials = vi.fn<() => Promise<string | AnyOfCredentials>>(
    async () => TOKEN,
  ),
) => {
  const server = await FakeMcpServer.start({
    tools: serverTools,
    ...(options.auth && { authHeader: options.auth.header }),
  });

  running = server;
  const task = constructTask(credentials);

  const source = McpServices.source({
    connection,
    url: server.url,
    access: "write",
    ...options,
  });

  return {
    task,
    tools: CatalogServices.tools({ task, sources: [source] }),
    credentials,
    server,
  };
};

const execute = async (tool: CatalogTools[keyof CatalogTools], input: object) =>
  (
    (await tool.execute!(input, {
      toolCallId: "call",
      messages: [],
      context: {},
    })) as ToolOutput
  ).message;

const listSource = async (tools: CatalogTools) =>
  JSON.parse(await execute(tools.searchTools, { source: "example" })) as {
    tools: { name: string; summary: string; destructive?: true }[];
  };

const toolCallStep = (toolName: string, input: object) => ({
  content: [
    {
      type: "tool-call" as const,
      toolCallId: `${toolName}-call`,
      toolName,
      input: JSON.stringify(input),
    },
  ],
  finishReason: { unified: "tool-calls" as const, raw: undefined },
  usage: MOCK_USAGE,
  warnings: [],
});

describe("McpServices.source", () => {
  it("never puts the requester's token in a prompt, result or error, though the server got it with every request", async () => {
    const { tools, server } = await startCatalog();

    const model = new MockLanguageModelV4({
      doGenerate: [
        toolCallStep("searchTools", { source: "example" }),
        toolCallStep("callTool", {
          name: "example.create_note",
          input: '{"title":"Plan"}',
        }),
        toolCallStep("callTool", {
          name: "example.delete_note",
          input: '{"title":"Plan"}',
        }),
        {
          content: [{ type: "text" as const, text: "Done" }],
          finishReason: MOCK_FINISH_REASON,
          usage: MOCK_USAGE,
          warnings: [],
        },
      ],
    });

    const { steps } = await generateText({
      model,
      tools,
      prompt: "Make a note",
      stopWhen: stepCountIs(5),
    });

    const results = steps.flatMap(({ toolResults }) =>
      toolResults.map(({ output }) => (output as ToolOutput).message),
    );

    expect(results[1]).toBe(`{"created":"Plan","signedInWith":"[redacted]"}`);
    expect(results[2]).toBe("Error: The token [redacted] may not delete notes");
    expect(JSON.stringify(model.doGenerateCalls)).not.toContain(TOKEN);
    expect(results.join("\n")).not.toContain(TOKEN);

    expect(server.authorizations.length).toBeGreaterThan(0);

    expect(new Set(server.authorizations)).toEqual(
      new Set([`Bearer ${TOKEN}`]),
    );

    expect(server.calls.map(({ name }) => name)).toEqual([
      "create_note",
      "delete_note",
    ]);
  });

  it("sends the token of an any-of connection's credentials, redacting it as any other", async () => {
    const { tools, server } = await startCatalog(
      { connection: emailConnection },
      vi.fn(async () => ({
        option: "gmail",
        account: undefined,
        token: TOKEN,
      })),
    );

    expect(
      await execute(tools.callTool, {
        name: "email.create_note",
        input: '{"title":"Plan"}',
      }),
    ).toBe(`{"created":"Plan","signedInWith":"[redacted]"}`);

    expect(new Set(server.authorizations)).toEqual(
      new Set([`Bearer ${TOKEN}`]),
    );
  });

  it("lists every tool of the server for write access, tagging those that may delete or overwrite", async () => {
    const { tools } = await startCatalog();

    expect((await listSource(tools)).tools).toEqual([
      { name: "example.list_notes", summary: "Lists the notes in a folder." },
      { name: "example.create_note", summary: "Creates a note" },
      {
        name: "example.delete_note",
        summary: "Deletes a note",
        destructive: true,
      },
      {
        name: "example.drop_database",
        summary: "Drops every note",
        destructive: true,
      },
    ]);

    const found = JSON.parse(
      await execute(tools.searchTools, { names: ["example.list_notes"] }),
    );

    expect(found.tools[0]).toEqual({
      name: "example.list_notes",
      summary: "Lists the notes in a folder.",
      description:
        "Lists the notes in a folder. Pass a folder's title to list only its notes.",
      inputSchema: noteSchema,
    });
  });

  it("offers only the tools the server marks read-only for read access", async () => {
    const { tools, server } = await startCatalog({ access: "read" });

    expect((await listSource(tools)).tools.map(({ name }) => name)).toEqual([
      "example.list_notes",
    ]);

    expect(
      await execute(tools.callTool, {
        name: "example.create_note",
        input: '{"title":"Plan"}',
      }),
    ).toBe(
      "Error: no tool is named example.create_note, so find it with searchTools.",
    );

    expect(server.calls).toEqual([]);
  });

  it("searches by query without asking the requester for an account until the source is opened", async () => {
    const { tools, credentials, server } = await startCatalog();

    const before = JSON.parse(
      await execute(tools.searchTools, { query: "create note" }),
    );

    expect(before.tools).toEqual([]);
    expect(credentials).not.toHaveBeenCalled();
    expect(server.authorizations).toEqual([]);

    await execute(tools.callTool, {
      name: "example.create_note",
      input: '{"title":"Plan"}',
    });

    const after = JSON.parse(
      await execute(tools.searchTools, { query: "create note" }),
    );

    expect(credentials).toHaveBeenCalledWith(connection, undefined);
    expect(after.tools[0].name).toBe("example.create_note");
  });

  it("refuses an input that doesn't match the schema the server listed, and records destructive calls", async () => {
    const { task, tools, server } = await startCatalog();

    const refused = await execute(tools.callTool, {
      name: "example.delete_note",
      input: "{}",
    });

    expect(refused).toContain("must have required property 'title'");
    expect(refused).toContain(JSON.stringify(noteSchema));
    expect(server.calls).toEqual([]);

    await execute(tools.callTool, {
      name: "example.drop_database",
      input: "{}",
    });

    expect(CatalogServices.getDestructiveCalls(task)).toEqual([
      { name: "example.drop_database", input: {} },
    ]);
  });

  it("sends the token the way the config says", async () => {
    const { tools, server } = await startCatalog({
      auth: { header: "X-Api-Key" },
    });

    await execute(tools.callTool, {
      name: "example.create_note",
      input: '{"title":"Plan"}',
    });

    expect(new Set(server.authorizations)).toEqual(new Set([TOKEN]));
  });
});

describe("McpServices.source results", () => {
  it("reads a file a tool embeds as a resource after its summary, as GitHub's get_file_contents answers", async () => {
    const result = await callFileTool("get_file_contents", {
      path: "src/greet.ts",
    });

    expect(result).toBe(
      `successfully downloaded text file (SHA: 3f2a)\nResource ${FILE_URI}:\n${FILE_TEXT}`,
    );
  });

  it("describes binary resources, resource links, images and other content rather than dropping them", async () => {
    const result = await callFileTool("get_assets", {});

    expect(result.split("\n")).toEqual([
      "Resource repo://octo/app/contents/logo.png: [An image, image/png, 8 bytes, not shown]",
      "[Resource link README.md: repo://octo/app/contents/README.md]",
      "[An image, image/png, 8 bytes, not shown]",
      "[Content of type audio, not shown]",
    ]);
  });

  it("spills a large embedded file whole", async () => {
    const spill = vi.fn<SpillWriter>(async (name) => `/spills/${name}`);

    const result = JSON.parse(
      await callFileTool("get_file_contents", { path: "big.ts" }, { spill }),
    );

    expect(result.rows).toBe(3_002);
    expect(spill).toHaveBeenCalledOnce();
    expect(spill.mock.calls[0]?.[1]).toContain("line\n".repeat(3_000));
  });

  it("saves an image a tool returns where the loop spills, which view then shows", async () => {
    const sandbox = stubSandbox();
    const image = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

    const result = await callFileTool(
      "get_photo",
      {},
      {
        files: constructSandboxFiles(sandbox.workspace),
        tools: [photoTool(image)],
      },
    );

    const viewed = await viewFile(
      sandbox.workspace,
      "spills/example.get_photo-1.png",
    );

    expect(result).toBe(
      "[Image saved to spills/example.get_photo-1.png, image/png, 4 bytes. View it to look at it.]",
    );

    expect(viewed.images).toEqual([{ data: image, mediaType: "image/png" }]);
  });

  it("describes an image without saving it when the loop has no files", async () => {
    const result = await callFileTool(
      "get_photo",
      {},
      { tools: [photoTool(PNG_BYTES)] },
    );

    expect(result).toBe("[An image, image/png, 8 bytes, not shown]");
  });

  it("saves an image too large to view, which view then declines", async () => {
    const sandbox = stubSandbox();
    const image = new Uint8Array(MAX_IMAGE_BYTES + 1);

    const result = await callFileTool(
      "get_photo",
      {},
      {
        files: constructSandboxFiles(sandbox.workspace),
        tools: [photoTool(image)],
      },
    );

    const viewed = await viewFile(
      sandbox.workspace,
      "spills/example.get_photo-1.png",
    );

    expect(result).toBe(
      `[Image saved to spills/example.get_photo-1.png, image/png, ${MAX_IMAGE_BYTES + 1} bytes, too large to view.]`,
    );

    expect(viewed.images).toEqual([]);
  });
});
