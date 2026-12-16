import type { IncomingTask, JsonSchema } from "@agentjam/sdk";
import type { Tool } from "ai";
import { z } from "zod";
import type { ToolInput } from "../requester/types.js";
import type { ResultFilter, ToolOutput } from "../toolbox/types.js";
import { MAX_SEARCH_RESULTS } from "./constants.js";

export type CatalogSourceKind = "mcp" | "api" | "native";

export interface CatalogCallOptions {
  signal: AbortSignal;
}

/** An image an entry's result holds, such as one an MCP tool returns. */
export interface CatalogImage {
  data: Uint8Array;
  mimeType: string;
}

/**
 * Resolves with the note that takes an image's place in a result: where the image was saved for the loop's `view`
 * tool, or what it is when the loop has no files or `view` can't show its type.
 */
export type ImageRenderer = (image: CatalogImage) => Promise<string>;

export interface CatalogExecuteOptions extends CatalogCallOptions {
  renderImage: ImageRenderer;
}

/** Runs a catalog entry on the host, resolving with what the model sees, as text or a JSON value. */
export type CatalogExecutor = (
  input: ToolInput,
  options: CatalogExecuteOptions,
) => Promise<unknown>;

/** A tool a loop finds with `searchTools` and runs with `callTool`. */
export interface CatalogEntry {
  name: string;
  /** One line saying what the entry does, which every search lists beside its name. */
  summary: string;
  /** What the entry does in full, when it says more than its summary, which searches match and list with its schema. */
  description?: string;
  inputSchema: JsonSchema;
  /** Set on an entry whose call may delete or overwrite what it reaches, which searches tag and each call records. */
  destructive?: boolean;
  execute: CatalogExecutor;
}

/** Where a loop's catalog entries come from, such as an MCP server, an HTTP API or the tools an agent writes itself. */
export interface CatalogSource {
  /** Unique among a loop's sources, and the prefix of its entries' names, as `<source>.<entry>`. */
  name: string;
  kind: CatalogSourceKind;
  // INVARIANT: a source that requires an account lists its entries only once a task searches it by source, names
  // one of its entries or calls one, so no search by query asks the requester for an account.
  /** Set on a source whose listing asks the requester for an account, such as an MCP server listing its tools. */
  requiresAccount?: boolean;
  /** Set on a source that may offer destructive entries, for which `callTool` gives the destructive rule before any search. */
  destructive?: boolean;
  /** Lists the source's entries on a task's first search or call that reaches it, which the task keeps for the rest of its run. */
  entries: (task: IncomingTask) => CatalogEntry[] | Promise<CatalogEntry[]>;
}

/** Writes a result too large to show the model to a file, resolving with the path the loop's tools read it from. */
export type SpillWriter = (name: string, content: string) => Promise<string>;

/** The files of the loop's sandbox, at the paths its tools read and write them by. */
export interface CatalogFiles {
  read: (path: string) => Promise<string>;
  /** Writes a file, resolving with its path as the loop's tools read it. */
  write: (path: string, content: string) => Promise<string>;
  /** Writes bytes, such as an image a result holds, where the loop spills results, resolving with their path as the loop's tools read it. */
  spillBytes: (name: string, data: Uint8Array) => Promise<string>;
}

export interface CatalogContext {
  task: IncomingTask;
  sources: CatalogSource[];
  /** Where results larger than the model should see go, which are cut short without one. */
  spill?: SpillWriter;
  /** Lets `callTool` run a batch of calls from a file of inputs into a file of results. Without it, calls run one at a time. */
  files?: CatalogFiles;
  /** What the inputs of destructive calls pass through before the task's report of them shows them, such as a redaction of its secrets. */
  filter?: ResultFilter;
}

/** A call of a destructive entry, as the catalog records it for the task's result. */
export interface DestructiveCall {
  name: string;
  input: ToolInput;
}

