import { errorMessage } from "@agentjam/lib-errors";
import { truncate } from "@agentjam/lib-utils";
import type { IncomingTask, JsonSchema, NetworkTool } from "@agentjam/sdk";
import { z } from "zod";
import type { RequesterGuard } from "../requester/types.js";
import { constructGuardedTool, isToolInput } from "../requester/utils.js";
import type { ToolOutput } from "../toolbox/types.js";
import {
  CALL_TOOL_NAME,
  ENTRY_NAME_SEPARATOR,
  MAX_RESULT_CHARS,
  MAX_SEARCH_RESULTS,
  NO_MATCH_NOTE,
  SEARCH_TOOL_NAME,
  SPILL_NOTE,
  TRUNCATED_NOTE,
  UNLOADED_SCHEMA_NOTE,
} from "./constants.js";
import {
  callInputSchema,
  searchInputSchema,
  type CallInput,
  type CatalogCallOptions,
  type CatalogContext,
  type CatalogEntry,
  type CatalogListing,
  type CatalogSource,
  type CatalogState,
  type CatalogTools,
  type CatalogToolSpec,
  type SpilledResult,
} from "./types.js";
import {
  findInputProblems,
  parseJson,
  rankListings,
  sampleRows,
  showResult,
  toInputSchema,
  toSpillContent,
  toSpillName,
  toSpillRows,
  toTextOutput,
} from "./utils.js";

class Services {
  private readonly states = new WeakMap<IncomingTask, CatalogState>();

  public tools(
    context: CatalogContext,
    guard: RequesterGuard = (work) => work(),
  ): CatalogTools {
    const { searchTools, callTool } = this.constructNetworkTools(context);

    return {
      searchTools: constructGuardedTool(searchTools, guard),
      callTool: constructGuardedTool(callTool, guard),
    };
  }

  public networkTools(context: CatalogContext): NetworkTool[] {
    return Object.values(this.constructNetworkTools(context));
  }

  private constructNetworkTools(
    context: CatalogContext,
  ): Record<keyof CatalogTools, NetworkTool> {
    const names = context.sources.map(({ name }) => name);

    if (new Set(names).size !== names.length) {
      throw new Error(
        `Catalog sources need unique names, not ${names.join(", ")}`,
      );
    }

    return {
      searchTools: this.constructNetworkTool(context, {
        name: SEARCH_TOOL_NAME,
        description:
          `Searches the tools you can call with ${CALL_TOOL_NAME}, from ${names.join(", ")}, and returns the ` +
          `${MAX_SEARCH_RESULTS} that best match what you need, with their input schemas. Search before calling one.`,
        schema: searchInputSchema,
        run: ({ query }) => this.search(query, context),
      }),
      callTool: this.constructNetworkTool(context, {
        name: CALL_TOOL_NAME,
        description: `Calls a tool ${SEARCH_TOOL_NAME} found, by its exact name, with an input matching its inputSchema, and returns its result.`,
        schema: callInputSchema,
        run: (input, signal) => this.call(input, context, { signal }),
      }),
    };
  }

  private constructNetworkTool<Schema extends z.ZodObject>(
    context: CatalogContext,
    { name, description, schema, run }: CatalogToolSpec<Schema>,
  ): NetworkTool {
    return {
      name,
      description,
      inputSchema: toInputSchema(schema),
      execute: async (input, options) => {
        const parsed = schema.safeParse(input);

        if (!parsed.success) {
          return { text: `Error: ${z.prettifyError(parsed.error)}`, files: [] };
        }

        const { message } = await run(
          parsed.data,
          options?.signal ?? context.task.signal,
        );

        return { text: message, files: [] };
      },
    };
  }

  private async search(
    query: string,
    context: CatalogContext,
  ): Promise<ToolOutput> {
    const { entries, failures } = await this.listEntries(context);
    const { schemas } = this.getState(context.task);

    const listings = entries.map((entry): CatalogListing => ({
      name: entry.name,
      summary: entry.summary,
      inputSchema:
        "inputSchema" in entry
          ? entry.inputSchema
          : (schemas.get(entry.name) ?? null),
    }));

    const matches = rankListings(query, listings);

    const notes = [
      ...failures,
      ...(matches.length === 0 ? [NO_MATCH_NOTE] : []),
      ...(matches.some(({ inputSchema }) => inputSchema === null)
        ? [UNLOADED_SCHEMA_NOTE]
        : []),
    ];

    return toTextOutput(
      JSON.stringify({
        tools: matches,
        note: notes.length > 0 ? notes.join(" ") : undefined,
      }),
    );
  }

