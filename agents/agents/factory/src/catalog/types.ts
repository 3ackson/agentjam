import { z } from "zod";
import { timeRangeSchema } from "../investigation/types.js";
import { MAX_LOG_LIMIT } from "../logs/constants.js";
import {
  logSearchInputSchema,
  splunkLogSearchInputSchema,
} from "../logs/types.js";
import { grafanaConfigSchema } from "../telemetry/types.js";

export const alertsInputSchema = z.object({
  since: z.iso
    .datetime({ offset: true })
    .optional()
    .describe("The earliest alert change to list, a day ago unless given"),
});

export const grafanaMetricInputSchema = timeRangeSchema.extend({
  query: z.string().min(1).describe("The PromQL query"),
  prometheusDatasourceUid: grafanaConfigSchema.shape.prometheusDatasourceUid
    .unwrap()
    .describe("The UID of the Prometheus data source to query"),
});

export const splunkLogsInputSchema = splunkLogSearchInputSchema.extend({
  ...timeRangeSchema.shape,
  limit: logSearchInputSchema.shape.limit.default(MAX_LOG_LIMIT),
});
