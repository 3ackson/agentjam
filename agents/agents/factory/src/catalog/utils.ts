import type {
  ApiOperation,
  CatalogCallOptions,
  CatalogEntry,
  CatalogSource,
} from "@agentjam/lib-harness";
import type { IncomingTask } from "@agentjam/sdk";
import { z } from "zod";
import { JIRA_CLOUD_ID_PARAMETER, JIRA_SITE_PATH } from "./constants.js";

export const constructEntry = <Schema extends z.ZodType>(
  name: string,
  summary: string,
  schema: Schema,
  run: (
    input: z.output<Schema>,
    options: CatalogCallOptions,
  ) => Promise<unknown>,
): CatalogEntry => ({
  name,
  summary,
  inputSchema: z.toJSONSchema(schema, { io: "input" }),
  execute: (input, options) => run(schema.parse(input), options),
});

export const withEntries = (
  source: CatalogSource,
  listEntries: (task: IncomingTask) => CatalogEntry[],
): CatalogSource => ({
  ...source,
  entries: async (task) => [
    ...(await source.entries(task)),
    ...listEntries(task),
  ],
});

export const toJiraSiteOperation = (operation: ApiOperation) => ({
  ...operation,
  path: `${JIRA_SITE_PATH}${operation.path}`,
  parameters: [JIRA_CLOUD_ID_PARAMETER, ...operation.parameters],
});

export const sinceOr = (since: string | undefined, lookbackMs: number) =>
  since === undefined ? new Date(Date.now() - lookbackMs) : new Date(since);
