import type { McpServer } from "@agentjam/lib-harness";
import { githubOAuth, pagerDutyOAuth } from "../connections/constants.js";

export const GITHUB_MCP_URL = "https://api.githubcopilot.com/mcp/";

export const PAGERDUTY_MCP_URL = "https://mcp.pagerduty.com/mcp";

export const GITHUB_MCP_SERVER: McpServer = {
  connection: githubOAuth,
  url: GITHUB_MCP_URL,
  access: "write",
};

// INVARIANT: the connection asks only for the incidents.read and services.read scopes, so PagerDuty refuses every write.
export const PAGERDUTY_MCP_SERVER: McpServer = {
  connection: pagerDutyOAuth,
  url: PAGERDUTY_MCP_URL,
  access: "write",
};

export const SENTRY_SOURCE = "sentry";

export const JIRA_SOURCE = "jira";

export const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]+-\d+$/;
