import type { CallToolResult, ListToolsResult } from "@ai-sdk/mcp";
import type { TokenSource } from "../tokens/types.js";
import type { MCP_CONTENT_TYPES } from "./constants.js";

/** Which of a server's tools a catalog offers: `read` only those it marks read-only, `write` every one. */
export type McpAccess = "read" | "write";

/** An MCP server reached over streamable HTTP with the token of the requester's account, whose connection's provider names the source. */
export interface McpServer extends TokenSource {
  url: string;
  access: McpAccess;
}

/** A tool as the server's `tools/list` describes it. */
export type McpListedTool = ListToolsResult["tools"][number];

/** An item of a tool's result, of a type MCP defines or any other a server sends. */
export type McpContent = Extract<
  CallToolResult,
  { content: unknown }
>["content"][number];

/** An item of a tool's result of a type MCP defines. */
export type McpKnownContent = Extract<
  McpContent,
  { type: (typeof MCP_CONTENT_TYPES)[number] }
>;

/** A resource a tool's result embeds, as text or as a base64 blob. */
export type McpResource = Extract<
  McpKnownContent,
  { type: "resource" }
>["resource"];
