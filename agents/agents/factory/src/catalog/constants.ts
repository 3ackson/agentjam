import type { ApiOperation, McpServer } from "@agentjam/lib-harness";
import { githubOAuth, pagerDutyOAuth } from "../connections/constants.js";
import { ACCESSIBLE_RESOURCES_PATH } from "../jira/constants.js";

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

// WARNING: sentry.io serves every region's organizations, though a region's own host answers it faster.
export const SENTRY_API_URL = "https://sentry.io/api/0";

export const JIRA_SITE_PATH = "/ex/jira/{cloudId}";

export const GRAFANA_API_PATH = "/api";

export const JIRA_CLOUD_ID_PARAMETER: ApiOperation["parameters"][number] = {
  name: "cloudId",
  in: "path",
  required: true,
  schema: {
    type: "string",
    description:
      "The id of the Jira site, as getAccessibleResources lists it beside the site's URL",
  },
};

export const ACCESSIBLE_RESOURCES_OPERATION: ApiOperation = {
  id: "getAccessibleResources",
  method: "GET",
  path: ACCESSIBLE_RESOURCES_PATH,
  summary:
    "Lists the Jira sites the requester's account reaches, with each one's id, which every other call takes as cloudId, and URL",
  parameters: [],
};

export const POSTHOG_QUERY_OPERATION: ApiOperation = {
  id: "query_create",
  method: "POST",
  path: "/api/projects/{project_id}/query/",
  summary:
    "Runs a query on a PostHog project's events, persons, sessions, logs and the rest of its data, such as a HogQL query",
  parameters: [
    {
      name: "project_id",
      in: "path",
      required: true,
      schema: {
        type: "string",
        description:
          "The project's id, as in its PostHog URL, or @current for the API key's own project",
      },
    },
  ],
  body: {
    required: true,
    schema: {
      type: "object",
      properties: {
        query: {
          type: "object",
          description:
            'A query node, such as {"kind":"HogQLQuery","query":"select event, count() from events group by event"}',
          properties: { kind: { type: "string" } },
          required: ["kind"],
        },
      },
      required: ["query"],
    },
  },
};