  private async call(
    { name, input }: CallInput,
    context: CatalogContext,
    options: CatalogCallOptions,
  ): Promise<ToolOutput> {
    const { entries } = await this.listEntries(context);
    const entry = entries.find((listed) => listed.name === name);

    if (entry === undefined) {
      return toTextOutput(
        `Error: no tool is named ${name}, so find it with ${SEARCH_TOOL_NAME}.`,
      );
    }

    const parsed = parseJson(input);

    if (!isToolInput(parsed) || Array.isArray(parsed)) {
      return toTextOutput("Error: input must be a JSON object, such as {}.");
    }

    try {
      const schema = await this.getSchema(entry, context.task, options);
      const problems = findInputProblems(schema, parsed);

      if (problems.length > 0) {
        return toTextOutput(
          `Error: the input doesn't match ${name}'s inputSchema: ${problems.join("; ")}.\n` +
            `inputSchema: ${JSON.stringify(schema)}`,
        );
      }

      const result = await entry.execute(parsed, options);

      return toTextOutput(await this.presentResult(name, result, context));
    } catch (error) {
      if (options.signal.aborted) throw error;

      return toTextOutput(`Error: ${errorMessage(error)}`);
    }
  }

  private async listEntries(context: CatalogContext) {
    const listed = await Promise.all(
      context.sources.map(async (source) => {
        try {
          return { entries: await this.loadEntries(source, context.task) };
        } catch (error) {
          return {
            entries: [],
            failure: `Couldn't list ${source.name}'s tools: ${errorMessage(error)}.`,
          };
        }
      }),
    );

    return {
      entries: listed.flatMap(({ entries }) => entries),
      failures: listed.flatMap(({ failure }) =>
        failure === undefined ? [] : [failure],
      ),
    };
  }

  private loadEntries(source: CatalogSource, task: IncomingTask) {
    const { entries } = this.getState(task);
    const cached = entries.get(source);

    if (cached !== undefined) return cached;

    const loading = Promise.resolve(source.entries(task)).then((listed) =>
      listed.map((entry) => ({
        ...entry,
        name: `${source.name}${ENTRY_NAME_SEPARATOR}${entry.name}`,
      })),
    );

    entries.set(source, loading);
    loading.catch(() => entries.delete(source));

    return loading;
  }

  private async getSchema(
    entry: CatalogEntry,
    task: IncomingTask,
    options: CatalogCallOptions,
  ): Promise<JsonSchema> {
    if ("inputSchema" in entry) return entry.inputSchema;

    const { schemas } = this.getState(task);
    const schema = schemas.get(entry.name) ?? (await entry.loadSchema(options));

    schemas.set(entry.name, schema);

    return schema;
  }

  private async presentResult(
    name: string,
    result: unknown,
    { task, spill }: CatalogContext,
  ) {
    const shown = showResult(result);

    if (shown.length <= MAX_RESULT_CHARS) return shown;

    if (spill === undefined) {
      return `${truncate(shown, MAX_RESULT_CHARS)}\n${TRUNCATED_NOTE}`;
    }

    const state = this.getState(task);
    state.spills += 1;

    const file = await spill(
      toSpillName(name, state.spills, result),
      toSpillContent(result),
    );

    const rows = toSpillRows(result);

    const spilled: SpilledResult = {
      file,
      rows: rows.length,
      samples: sampleRows(rows),
      note: SPILL_NOTE,
    };

    return JSON.stringify(spilled);
  }

  private getState(task: IncomingTask) {
    const state = this.states.get(task) ?? {
      entries: new Map(),
      schemas: new Map(),
      spills: 0,
    };

    this.states.set(task, state);

    return state;
  }
}

export const CatalogServices = new Services();
