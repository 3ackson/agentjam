import { errorMessage } from "@agentjam/lib-errors";
import { mapWithConcurrency, truncate } from "@agentjam/lib-utils";
import { artifact, type IncomingTask, type NetworkTool } from "@agentjam/sdk";
import { z } from "zod";
import type { RequesterGuard, ToolInput } from "../requester/types.js";
import { constructGuardedTool, isToolInput } from "../requester/utils.js";
import type { ToolOutput } from "../toolbox/types.js";
import { filteredValue } from "../toolbox/utils.js";
import {
  BATCH_CONCURRENCY,
  CALL_MODE_ERROR,
  CALL_TOOL_NAME,
  DESTRUCTIVE_REPORT,
  ENTRY_NAME_SEPARATOR,
  INPUT_OBJECT_ERROR,
  MAX_BATCH_CALLS,
  MAX_MORE_RESULTS,
  MAX_RESULT_CHARS,
  MAX_SAMPLE_CHARS,
  MAX_SEARCH_RESULTS,
  NO_MATCH_NOTE,
  SEARCH_MODE_ERROR,
  SEARCH_TOOL_NAME,
  SOURCE_PAGE_SIZE,
  SPILL_NOTE,
  TRUNCATED_NOTE,
} from "./constants.js";
import {
  batchCallInputSchema,
  callInputSchema,
  searchInputSchema,
  type BatchCallInput,
  type BatchLine,
  type BatchRequest,
  type BatchSummary,
  type CallInput,
  type CatalogCallOptions,
  type CatalogContext,
  type CatalogEntry,
  type CatalogFiles,
  type CatalogImage,
  type CatalogSource,
  type CatalogState,
  type CatalogTools,
  type CatalogToolSpec,
  type DestructiveCall,
  type SearchInput,
  type SpilledResult,
} from "./types.js";
import {
  constructDestructiveRule,
  countPages,
  describeImage,
  describeSavedImage,
  findImageExtension,
  findInputProblems,
  parseInputLines,
  parseJson,
  pickPage,
  rankDocuments,
  renderDestructiveCalls,
  sampleRows,
  showResult,
  toFileName,
  toHeadline,
  toInputSchema,
  toListing,
  toSearchDocument,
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

  public getDestructiveCalls(task: IncomingTask): DestructiveCall[] {
    return [...(this.states.get(task)?.destructiveCalls ?? [])];
  }

  public renderDestructiveCalls(task: IncomingTask) {
    const calls = this.getDestructiveCalls(task);

    return calls.length === 0 ? undefined : renderDestructiveCalls(calls);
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
        description: this.describeSearch(context),
        schema: searchInputSchema,
        run: (input) => this.search(input, context),
      }),
      callTool: this.constructCallTool(context),
    };
  }

  private describeSearch({ sources }: CatalogContext) {
    const gated = sources.filter(({ requiresAccount }) => requiresAccount);

    const gatedNote =
      gated.length === 0
        ? ""
        : ` ${gated.map(({ name }) => name).join(", ")} list their tools only once searched by source or named, ` +
          "which asks your requester to connect the account if they haven't.";

    return (
      `Searches the tools you can call with ${CALL_TOOL_NAME}, from ${sources.map(({ name }) => name).join(", ")}. ` +
      `Pass one of: query, a few words of what you need, for the ${MAX_SEARCH_RESULTS} best matches with their input ` +
      `schemas and the names of up to ${MAX_MORE_RESULTS} more; names, for the input schemas of up to ` +
      `${MAX_SEARCH_RESULTS} tools by name; or source, a provider's name, to page through every tool it has. ` +
      `Search before calling one.${gatedNote}`
    );
  }

  private constructCallTool(context: CatalogContext) {
    const { files, sources, task } = context;

    const rule = sources.some(({ destructive }) => destructive)
      ? ` ${constructDestructiveRule(task)}`
      : "";

    const description = `Calls a tool ${SEARCH_TOOL_NAME} found, by its exact name, with an input matching its inputSchema, and returns its result.${rule}`;

    if (files === undefined) {
      return this.constructNetworkTool(context, {
        name: CALL_TOOL_NAME,
        description,
        schema: callInputSchema,
        run: (input, signal) => this.call(input, context, { signal }),
      });
    }

    return this.constructNetworkTool(context, {
      name: CALL_TOOL_NAME,
      description:
        `${description} To call it many times, write one input per line to a JSON Lines file and pass inputsFile ` +
        `and outputFile instead of input, up to ${MAX_BATCH_CALLS} calls, ${BATCH_CONCURRENCY} at a time.`,
      schema: batchCallInputSchema,
      run: (input, signal) =>
        this.callEither(input, context, files, { signal }),
    });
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
    { query, names, source, page }: SearchInput,
    context: CatalogContext,
  ): Promise<ToolOutput> {
    if (query !== null && names === null && source === null) {
      return this.searchByQuery(query, context);
    }

    if (names !== null && query === null && source === null) {
      return this.searchByNames(names, context);
    }

    if (source !== null && query === null && names === null) {
      return this.searchBySource(source, page ?? 1, context);
    }

    return toTextOutput(SEARCH_MODE_ERROR);
  }

  private async searchByQuery(query: string, context: CatalogContext) {
    const { entries, failures, unopened } =
      await this.listSearchableEntries(context);

    const ranked = rankDocuments(query, entries.map(toSearchDocument));
    const matches = ranked.slice(0, MAX_SEARCH_RESULTS);

    const more = ranked.slice(
      MAX_SEARCH_RESULTS,
      MAX_SEARCH_RESULTS + MAX_MORE_RESULTS,
    );

    const notes = [
      ...failures,
      ...this.listDestructiveNotes(matches, context),
      ...(matches.length === 0 ? [NO_MATCH_NOTE] : []),
      ...(unopened.length === 0
        ? []
        : [
            `Not searched yet: ${unopened.join(", ")}. Search one by source to list its tools, which asks your ` +
              "requester to connect the account if they haven't.",
          ]),
    ];

    return toTextOutput(
      JSON.stringify({
        tools: matches.map(toListing),
        more: more.length === 0 ? undefined : more.map(toHeadline),
        note: notes.length === 0 ? undefined : notes.join(" "),
      }),
    );
  }

  private async searchByNames(names: string[], context: CatalogContext) {
    const found = await Promise.all(
      names.map(async (name) => {
        try {
          return { name, entry: await this.findEntry(name, context) };
        } catch (error) {
          return { name, failure: errorMessage(error) };
        }
      }),
    );

    const entries = found.flatMap(({ entry }) =>
      entry === undefined ? [] : [entry],
    );

    const missing = found.flatMap(({ name, entry, failure }) => {
      if (failure !== undefined) return [`${name}: ${failure}`];

      return entry === undefined ? [`no tool is named ${name}`] : [];
    });

    const notes = [
      ...this.listDestructiveNotes(entries, context),
      ...(missing.length === 0 ? [] : [`Not found: ${missing.join("; ")}.`]),
    ];

    return toTextOutput(
      JSON.stringify({
        tools: entries.map(toListing),
        note: notes.length === 0 ? undefined : notes.join(" "),
      }),
    );
  }

  private async searchBySource(
    name: string,
    page: number,
    context: CatalogContext,
  ) {
    const source = context.sources.find((listed) => listed.name === name);

    if (source === undefined) {
      const known = context.sources.map((listed) => listed.name).join(", ");

      return toTextOutput(
        `Error: no provider is named ${name}. The providers are ${known}.`,
      );
    }

    try {
      const entries = await this.loadEntries(source, context.task);
      const pages = countPages(entries.length, SOURCE_PAGE_SIZE);
      const shown = pickPage(entries, page, SOURCE_PAGE_SIZE);
      const [note] = this.listDestructiveNotes(shown, context);

      return toTextOutput(
        JSON.stringify({ tools: shown.map(toHeadline), page, pages, note }),
      );
    } catch (error) {
      if (context.task.signal.aborted) throw error;

      return toTextOutput(
        `Error: couldn't list ${name}'s tools: ${errorMessage(error)}`,
      );
    }
  }

  private async callEither(
    { name, input, inputsFile, outputFile }: BatchCallInput,
    context: CatalogContext,
    files: CatalogFiles,
    options: CatalogCallOptions,
  ) {
    if (input !== null && inputsFile === null && outputFile === null) {
      return this.call({ name, input }, context, options);
    }

    if (input === null && inputsFile !== null && outputFile !== null) {
      return this.callBatch(
        { name, inputsFile, outputFile },
        context,
        files,
        options,
      );
    }

    return toTextOutput(CALL_MODE_ERROR);
  }

  private async call(
    { name, input }: CallInput,
    context: CatalogContext,
    options: CatalogCallOptions,
  ): Promise<ToolOutput> {
    try {
      const entry = await this.findEntry(name, context);

      if (entry === undefined) return this.refuseUnknownName(name);

      const parsed = parseJson(input);

      if (!isToolInput(parsed) || Array.isArray(parsed)) {
        return toTextOutput(INPUT_OBJECT_ERROR);
      }

      const problems = findInputProblems(entry.inputSchema, parsed);

      if (problems.length > 0) {
        return toTextOutput(
          `Error: the input doesn't match ${name}'s inputSchema: ${problems.join("; ")}.\n` +
            `inputSchema: ${JSON.stringify(entry.inputSchema)}`,
        );
      }

      const result = await this.withReport(entry, context, () =>
        this.runEntry(entry, parsed, context, options),
      );

      return toTextOutput(await this.presentResult(name, result, context));
    } catch (error) {
      if (options.signal.aborted) throw error;

      return toTextOutput(`Error: ${errorMessage(error)}`);
    }
  }

  private async callBatch(
    { name, inputsFile, outputFile }: BatchRequest,
    context: CatalogContext,
    files: CatalogFiles,
    options: CatalogCallOptions,
  ): Promise<ToolOutput> {
    try {
      const entry = await this.findEntry(name, context);

      if (entry === undefined) return this.refuseUnknownName(name);

      const inputs = parseInputLines(await files.read(inputsFile));

      if (inputs.length === 0 || inputs.length > MAX_BATCH_CALLS) {
        return toTextOutput(
          `Error: a batch takes 1 to ${MAX_BATCH_CALLS} inputs, one per line, and ${inputsFile} has ${inputs.length}.`,
        );
      }

      const lines = await this.withReport(entry, context, () =>
        mapWithConcurrency(inputs, BATCH_CONCURRENCY, (input) =>
          this.callLine(entry, input, context, options),
        ),
      );

      const file = await files.write(
        outputFile,
        lines.map((line) => JSON.stringify(line)).join("\n") + "\n",
      );

      return toTextOutput(
        JSON.stringify(this.summarizeBatch(entry, lines, file)),
      );
    } catch (error) {
      if (options.signal.aborted) throw error;

      return toTextOutput(`Error: ${errorMessage(error)}`);
    }
  }

  private async callLine(
    entry: CatalogEntry,
    input: unknown,
    context: CatalogContext,
    options: CatalogCallOptions,
  ): Promise<BatchLine> {
    if (!isToolInput(input) || Array.isArray(input)) {
      return { error: "the line isn't a JSON object" };
    }

    const problems = findInputProblems(entry.inputSchema, input);

    if (problems.length > 0) {
      return {
        error: `the input doesn't match the inputSchema: ${problems.join("; ")}`,
      };
    }

    try {
      return { result: await this.runEntry(entry, input, context, options) };
    } catch (error) {
      if (options.signal.aborted) throw error;

      return { error: errorMessage(error) };
    }
  }

  private summarizeBatch(
    entry: CatalogEntry,
    lines: BatchLine[],
    file: string,
  ): BatchSummary {
    const failed = lines.filter((line) => "error" in line);
    const succeeded = lines.filter((line) => "result" in line);

    return {
      calls: lines.length,
      succeeded: succeeded.length,
      failed: failed.length,
      file,
      samples: [succeeded[0], failed[0]].flatMap((line) =>
        line === undefined
          ? []
          : [truncate(JSON.stringify(line), MAX_SAMPLE_CHARS)],
      ),
      ...(failed.length > 0 && { inputSchema: entry.inputSchema }),
    };
  }

  private refuseUnknownName(name: string) {
    return toTextOutput(
      `Error: no tool is named ${name}, so find it with ${SEARCH_TOOL_NAME}.`,
    );
  }

  private runEntry(
    entry: CatalogEntry,
    input: ToolInput,
    context: CatalogContext,
    options: CatalogCallOptions,
  ) {
    const { task, filter } = context;

    if (entry.destructive) {
      this.getState(task).destructiveCalls.push({
        name: entry.name,
        input:
          filter === undefined
            ? input
            : (filteredValue(input, filter) as ToolInput),
      });
    }

    return entry.execute(input, {
      ...options,
      renderImage: (image) => this.renderImage(entry, image, context),
    });
  }

  private async renderImage(
    entry: CatalogEntry,
    image: CatalogImage,
    { task, files }: CatalogContext,
  ) {
    const extension = findImageExtension(image.mimeType);

    if (files === undefined || extension === undefined) {
      return describeImage(image);
    }

    const state = this.getState(task);
    state.spills += 1;

    const path = await files.spillBytes(
      toFileName(entry.name, state.spills, extension),
      image.data,
    );

    return describeSavedImage(path, image);
  }

  private listDestructiveNotes(
    entries: CatalogEntry[],
    { sources, task }: CatalogContext,
  ) {
    const isRuleShown =
      sources.some(({ destructive }) => destructive) ||
      !entries.some(({ destructive }) => destructive);

    return isRuleShown ? [] : [constructDestructiveRule(task)];
  }

  private async withReport<Result>(
    entry: CatalogEntry,
    { task }: CatalogContext,
    run: () => Promise<Result>,
  ) {
    // INVARIANT: once a destructive call or batch settles, its task's requester has a report of every destructive
    // call the task made, which each later report replaces.
    try {
      return await run();
    } finally {
      if (entry.destructive) await this.reportDestructiveCalls(task);
    }
  }

  private async reportDestructiveCalls(task: IncomingTask) {
    const state = this.getState(task);

    state.reporting = state.reporting.then(() =>
      this.deliverDestructiveReport(task),
    );

    await state.reporting;
  }

  private async deliverDestructiveReport(task: IncomingTask) {
    const report = this.renderDestructiveCalls(task);

    if (report === undefined) return;

    try {
      await task.deliver(artifact(report, DESTRUCTIVE_REPORT));
    } catch (error) {
      console.error(
        `Couldn't deliver the destructive calls of task ${task.id}`,
        error,
      );
    }
  }

  private async findEntry(name: string, { sources, task }: CatalogContext) {
    const source = sources.find((listed) =>
      name.startsWith(`${listed.name}${ENTRY_NAME_SEPARATOR}`),
    );

    if (source === undefined) return undefined;

    const entries = await this.loadEntries(source, task);

    return entries.find((entry) => entry.name === name);
  }

  private async listSearchableEntries({ sources, task }: CatalogContext) {
    const { entries: opened } = this.getState(task);

    const searchable = sources.filter(
      (source) => !source.requiresAccount || opened.has(source),
    );

    const listed = await Promise.all(
      searchable.map(async (source) => {
        try {
          return { entries: await this.loadEntries(source, task) };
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
      unopened: sources
        .filter((source) => !searchable.includes(source))
        .map(({ name }) => name),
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
    const state: CatalogState = this.states.get(task) ?? {
      entries: new Map(),
      spills: 0,
      destructiveCalls: [],
      reporting: Promise.resolve(),
    };

    this.states.set(task, state);

    return state;
  }
}

export const CatalogServices = new Services();
