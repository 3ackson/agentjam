import type { AllowedRequest, SecretConnection } from "@agentjam/sdk";
import { atlassianConnection } from "@agentjam/sdk/atlassian";
import { datadogConnection } from "@agentjam/sdk/datadog";
import { githubConnection } from "@agentjam/sdk/github";
import { grafanaConnection } from "@agentjam/sdk/grafana";
import { pagerdutyConnection } from "@agentjam/sdk/pagerduty";
import { posthogConnection } from "@agentjam/sdk/posthog";
import { sentryConnection } from "@agentjam/sdk/sentry";
import { splunkConnection } from "@agentjam/sdk/splunk";
import {
  ATLASSIAN_SCOPES,
  GITHUB_SCOPES,
  PAGERDUTY_SCOPES,
  SENTRY_SCOPES,
} from "../auth/constants.js";
import { SPLUNK_SEARCH_PATH } from "../logs/constants.js";
import type { LogProvider } from "../logs/types.js";
import type { TelemetryProvider } from "../telemetry/types.js";

export const githubOAuth = githubConnection({ scopes: GITHUB_SCOPES });

export const atlassianOAuth = atlassianConnection({ scopes: ATLASSIAN_SCOPES });

export const sentryOAuth = sentryConnection({ scopes: SENTRY_SCOPES });

export const pagerDutyOAuth = pagerdutyConnection({ scopes: PAGERDUTY_SCOPES });

// INVARIANT: every request of a provider's API is allowed, so the key's own permissions decide what it reaches.
export const API_REQUESTS: AllowedRequest[] = (
  ["GET", "POST", "PUT", "PATCH", "DELETE"] as const
).map((method) => ({ method, path: "/api/**" }));

const DATADOG_DESCRIPTIONS = {
  apiKey: "An API key named after the factory agent",
  applicationKey:
    "An application key of a service account. Fixing alerts needs monitors_read, events_read, metrics_read, " +
    "manage_integrations and monitor_notification_rules_write, the last two to add the webhook and the " +
    "notification rule routing alerts to it. Searching logs needs logs_read_data. A request reaches " +
    "whatever else the key's permissions allow",
};

export const datadogAlertsConnection = datadogConnection({
  descriptions: DATADOG_DESCRIPTIONS,
  allow: API_REQUESTS,
});

export const datadogLogsConnection = datadogConnection({
  descriptions: DATADOG_DESCRIPTIONS,
  allow: [{ method: "POST", path: "/api/v2/logs/events/search" }],
});

export const grafanaAlertsConnection = grafanaConnection({
  descriptions: {
    token:
      "A service account token. The account needs to read alert rules, alerts and the Prometheus data " +
      "source, and to write contact points and notification policies, which the Editor role allows, " +
      "so the factory can add the webhook contact point and policy routing alerts to it. A request " +
      "reaches whatever else the account's role allows",
  },
  allow: API_REQUESTS,
});

export const splunkLogsConnection = splunkConnection({
  descriptions: {
    token:
      "An authentication token of a user whose role can only search the indexes the factory reads",
  },
  allow: [{ method: "POST", path: SPLUNK_SEARCH_PATH }],
});

export const posthogLogsConnection = posthogConnection({
  descriptions: {
    apiKey:
      "A personal API key limited to the project whose logs the factory reads, with the query:read scope",
  },
  allow: [{ method: "POST", path: "/api/projects/*/logs/query/" }],
});

export const posthogApiConnection = posthogConnection({
  descriptions: {
    apiKey:
      "A personal API key limited to the projects a request reads, with the scopes of what it may do, " +
      "such as query:read, error_tracking:read and logs:read",
  },
  allow: API_REQUESTS,
});

export const ALERT_CONNECTIONS: Record<TelemetryProvider, SecretConnection> = {
  datadog: datadogAlertsConnection,
  grafana: grafanaAlertsConnection,
};

export const LOG_CONNECTIONS: Record<LogProvider, SecretConnection> = {
  splunk: splunkLogsConnection,
  posthog: posthogLogsConnection,
  datadog: datadogLogsConnection,
};