export const searchInputSchema = z.object({
  query: z
    .string()
    .min(1)
    .nullable()
    .default(null)
    .describe(
      "A few words of what the tool should do, such as 'list open issues', to get the best matches",
    ),
  names: z
    .array(z.string())
    .min(1)
    .max(MAX_SEARCH_RESULTS)
    .nullable()
    .default(null)
    .describe(
      "Exact tool names an earlier search listed, to get their input schemas",
    ),
  source: z
    .string()
    .nullable()
    .default(null)
    .describe("A provider's name, to page through every tool it has"),
  page: z
    .int()
    .min(1)
    .nullable()
    .default(null)
    .describe("Which page of a provider's tools to list, the first unless set"),
});

const callNameSchema = z
  .string()
  .describe("The tool's exact name, as searchTools listed it");

const singleInputSchema = z
  .string()
  .describe(
    "The tool's input as a JSON object matching its inputSchema, such as {} when it takes none",
  );

export const callInputSchema = z.object({
  name: callNameSchema,
  input: singleInputSchema,
});

export const batchCallInputSchema = z.object({
  name: callNameSchema,
  input: singleInputSchema.nullable().default(null),
  inputsFile: z
    .string()
    .min(1)
    .nullable()
    .default(null)
    .describe(
      "A JSON Lines file of the sandbox holding one input object per line, to call the tool once per line instead of passing input",
    ),
  outputFile: z
    .string()
    .min(1)
    .nullable()
    .default(null)
    .describe(
      "The file of the sandbox a batch writes one result or error per line to, in its inputs' order",
    ),
});

export type SearchInput = z.infer<typeof searchInputSchema>;

export type CallInput = z.infer<typeof callInputSchema>;

export type BatchCallInput = z.infer<typeof batchCallInputSchema>;

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
/** The two tools a loop reaches its whole catalog through, whose size never grows its prompt. */
export type CatalogTools = {
  searchTools: Tool<unknown, ToolOutput>;
  callTool: Tool<unknown, ToolOutput>;
};

/** What a catalog tool is built from: its input's zod schema, and the work it runs on a matching input. */
export interface CatalogToolSpec<Schema extends z.ZodObject> {
  name: string;
  description: string;
  schema: Schema;
  run: (input: z.infer<Schema>, signal: AbortSignal) => Promise<ToolOutput>;
}

/** An entry as a search names it, in one line. */
export interface CatalogHeadline {
  name: string;
  summary: string;
  destructive?: true;
}

/** An entry as a search lists it in full, with what calling it takes. */
export interface CatalogListing extends CatalogHeadline {
  description?: string;
  inputSchema: JsonSchema;
}

/** An entry with the words a search by query matches it on, its source's apart from its own. */
export interface SearchDocument {
  entry: CatalogEntry;
  words: string[];
  sourceWords: string[];
}

/** What a task keeps of its catalog: each source's entries, named `<source>.<entry>`, and what its calls did. */
export interface CatalogState {
  entries: Map<CatalogSource, Promise<CatalogEntry[]>>;
  spills: number;
  destructiveCalls: DestructiveCall[];
  /** Settles once the latest report of the destructive calls is delivered, so reports land in the order of their calls. */
  reporting: Promise<void>;
}

/** A result written to a file, as the model sees it in place of the result. */
export interface SpilledResult {
  file: string;
  rows: number;
  samples: string[];
  note: string;
}

/** A batch of calls of one entry, from a file of inputs into a file of results. */
export interface BatchRequest {
  name: string;
  inputsFile: string;
  outputFile: string;
}

/** What one call of a batch writes to its results file. */
export type BatchLine = { result: unknown } | { error: string };

/** A batch of calls written to a file, as the model sees it in place of their results. */
export interface BatchSummary {
  calls: number;
  succeeded: number;
  failed: number;
  file: string;
  samples: string[];
  /** The entry's schema, shown once any call failed. */
  inputSchema?: JsonSchema;
}
