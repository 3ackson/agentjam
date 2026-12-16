import { z } from "zod";
import { timeRangeSchema } from "../investigation/types.js";
import { SITE_PATTERN } from "../jira/constants.js";
import { MAX_LOG_LIMIT } from "../logs/constants.js";
import {
  logSearchInputSchema,
  postHogLogSearchInputSchema,
  splunkLogSearchInputSchema,
} from "../logs/types.js";
import {
  SENTRY_REGIONS,
  UNRESOLVED_ISSUES_QUERY,
} from "../sentry/constants.js";
import { grafanaConfigSchema } from "../telemetry/types.js";
import { ISSUE_KEY_PATTERN } from "./constants.js";

const sentryPlaceSchema = z.object({
  region: z
    .enum(SENTRY_REGIONS)
    .default("us")
    .describe(
      "Where the organization's data is: us for sentry.io, de for de.sentry.io",
    ),
  organization: z
    .string()
    .min(1)
    .describe("The organization's slug, as in its Sentry URL"),
});

export const sentryIssuesInputSchema = sentryPlaceSchema.extend({
  project: z
    .string()
    .min(1)
    .describe("The project's slug, as in its Sentry URL"),
  query: z
    .string()
    .min(1)
    .default(UNRESOLVED_ISSUES_QUERY)
    .describe(`A Sentry issue search, ${UNRESOLVED_ISSUES_QUERY} unless given`),
});

export const sentryIssueInputSchema = sentryPlaceSchema.extend({
  issueId: z
    .string()
    .regex(/^\d+$/)
    .describe("The issue's numeric id, as listIssues gives it"),
});

const jiraSiteSchema = z
  .string()
  .regex(SITE_PATTERN)
  .describe("The Jira Cloud site, such as acme.atlassian.net");

export const jiraSearchInputSchema = z.object({
  site: jiraSiteSchema,
  jql: z
    .string()
    .min(1)
    .describe(
      "A JQL search, such as project = SHOP AND statusCategory != Done",
    ),
});

export const jiraIssueInputSchema = z.object({
  site: jiraSiteSchema,
  key: z
    .string()
    .regex(ISSUE_KEY_PATTERN)
    .describe("The issue's key, such as SHOP-12"),
});

export const alertRuleInputSchema = z.object({
  ruleId: z
    .string()
    .min(1)
    .describe(
      "The id of a Datadog monitor, or the UID of a Grafana alert rule",
    ),
});

export const alertsInputSchema = z.object({
  since: z.iso
    .datetime({ offset: true })
    .optional()
    .describe("The earliest alert change to list, a day ago unless given"),
});

export const metricInputSchema = timeRangeSchema.extend({
  query: z
    .string()
    .min(1)
    .describe("The metric query, in the provider's own language"),
});

export const grafanaMetricInputSchema = metricInputSchema.extend({
  prometheusDatasourceUid: grafanaConfigSchema.shape.prometheusDatasourceUid
    .unwrap()
    .describe("The UID of the Prometheus data source to query"),
});

export const deploysInputSchema = z.object({
  since: z.iso
    .datetime({ offset: true })
    .optional()
    .describe("The earliest deploy to list, a week ago unless given"),
  query: z
    .string()
    .min(1)
    .optional()
    .describe("A Datadog event search narrowing the deploys"),
});

const searchFields = {
  ...timeRangeSchema.shape,
  limit: logSearchInputSchema.shape.limit.default(MAX_LOG_LIMIT),
};

export const datadogLogsInputSchema = logSearchInputSchema.extend(searchFields);

export const splunkLogsInputSchema =
  splunkLogSearchInputSchema.extend(searchFields);

export const postHogLogsInputSchema =
  postHogLogSearchInputSchema.extend(searchFields);

export type LogsInput = z.output<typeof datadogLogsInputSchema>;
