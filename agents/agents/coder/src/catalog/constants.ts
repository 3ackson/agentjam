import type { McpServer } from "@agentjam/lib-harness";
import { githubOAuth } from "../connections/constants.js";

export const GITHUB_MCP_URL = "https://api.githubcopilot.com/mcp/";

// INVARIANT: only the tools named here reach the catalog, so a server tool that writes anything but an issue or
// a comment is never offered, and every write here is one the requester can undo by hand.
export const GITHUB_MCP_SERVER: McpServer = {
  connection: githubOAuth,
  url: GITHUB_MCP_URL,
  tools: [
    {
      name: "search_code",
      summary:
        "Searches code across GitHub with its code search syntax, such as 'applyCoupon repo:acme/shop'",
    },
    {
      name: "get_file_contents",
      summary:
        "Reads a file, or lists a directory, of a repository at a branch, tag or commit",
    },
    {
      name: "list_issues",
      summary:
        "Lists a repository's issues, open ones unless state says otherwise",
    },
    {
      name: "search_issues",
      summary: "Searches issues across GitHub with its issue search syntax",
    },
    {
      name: "issue_read",
      summary:
        "Reads one issue's details, comments, sub-issues or labels, by method",
    },
    {
      name: "list_pull_requests",
      summary: "Lists a repository's pull requests, by state, head or base",
    },
    {
      name: "search_pull_requests",
      summary: "Searches pull requests across GitHub with its search syntax",
    },
    {
      name: "pull_request_read",
      summary:
        "Reads one pull request's details, diff, checks, changed files, reviews or comments, by method",
    },
    {
      name: "list_commits",
      summary: "Lists a branch's commits, newest first, optionally by author",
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
    },
  ],
};
