import type { McpServer } from "@agentjam/lib-harness";
import type { JsonSchema } from "@agentjam/sdk";
import { githubOAuth, pagerDutyOAuth } from "../connections/constants.js";

export const GITHUB_MCP_URL = "https://api.githubcopilot.com/mcp/";

export const PAGERDUTY_MCP_URL = "https://mcp.pagerduty.com/mcp";

const REPOSITORY_PROPERTIES = {
  owner: { type: "string", description: "The repository's owner" },
  repo: { type: "string", description: "The repository's name" },
};

const PAGE_PROPERTIES = {
  page: { type: "integer", minimum: 1 },
  perPage: { type: "integer", minimum: 1, maximum: 100 },
};

const repositorySchema = (
  properties: Record<string, JsonSchema>,
  required: string[] = [],
): JsonSchema => ({
  type: "object",
  properties: { ...REPOSITORY_PROPERTIES, ...properties },
  required: ["owner", "repo", ...required],
});

// INVARIANT: only the tools named here reach the catalog, so a server tool that writes anything but an issue or
// a comment is never offered, and every write here is one a request can undo by hand.
export const GITHUB_MCP_SERVER: McpServer = {
  connection: githubOAuth,
  url: GITHUB_MCP_URL,
  tools: [
    {
      name: "search_code",
      summary:
        "Searches code across GitHub with its code search syntax, such as 'applyCoupon repo:acme/shop'",
      inputSchema: {
        type: "object",
        properties: { query: { type: "string" }, ...PAGE_PROPERTIES },
        required: ["query"],
      },
    },
    {
      name: "get_file_contents",
      summary:
        "Reads a file, or lists a directory, of a repository at a branch, tag or commit",
      inputSchema: repositorySchema({
        path: { type: "string", description: "The file or directory" },
        ref: { type: "string", description: "A branch, tag or commit" },
      }),
    },
    {
      name: "list_issues",
      summary:
        "Lists a repository's issues, open ones unless state says otherwise",
      inputSchema: repositorySchema({
        state: { type: "string", enum: ["OPEN", "CLOSED"] },
        labels: { type: "array", items: { type: "string" } },
        since: { type: "string", description: "An ISO 8601 time" },
        after: { type: "string", description: "The cursor of the next page" },
        perPage: PAGE_PROPERTIES.perPage,
      }),
    },
    {
      name: "search_issues",
      summary: "Searches issues across GitHub with its issue search syntax",
    },
    {
      name: "issue_read",
      summary:
        "Reads one issue's details, comments, sub-issues or labels, by method",
      inputSchema: repositorySchema(
        {
          method: {
            type: "string",
            enum: ["get", "get_comments", "get_sub_issues", "get_labels"],
          },
          issue_number: { type: "integer" },
          ...PAGE_PROPERTIES,
        },
        ["method", "issue_number"],
      ),
    },
    {
      name: "list_pull_requests",
      summary: "Lists a repository's pull requests, by state, head or base",
      inputSchema: repositorySchema({
        state: { type: "string", enum: ["open", "closed", "all"] },
        head: { type: "string" },
        base: { type: "string" },
        ...PAGE_PROPERTIES,
      }),
    },
    {
      name: "search_pull_requests",
      summary: "Searches pull requests across GitHub with its search syntax",
    },
    {
      name: "pull_request_read",
      summary:
        "Reads one pull request's details, diff, checks, changed files, reviews or comments, by method",
      inputSchema: repositorySchema(
        {
          method: {
            type: "string",
            enum: [
              "get",
              "get_diff",
              "get_status",
              "get_files",
              "get_review_comments",
              "get_reviews",
              "get_comments",
            ],
          },
          pullNumber: { type: "integer" },
          ...PAGE_PROPERTIES,
        },
        ["method", "pullNumber"],
      ),
    },
    {
      name: "list_commits",
      summary: "Lists a branch's commits, newest first, optionally by author",
      inputSchema: repositorySchema({
        sha: { type: "string", description: "A branch or commit to list from" },
        author: { type: "string" },
        ...PAGE_PROPERTIES,
      }),
    },
    {
      name: "get_commit",
      summary: "Reads one commit with its changed files and diff",
    },
    {
      name: "list_workflow_runs",
      summary:
        "Lists a repository's GitHub Actions workflow runs, by branch, event or status",
    },
    {
      name: "get_workflow_run",
      summary: "Reads one GitHub Actions workflow run",
    },
    {
      name: "list_workflow_jobs",
      summary: "Lists the jobs of a GitHub Actions workflow run",
    },
    {
      name: "get_job_logs",
      summary:
        "Reads a GitHub Actions job's logs, or those of every failed job of a run",
    },
    {
      name: "issue_write",
      summary:
        "Opens an issue, or changes one's title, body, labels, assignees or state",
    },
    {
      name: "add_issue_comment",
      summary: "Comments on an issue or a pull request",
      inputSchema: repositorySchema(
        { issue_number: { type: "integer" }, body: { type: "string" } },
        ["issue_number", "body"],
      ),
    },
  ],
};

// INVARIANT: every tool here only reads, within the incidents.read and services.read scopes the factory asks for.
export const PAGERDUTY_MCP_SERVER: McpServer = {
  connection: pagerDutyOAuth,
  url: PAGERDUTY_MCP_URL,
  tools: [
    {
      name: "list_incidents",
      summary: "Lists PagerDuty incidents, by status, urgency, service or time",
    },
    {
      name: "get_incident",
      summary: "Reads one PagerDuty incident",
    },
    {
      name: "list_alerts_from_incident",
      summary:
        "Lists the alerts of a PagerDuty incident, with their monitoring tool's details",
    },
    {
      name: "get_alert_from_incident",
      summary: "Reads one alert of a PagerDuty incident",
    },
    {
      name: "list_incident_notes",
      summary: "Lists the notes responders left on a PagerDuty incident",
    },
    {
      name: "get_past_incidents",
      summary: "Finds PagerDuty incidents similar to one from its past",
    },
    {
      name: "get_related_incidents",
      summary: "Finds PagerDuty incidents related to one happening now",
    },
    {
      name: "get_outlier_incident",
      summary:
        "Says whether a PagerDuty incident is unusual for its service, and why",
    },
    {
      name: "list_services",
      summary: "Lists PagerDuty services",
    },
    {
      name: "get_service",
      summary: "Reads one PagerDuty service",
    },
  ],
};

export const SENTRY_SOURCE = "sentry";

export const JIRA_SOURCE = "jira";

export const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]+-\d+$/;
