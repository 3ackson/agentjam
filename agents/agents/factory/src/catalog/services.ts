import {
  McpServices,
  type CatalogEntry,
  type CatalogSource,
} from "@agentjam/lib-harness";
import type { Agent, IncomingTask } from "@agentjam/sdk";
import type { z } from "zod";
import { AlertServices } from "../alerts/services.js";
import { JiraBoardAdapter } from "../boards/adapters/jira.js";
import { DEFAULT_BOARD_STATUSES } from "../boards/constants.js";
import {
  atlassianOAuth,
  grafanaAlertsConnection,
  sentryOAuth,
} from "../connections/constants.js";
import {
  DEFAULT_ALERTS_LOOKBACK_MS,
  DEFAULT_DEPLOYS_LOOKBACK_MS,
  DEFAULT_LOOKBACK_MS,
} from "../investigation/constants.js";
import {
  toAlertRow,
  toDeployRow,
  toErrorEventRow,
  toLogRow,
  toTimeRange,
} from "../investigation/utils.js";
import { JiraServices } from "../jira/services.js";
import { jiraIssueKey } from "../jira/utils.js";
import { LogServices } from "../logs/services.js";
import type { LogChoice } from "../logs/types.js";
import { SentryServices } from "../sentry/services.js";
import { createTelemetryAdapter } from "../telemetry/commands.js";
import {
  grafanaConfigSchema,
  type TelemetryAdapter,
} from "../telemetry/types.js";
import {
  GITHUB_MCP_SERVER,
  JIRA_SOURCE,
  PAGERDUTY_MCP_SERVER,
  SENTRY_SOURCE,
} from "./constants.js";
import {
  alertRuleInputSchema,
  alertsInputSchema,
  datadogLogsInputSchema,
  deploysInputSchema,
  grafanaMetricInputSchema,
  jiraIssueInputSchema,
  jiraSearchInputSchema,
  metricInputSchema,
  postHogLogsInputSchema,
  sentryIssueInputSchema,
  sentryIssuesInputSchema,
  splunkLogsInputSchema,
  type LogsInput,
} from "./types.js";
import { constructEntry, sinceOr, toIssueRow } from "./utils.js";

/**
 * The tools a request's loop reaches through its catalog: GitHub's and PagerDuty's MCP servers, and the factory's
 * own read-only clients of Sentry, Jira and the observability providers. Every entry reads its account only when
 * called, so listing them never asks the requester to connect one.
 */
class Services {
  public sources(agent: Agent): CatalogSource[] {
    return [
      McpServices.source(GITHUB_MCP_SERVER),
      McpServices.source(PAGERDUTY_MCP_SERVER),
      this.sentrySource(),
      this.jiraSource(),
      this.datadogSource(agent),
      this.grafanaSource(),
      this.logSource(agent, "splunk", splunkLogsInputSchema, ({ index }) => ({
        provider: "splunk",
        index,
      })),
      this.logSource(
        agent,
        "posthog",
        postHogLogsInputSchema,
        ({ projectId }) => ({ provider: "posthog", projectId }),
      ),
    ];
  }

  private sentrySource(): CatalogSource {
    return {
      name: SENTRY_SOURCE,
      kind: "native",
      entries: (task) => {
        const token = () => task.credentials(sentryOAuth);

        return [
          constructEntry(
            "listIssues",
            "Lists up to 1,000 issues of a Sentry project a search matches, the unresolved ones unless the query " +
              "says otherwise, with each one's id, short id, title, culprit, level, event count and link",
            sentryIssuesInputSchema,
            async (query, { signal }) =>
              (
                await SentryServices.listIssues(await token(), query, signal)
              ).map(toIssueRow),
          ),
          constructEntry(
            "getIssue",
            "Reads one Sentry issue: its title, culprit, level, how often it was seen, and the stack trace of its " +
              "latest event",
            sentryIssueInputSchema,
            async (reference) =>
              SentryServices.loadError(await token(), reference),
          ),
          constructEntry(
            "listIssueEvents",
            "Lists up to 10,000 events of one Sentry issue, with each one's time, release, environment and tags",
            sentryIssueInputSchema,
            async (reference, { signal }) => {
              const { errorEvents } = SentryServices.evidenceSources(
                await token(),
                reference,
              );

              const { events } = await errorEvents.listEvents(signal);

              return events.map(toErrorEventRow);
            },
          ),
        ];
      },
    };
  }

