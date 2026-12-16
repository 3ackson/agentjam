import type { IncomingTask, JsonSchema } from "@agentjam/sdk";
import type { Tool } from "ai";
import { z } from "zod";
import type { ToolInput } from "../requester/types.js";
import type { ToolOutput } from "../toolbox/types.js";

export type CatalogSourceKind = "mcp" | "native";

export interface CatalogCallOptions {
  signal: AbortSignal;
}

/** Runs a catalog entry on the host, resolving with what the model sees, as text or a JSON value. */
export type CatalogExecutor = (
  input: ToolInput,
  options: CatalogCallOptions,
) => Promise<unknown>;

/** Fetches an entry's input schema on its first call, such as from a provider that needs the requester's account. */
export type SchemaLoader = (options: CatalogCallOptions) => Promise<JsonSchema>;

interface CatalogEntryBase {
  name: string;
  /** One line saying what the entry does, which searches match against along with its name. */
  summary: string;
  execute: CatalogExecutor;
}

/** A tool a loop finds with `searchTools` and runs with `callTool`, with its input schema or a way to fetch it. */
export type CatalogEntry = CatalogEntryBase &
  ({ inputSchema: JsonSchema } | { loadSchema: SchemaLoader });

/** Where a loop's catalog entries come from, such as an MCP server or the tools an agent writes itself. */
export interface CatalogSource {
  /** Unique among a loop's sources, and the prefix of its entries' names, as `<source>.<entry>`. */
  name: string;
  kind: CatalogSourceKind;
  // INVARIANT: listing a source's entries never asks the requester for an account, since a search lists them.
  /** Lists the source's entries on a task's first search or call, which the task keeps for the rest of its run. */
  entries: (task: IncomingTask) => CatalogEntry[] | Promise<CatalogEntry[]>;
}

/** Writes a result too large to show the model to a file, resolving with the path the loop's tools read it from. */
export type SpillWriter = (name: string, content: string) => Promise<string>;

export interface CatalogContext {
  task: IncomingTask;
  sources: CatalogSource[];
  /** Where results larger than the model should see go, which are cut short without one. */
  spill?: SpillWriter;
}

export const searchInputSchema = z.object({
  query: z
    .string()
    .min(1)
    .describe(
      "A few words of what the tool should do, such as 'list open issues'",
    ),
});

export const callInputSchema = z.object({
  name: z.string().describe("The tool's exact name, as searchTools listed it"),
  input: z
    .string()
    .describe(
      "The tool's input as a JSON object matching its inputSchema, such as {} when it takes none",
    ),
});

export type SearchInput = z.infer<typeof searchInputSchema>;

export type CallInput = z.infer<typeof callInputSchema>;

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

/** An entry as searches list it, with its schema once it is known. */
export interface CatalogListing {
  name: string;
  summary: string;
  inputSchema: JsonSchema | null;
}

/** What a task keeps of its catalog: each source's entries, named `<source>.<entry>`, and the schemas its calls fetched. */
export interface CatalogState {
  entries: Map<CatalogSource, Promise<CatalogEntry[]>>;
  schemas: Map<string, JsonSchema>;
  spills: number;
}

/** A result written to a file, as the model sees it in place of the result. */
export interface SpilledResult {
  file: string;
  rows: number;
  samples: string[];
  note: string;
}
