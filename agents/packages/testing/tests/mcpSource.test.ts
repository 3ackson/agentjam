import {
  CatalogServices,
  McpServices,
  type CatalogTools,
  type McpServer,
  type ToolOutput,
} from "@agentjam/lib-harness";
import { oauthConnection, type IncomingTask } from "@agentjam/sdk";
import { generateText, stepCountIs } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FakeMcpServer,
  MOCK_FINISH_REASON,
  MOCK_USAGE,
  type FakeMcpTool,
} from "../src/index.js";

const TOKEN = "secret-token-4b7e";

const connection = oauthConnection({
  provider: "example",
  scopes: ["read"],
  clientId: "client-id",
  clientSecret: "client-secret",
  redirectUri: "https://reader.test/oauth/callback",
  endpoints: {
    authorize: "https://example.test/authorize",
    token: "https://example.test/token",
  },
});

const noteSchema = {
  type: "object",
  properties: { title: { type: "string" } },
  required: ["title"],
};

const serverTools: FakeMcpTool[] = [
  {
    name: "create_note",
    description: "Creates a note",
    inputSchema: noteSchema,
    call: ({ title }) => ({ created: title, signedInWith: TOKEN }),
  },
  {
    name: "delete_note",
    description: "Deletes a note",
    inputSchema: noteSchema,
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

let running: FakeMcpServer | undefined;

afterEach(async () => {
  await running?.close();
  running = undefined;
});

const startCatalog = async (options: Partial<McpServer> = {}) => {
  const server = await FakeMcpServer.start({
    tools: serverTools,
    ...(options.auth && { authHeader: options.auth.header }),
  });

  running = server;

  const credentials = vi.fn(async () => TOKEN);

  const task = {
    signal: new AbortController().signal,
    credentials,
  } as unknown as IncomingTask;

  const source = McpServices.source({
    connection,
    url: server.url,
    tools: [
      { name: "create_note", summary: "Creates a note with a title" },
      { name: "delete_note", summary: "Deletes a note by its title" },
    ],
    ...options,
  });

  return {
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
        toolCallStep("searchTools", { query: "note" }),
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

  it("searches without asking the requester for an account, and asks once a call needs it", async () => {
    const { tools, credentials, server } = await startCatalog();

    const found = JSON.parse(
      await execute(tools.searchTools, { query: "create note" }),
    );

    expect(found.tools[0]).toEqual({
      name: "example.create_note",
      summary: "Creates a note with a title",
      inputSchema: null,
    });

    expect(credentials).not.toHaveBeenCalled();
    expect(server.authorizations).toEqual([]);

    await execute(tools.callTool, {
      name: "example.create_note",
      input: '{"title":"Plan"}',
    });

    expect(credentials).toHaveBeenCalledWith(connection, undefined);
  });

  it("fetches a tool's schema from the server on its first call, refusing an input that doesn't match it", async () => {
    const { tools, server } = await startCatalog();

    const refused = await execute(tools.callTool, {
      name: "example.create_note",
      input: "{}",
    });

    expect(refused).toContain("must have required property 'title'");
    expect(refused).toContain(JSON.stringify(noteSchema));
    expect(server.calls).toEqual([]);

    const found = JSON.parse(
      await execute(tools.searchTools, { query: "create note" }),
    );

    expect(found.tools[0].inputSchema).toEqual(noteSchema);
  });

  it("offers only the tools its config allows, and sends the token the way the config says", async () => {
    const { tools, server } = await startCatalog({
      auth: { header: "X-Api-Key" },
    });

    expect(
      await execute(tools.callTool, {
        name: "example.drop_database",
        input: "{}",
      }),
    ).toBe(
      "Error: no tool is named example.drop_database, so find it with searchTools.",
    );

    await execute(tools.callTool, {
      name: "example.create_note",
      input: '{"title":"Plan"}',
    });

    expect(new Set(server.authorizations)).toEqual(new Set([TOKEN]));
  });
});
