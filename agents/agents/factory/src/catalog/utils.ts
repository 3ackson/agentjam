import type { CatalogCallOptions, CatalogEntry } from "@agentjam/lib-harness";
import { z } from "zod";
import type { SentryIssue } from "../sentry/types.js";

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

export const sinceOr = (since: string | undefined, lookbackMs: number) =>
  since === undefined ? new Date(Date.now() - lookbackMs) : new Date(since);

export const toIssueRow = ({
  id,
  shortId,
  title,
  culprit,
  level,
  count,
  firstSeen,
  lastSeen,
  permalink,
}: SentryIssue) => ({
  id,
  shortId,
  title,
  culprit,
  level,
  count,
  firstSeen,
  lastSeen,
  permalink,
});
