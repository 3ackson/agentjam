import type { McpServer } from "@agentjam/lib-harness";
import { githubOAuth } from "../connections/constants.js";

export const GITHUB_MCP_URL = "https://api.githubcopilot.com/mcp/";

export const GITHUB_MCP_SERVER: McpServer = {
  connection: githubOAuth,
  url: GITHUB_MCP_URL,
  access: "write",
};
