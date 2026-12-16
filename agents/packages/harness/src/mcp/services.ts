import type { IncomingTask } from "@agentjam/sdk";
import {
  experimental_createMCPClient as createMCPClient,
  type MCPClient,
} from "@ai-sdk/mcp";
import type { CatalogEntry, CatalogSource } from "../catalog/types.js";
import { constructAuthHeaders, withToken } from "../tokens/utils.js";
import type { McpListedTool, McpServer } from "./types.js";
import { isOffered, toEntryListing, toResultValue } from "./utils.js";

class Services {
  public source(server: McpServer): CatalogSource {
    return {
      name: server.connection.provider,
      kind: "mcp",
      requiresAccount: true,
      ...(server.access === "write" && { destructive: true }),
      entries: async (task) => {
        const tools = await this.listTools(server, task);

        return tools
          .filter((tool) => isOffered(tool, server.access))
          .map((tool) => this.constructEntry(server, tool, task));
      },
    };
  }

  private constructEntry(
    server: McpServer,
    tool: McpListedTool,
    task: IncomingTask,
  ): CatalogEntry {
    return {
      ...toEntryListing(tool),
      execute: (input, { signal, renderImage }) =>
        this.withClient(server, task, signal, async (client) =>
          toResultValue(
            await client.callTool({
              name: tool.name,
              arguments: input,
              options: { signal },
            }),
            renderImage,
          ),
        ),
    };
  }

  private listTools(server: McpServer, task: IncomingTask) {
    return this.withClient(server, task, task.signal, async (client) => {
      const listed: McpListedTool[] = [];
      let cursor: string | undefined;

      do {
        const { tools, nextCursor } = await client.listTools({
          params: cursor === undefined ? undefined : { cursor },
          options: { signal: task.signal },
        });

        listed.push(...tools);
        cursor = nextCursor;
      } while (cursor !== undefined);

      return listed;
    });
  }

  private withClient<Result>(
    server: McpServer,
    task: IncomingTask,
    signal: AbortSignal,
    work: (client: MCPClient) => Promise<Result>,
  ): Promise<Result> {
    return withToken(task, server, async (token) => {
      const client = await createMCPClient({
        transport: {
          type: "http",
          url: server.url,
          headers: constructAuthHeaders(token, server.auth),
        },
        initializationOptions: { signal },
        onUncaughtError: () => {},
      });

      try {
        return await work(client);
      } finally {
        await client.close();
      }
    });
  }
}

export const McpServices = new Services();
