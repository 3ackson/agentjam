import {
  ApiServices,
  McpServices,
  type CatalogEntry,
  type CatalogSource,
  type FetchApiSource,
} from "@agentjam/lib-harness";
import type { Agent, IncomingTask, SecretConnection } from "@agentjam/sdk";
import {
  atlassianOAuth,
  datadogAlertsConnection,
  grafanaAlertsConnection,
  posthogApiConnection,
  sentryOAuth,
} from "../connections/constants.js";
import {
  DEFAULT_ALERTS_LOOKBACK_MS,
  DEFAULT_LOOKBACK_MS,
} from "../investigation/constants.js";
import { toAlertRow, toLogRow, toTimeRange } from "../investigation/utils.js";
import { ATLASSIAN_API_URL } from "../jira/constants.js";
import { LogServices } from "../logs/services.js";
import { postHogConfigSchema, type LogChoice } from "../logs/types.js";
import { createTelemetryAdapter } from "../telemetry/commands.js";
import {
  datadogConfigSchema,
  grafanaConfigSchema,
} from "../telemetry/types.js";
import { datadogApiUrl, grafanaUrl } from "../telemetry/utils.js";
import {
  ACCESSIBLE_RESOURCES_OPERATION,
  GITHUB_MCP_SERVER,
  GRAFANA_API_PATH,
  PAGERDUTY_MCP_SERVER,
  POSTHOG_QUERY_OPERATION,
  SENTRY_API_URL,
} from "./constants.js";
import { DATADOG_V1_OPERATIONS } from "./operations/datadogV1.js";
import { DATADOG_V2_OPERATIONS } from "./operations/datadogV2.js";
import { GRAFANA_OPERATIONS } from "./operations/grafana.js";
import { JIRA_OPERATIONS } from "./operations/jira.js";
import { POSTHOG_OPERATIONS } from "./operations/posthog.js";
import { SENTRY_OPERATIONS } from "./operations/sentry.js";
import {
  alertsInputSchema,
  grafanaMetricInputSchema,
  splunkLogsInputSchema,
} from "./types.js";
import {
  constructEntry,
  sinceOr,
  toJiraSiteOperation,
  withEntries,
} from "./utils.js";

/**
 * The tools a request's loop reaches through its catalog: GitHub's and PagerDuty's MCP servers, the APIs of Sentry,
 * Jira, Datadog, Grafana and PostHog from their official specs, and the factory's own clients of what no spec
 * covers. Every entry reads its account only when called, and only the MCP servers list theirs with an account.
 */
class Services {
  /**
   * The catalog's sources, each named for its provider, which a request's loop and its workers search and call.
   *
   * @param agent The connected factory agent, which proposes the Search Logs skills the native log entries run.
   * @return GitHub's and PagerDuty's MCP sources, the providers' API sources and the native sources.
   */
  public sources(agent: Agent): CatalogSource[] {
    return [
      McpServices.source(GITHUB_MCP_SERVER),
      McpServices.source(PAGERDUTY_MCP_SERVER),
      ApiServices.source({
        name: "sentry",
        connection: sentryOAuth,
        baseUrl: SENTRY_API_URL,
        operations: SENTRY_OPERATIONS,
      }),
      ApiServices.source({
        name: "jira",
        connection: atlassianOAuth,
        baseUrl: ATLASSIAN_API_URL,
        operations: [
          ACCESSIBLE_RESOURCES_OPERATION,
          ...JIRA_OPERATIONS.map(toJiraSiteOperation),
        ],
      }),
      ApiServices.source(
        this.secretApi(
          "datadog",
          datadogAlertsConnection,
          [...DATADOG_V1_OPERATIONS, ...DATADOG_V2_OPERATIONS],
          (config) => datadogApiUrl(datadogConfigSchema.parse(config), "/"),
        ),
      ),
      withEntries(
        ApiServices.source(
          this.secretApi(
            "grafana",
            grafanaAlertsConnection,
            GRAFANA_OPERATIONS,
            ({ baseUrl }) =>
              grafanaUrl(
                grafanaConfigSchema.parse({ url: baseUrl }),
                GRAFANA_API_PATH,
              ),
          ),
        ),
        (task) => this.grafanaEntries(task),
      ),
      ApiServices.source(
        this.secretApi(
          "posthog",
          posthogApiConnection,
          [POSTHOG_QUERY_OPERATION, ...POSTHOG_OPERATIONS],
          ({ baseUrl }) =>
            new URL(postHogConfigSchema.shape.host.parse(baseUrl)),
        ),
      ),
      this.splunkSource(agent),
    ];
  }

  private secretApi(
    name: string,
    connection: SecretConnection,
    operations: FetchApiSource["operations"],
    constructBaseUrl: (config: Record<string, string>) => URL,
  ): FetchApiSource {
    return {
      name,
      operations,
      baseUrl: async (task) =>
        constructBaseUrl(await task.connectionConfig(connection)).href,
      fetch: (task) => task.connectionFetch(connection),
    };
  }

  private grafanaEntries(task: IncomingTask): CatalogEntry[] {
    const telemetry = async (prometheusDatasourceUid?: string) => {
      const { baseUrl } = await task.connectionConfig(grafanaAlertsConnection);

      return createTelemetryAdapter({
        provider: "grafana",
        fetch: task.connectionFetch(grafanaAlertsConnection),
        config: grafanaConfigSchema.parse({
          url: baseUrl,
          prometheusDatasourceUid,
        }),
      });
    };

    return [
      constructEntry(
        "listAlerts",
        "Lists every Grafana alert that started or stopped firing since a time, a day ago unless given",
        alertsInputSchema,
        async ({ since }) =>
          (
            await (
              await telemetry()
            ).listAlerts(sinceOr(since, DEFAULT_ALERTS_LOOKBACK_MS))
          ).map(toAlertRow),
      ),
      constructEntry(
        "queryMetric",
        "Reads every point of a PromQL query's series from a Grafana Prometheus data source, over the last " +
          "hour unless given a range",
        grafanaMetricInputSchema,
        async ({ query, prometheusDatasourceUid, ...range }) =>
          (await telemetry(prometheusDatasourceUid)).queryMetric({
            query,
            ...toTimeRange(range, DEFAULT_LOOKBACK_MS),
          }),
      ),
    ];
  }

  private splunkSource(agent: Agent): CatalogSource {
    return {
      name: "splunk",
      kind: "native",
      entries: (task) => [
        constructEntry(
          "searchLogs",
          "Searches the Splunk logs in its own query language, returning up to 1,000 of the newest that " +
            "match, over the last hour unless given a range",
          splunkLogsInputSchema,
          async ({ query, traceId, from, to, limit, index }) => {
            const choice: LogChoice = { provider: "splunk", index };

            await task.prepare(LogServices.searchDelegates(choice));

            const records = await LogServices.delegatedAdapter(
              agent,
              task,
              choice,
            ).search({
              query,
              traceId,
              limit,
              ...toTimeRange({ from, to }, DEFAULT_LOOKBACK_MS),
            });

            return records.map(toLogRow);
          },
        ),
      ],
    };
  }
}

export const CatalogSourceServices = new Services();
