import type { IncomingTask, JsonSchema } from "@agentjam/sdk";
import {
  experimental_createMCPClient as createMCPClient,
  type MCPClient,
} from "@ai-sdk/mcp";
import type { CatalogEntry, CatalogSource } from "../catalog/types.js";
import { filteredValue } from "../toolbox/utils.js";
import type { McpServer, McpTool } from "./types.js";
import {
  constructAuthHeaders,
  constructRedactedError,
  redactToken,
  toResultValue,
} from "./utils.js";

class Services {
  private readonly schemas = new WeakMap<
    IncomingTask,
    Map<McpServer, Promise<Map<string, JsonSchema>>>
  >();

  public source(server: McpServer): CatalogSource {
    return {
      name: server.connection.provider,
      kind: "mcp",
      entries: (task) =>
        server.tools.map((tool) => this.constructEntry(server, tool, task)),
    };
  }

  private constructEntry(
    server: McpServer,
    { name, summary, inputSchema }: McpTool,
    task: IncomingTask,
  ): CatalogEntry {
    const execute: CatalogEntry["execute"] = (input, { signal }) =>
      this.withClient(server, task, signal, async (client) =>
        toResultValue(
          await client.callTool({
            name,
            arguments: input,
            options: { signal },
          }),
        ),
      );

    if (inputSchema !== undefined) {
      return { name, summary, inputSchema, execute };
    }

    return {
      name,
      summary,
      execute,
      loadSchema: async ({ signal }) => {
        const schema = (await this.listSchemas(server, task, signal)).get(name);

        if (schema === undefined) {
          throw new Error(
            `${server.connection.provider} has no tool named ${name}`,
          );
        }

        return schema;
      },
    };
  }

  private listSchemas(
    server: McpServer,
    task: IncomingTask,
    signal: AbortSignal,
  ) {
    const listings = this.schemas.get(task) ?? new Map();
    this.schemas.set(task, listings);

    const cached = listings.get(server);

    if (cached !== undefined) return cached;

    const offered = new Set(server.tools.map(({ name }) => name));

    const listing = this.withClient(server, task, signal, async (client) => {
      const found = new Map<string, JsonSchema>();
      let cursor: string | undefined;

      do {
        const { tools, nextCursor } = await client.listTools({
          params: cursor === undefined ? undefined : { cursor },
          options: { signal },
        });

        for (const { name, inputSchema } of tools) {
          if (offered.has(name)) found.set(name, inputSchema);
        }

        cursor = nextCursor;
      } while (cursor !== undefined && found.size < offered.size);

      return found;
    });

    listings.set(server, listing);
    listing.catch(() => listings.delete(server));

    return listing;
  }

  private async withClient<Result>(
    server: McpServer,
    task: IncomingTask,
    signal: AbortSignal,
    work: (client: MCPClient) => Promise<Result>,
  ): Promise<Result> {
    // INVARIANT: the requester's token is only ever sent to the server, so neither a result nor an error carries it back.
    const token = await task.credentials(server.connection, server.tokenName);

    try {
      const client = await createMCPClient({
        transport: {
          type: "http",
          url: server.url,
          headers: constructAuthHeaders(server, token),
        },
        initializationOptions: { signal },
        onUncaughtError: () => {},
      });

      try {
        return filteredValue(await work(client), (text) =>
          redactToken(text, token),
        ) as Result;
      } finally {
        await client.close();
      }
    } catch (error) {
      throw constructRedactedError(error, token);
    }
  }
}

export const McpServices = new Services();
