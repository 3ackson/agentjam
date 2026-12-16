import type { CredentialSource, JsonSchema } from "@agentjam/sdk";

/** How a server takes the requester's token: in `header`, after `scheme` and a space when it has one. */
export interface McpAuth {
  header: string;
  scheme?: string;
}

/** A tool of a server the catalog offers, named as the server names it, and summarized in one line for searches. */
export interface McpTool {
  name: string;
  summary: string;
  /** The tool's input schema, which the server is asked for on the tool's first call when this leaves it out. */
  inputSchema?: JsonSchema;
}

/** An MCP server reached over streamable HTTP with the token of the requester's account with its provider. */
export interface McpServer {
  /** The connection the token comes from, which the agent declares in `optionalConnections`, and whose provider names the source. */
  connection: CredentialSource;
  /** Which of the connection's tokens the server takes, for a connection with more than one. */
  tokenName?: string;
  url: string;
  /** How the token is sent, `Authorization: Bearer <token>` unless set. */
  auth?: McpAuth;
  /** The only tools of the server the catalog offers. */
  tools: McpTool[];
}
