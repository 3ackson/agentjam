import type { McpAuth } from "./types.js";

export const DEFAULT_MCP_AUTH: McpAuth = {
  header: "Authorization",
  scheme: "Bearer",
};

export const REDACTED_TOKEN = "[redacted]";

export const UNEXPLAINED_FAILURE = "The tool failed without saying why";