  private jiraSource(): CatalogSource {
    return {
      name: JIRA_SOURCE,
      kind: "native",
      entries: (task) => {
        const connect = async (site: string) => {
          const token = await task.credentials(atlassianOAuth);

          return { token, site: await JiraServices.resolveSite(token, site) };
        };

        return [
          constructEntry(
            "searchIssues",
            "Searches a Jira site's issues with JQL, returning up to 500 with each one's key, summary and link",
            jiraSearchInputSchema,
            async ({ site, jql }) => {
              const connected = await connect(site);

              return JiraServices.searchIssues(
                connected.token,
                connected.site,
                jql,
              );
            },
          ),
          constructEntry(
            "getIssue",
            "Reads one Jira issue: its summary, description, whether it is open, and its comments",
            jiraIssueInputSchema,
            async ({ site, key }) => {
              const connected = await connect(site);

              const board = new JiraBoardAdapter(
                connected.token,
                connected.site,
                DEFAULT_BOARD_STATUSES,
              );

              return board.getIssue(jiraIssueKey({ site, key }));
            },
          ),
        ];
      },
    };
  }

  private datadogSource(agent: Agent): CatalogSource {
    return {
      name: "datadog",
      kind: "native",
      entries: (task) => {
        const telemetry = () => AlertServices.datadogTelemetry(task);

        return [
          ...this.alertEntries(
            "getMonitor",
            "Reads a Datadog monitor: its query, state, severity and message",
            telemetry,
          ),
          constructEntry(
            "queryMetric",
            "Reads every point of a Datadog metric query's series, over the last hour unless given a range",
            metricInputSchema,
            async ({ query, ...range }) =>
              (await telemetry()).queryMetric({
                query,
                ...toTimeRange(range, DEFAULT_LOOKBACK_MS),
              }),
          ),
          constructEntry(
            "listDeploys",
            "Lists the deploys Datadog's event stream recorded, over the last week unless given a time",
            deploysInputSchema,
            async ({ since, query }) =>
              (
                await (
                  await telemetry()
                ).listDeploys(
                  sinceOr(since, DEFAULT_DEPLOYS_LOOKBACK_MS),
                  query,
                )
              ).map(toDeployRow),
          ),
          this.logEntry(agent, task, "datadog", datadogLogsInputSchema, () => ({
            provider: "datadog",
          })),
        ];
      },
    };
  }

  private grafanaSource(): CatalogSource {
    return {
      name: "grafana",
      kind: "native",
      entries: (task) => {
        const telemetry = async (prometheusDatasourceUid?: string) => {
          const { baseUrl } = await task.connectionConfig(
            grafanaAlertsConnection,
          );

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
          ...this.alertEntries(
            "getAlertRule",
            "Reads a Grafana alert rule: its query, labels and annotations",
            () => telemetry(),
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
      },
    };
  }

  private alertEntries(
    ruleEntry: string,
    ruleSummary: string,
    telemetry: () => Promise<TelemetryAdapter>,
  ): CatalogEntry[] {
    return [
      constructEntry(
        ruleEntry,
        ruleSummary,
        alertRuleInputSchema,
        async ({ ruleId }) =>
          toAlertRow(await (await telemetry()).getAlert(ruleId)),
      ),
      constructEntry(
        "listAlerts",
        "Lists every alert that started or stopped firing since a time, a day ago unless given",
        alertsInputSchema,
        async ({ since }) =>
          (
            await (
              await telemetry()
            ).listAlerts(sinceOr(since, DEFAULT_ALERTS_LOOKBACK_MS))
          ).map(toAlertRow),
      ),
    ];
  }

  private logSource<Schema extends z.ZodType<LogsInput>>(
    agent: Agent,
    name: LogChoice["provider"],
    schema: Schema,
    choiceOf: (input: z.output<Schema>) => LogChoice,
  ): CatalogSource {
    return {
      name,
      kind: "native",
      entries: (task) => [this.logEntry(agent, task, name, schema, choiceOf)],
    };
  }

  private logEntry<Schema extends z.ZodType<LogsInput>>(
    agent: Agent,
    task: IncomingTask,
    provider: LogChoice["provider"],
    schema: Schema,
    choiceOf: (input: z.output<Schema>) => LogChoice,
  ): CatalogEntry {
    return constructEntry(
      "searchLogs",
      `Searches the ${provider} logs in its own query language, returning up to 1,000 of the newest that match, ` +
        "over the last hour unless given a range",
      schema,
      async (input) => {
        const { query, traceId, from, to, limit } = input;
        const choice = choiceOf(input);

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
    );
  }
}

export const CatalogSourceServices = new Services();
