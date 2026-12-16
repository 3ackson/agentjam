import type { McpTool } from "@agentjam/lib-harness";

export const GITHUB_API_URL = "https://api.github.com";

export const GITHUB_API_VERSION = "2022-11-28";

export const MERGED_PR_TRIGGER_NAME = "pull_request_merged";

export const PULL_REQUEST_FILES_PAGE_SIZE = 100;

export const MAX_CHANGED_FILES = 50;

export const MAX_PATCH_CHARS = 4_000;

export const DEPLOYMENT_TIMEOUT_MS = 30 * 60 * 1000;

export const DEPLOYMENT_POLL_INTERVAL_MS = 30 * 1000;

export const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;

export const GITHUB_MCP_URL = "https://api.githubcopilot.com/mcp/";

// INVARIANT: every tool here only reads, so nothing the catalog reaches through GitHub changes a repository.
export const GITHUB_MCP_TOOLS: McpTool[] = [
  {
    name: "search_code",
    summary:
      "Searches code across GitHub repositories with GitHub's code search syntax",
  },
  {
    name: "get_file_contents",
    summary:
      "Reads a file, or lists a directory, of a repository at a branch, tag or commit",
  },
  {
    name: "list_branches",
    summary: "Lists a repository's branches",
  },
  {
    name: "list_commits",
    summary:
      "Lists a repository's commits on a branch, newest first, optionally by author",
  },
  {
    name: "get_commit",
    summary:
      "Reads one commit with its message and the diff of each file it changed",
  },
  {
    name: "list_issues",
    summary: "Lists a repository's issues, filtered by state, labels or date",
  },
  {
    name: "search_issues",
    summary:
      "Searches issues across repositories with GitHub's issue search syntax",
  },
  {
    name: "issue_read",
    summary: "Reads one issue, its comments, its labels or its sub-issues",
  },
  {
    name: "list_pull_requests",
    summary:
      "Lists a repository's pull requests, filtered by state, base or head branch",
  },
  {
    name: "search_pull_requests",
    summary:
      "Searches pull requests across repositories with GitHub's search syntax",
  },
  {
    name: "pull_request_read",
    summary:
      "Reads one pull request: its details, diff, changed files, reviews, comments or checks",
  },
  {
    name: "list_code_scanning_alerts",
    summary:
      "Lists a repository's code scanning security alerts, such as CodeQL's, by state and severity",
  },
  {
    name: "get_code_scanning_alert",
    summary:
      "Reads one code scanning security alert with where in the code it points",
  },
  {
    name: "list_dependabot_alerts",
    summary:
      "Lists a repository's Dependabot alerts on vulnerable dependencies, by state and severity",
  },
  {
    name: "get_dependabot_alert",
    summary:
      "Reads one Dependabot alert with the advisory and the vulnerable dependency",
  },
];
