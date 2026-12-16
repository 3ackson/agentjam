import { truncate } from "@agentjam/lib-utils";
import type { JsonSchema, NetworkTool } from "@agentjam/sdk";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import { z } from "zod";
import { isToolInput } from "../requester/utils.js";
import type { ToolOutput } from "../toolbox/types.js";
import {
  AJV_OPTIONS,
  ENTRY_NAME_SEPARATOR,
  MAX_SAMPLE_CHARS,
  MAX_SEARCH_RESULTS,
  MIN_PREFIX_CHARS,
  NAME_MATCH_SCORE,
  SAMPLE_ROWS,
  SEARCH_STOPWORDS,
  SOURCE_MATCH_SCORE,
  SUMMARY_MATCH_SCORE,
} from "./constants.js";
import type { CatalogListing } from "./types.js";

const validators = new WeakMap<JsonSchema, ValidateFunction | undefined>();

const splitWords = (text: string) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 0 && !SEARCH_STOPWORDS.has(word));

const isWordMatch = (term: string, word: string) => {
  const [shorter, longer] =
    term.length <= word.length ? [term, word] : [word, term];

  return (
    shorter === longer ||
    (shorter.length >= MIN_PREFIX_CHARS && longer.startsWith(shorter))
  );
};

const computeWordsScore = (terms: string[], text: string, score: number) => {
  const words = splitWords(text);

  return (
    terms.filter((term) => words.some((word) => isWordMatch(term, word)))
      .length * score
  );
};

const computeMatchScore = (
  terms: string[],
  { name, summary }: CatalogListing,
) => {
  const separator = name.indexOf(ENTRY_NAME_SEPARATOR);
  const source = name.slice(0, separator);
  const entry = name.slice(separator + 1);

  const ownScore =
    computeWordsScore(terms, entry, NAME_MATCH_SCORE) +
    computeWordsScore(terms, summary, SUMMARY_MATCH_SCORE);

  // WARNING: every entry of a source shares its name, so matching the source only ranks entries that match on their own.
  return ownScore > 0
    ? ownScore + computeWordsScore(terms, source, SOURCE_MATCH_SCORE)
    : 0;
};

export const rankListings = (query: string, listings: CatalogListing[]) => {
  const terms = splitWords(query);

  return listings
    .map((listing) => ({ listing, score: computeMatchScore(terms, listing) }))
    .filter(({ score }) => score > 0)
    .toSorted(
      (first, second) =>
        second.score - first.score ||
        first.listing.name.localeCompare(second.listing.name),
    )
    .slice(0, MAX_SEARCH_RESULTS)
    .map(({ listing }) => listing);
};

const compileValidator = (schema: JsonSchema) => {
  const withoutDialect = Object.fromEntries(
    Object.entries(schema).filter(([key]) => key !== "$schema"),
  );

  try {
    return new Ajv2020(AJV_OPTIONS).compile(withoutDialect);
  } catch {
    // WARNING: a schema ajv can't compile validates nothing here, leaving its provider to refuse a bad input.
    return undefined;
  }
};

export const findInputProblems = (schema: JsonSchema, input: unknown) => {
  if (!validators.has(schema)) validators.set(schema, compileValidator(schema));

  const validate = validators.get(schema);

  if (validate === undefined || validate(input)) return [];

  return (validate.errors ?? []).map(
    ({ instancePath, message }) => `${instancePath || "input"} ${message}`,
  );
};

export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

export const showResult = (value: unknown) =>
  typeof value === "string" ? value : (JSON.stringify(value) ?? "null");

export const toSpillContent = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((row) => JSON.stringify(row)).join("\n") + "\n";
  }

  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
};

export const toSpillName = (entry: string, count: number, value: unknown) => {
  const extension = Array.isArray(value)
    ? "jsonl"
    : typeof value === "string"
      ? "txt"
      : "json";

  return `${entry.replace(/[^\w.-]+/g, "_")}-${count}.${extension}`;
};

export const toSpillRows = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;

  return typeof value === "string" ? value.trimEnd().split("\n") : [value];
};

export const sampleRows = (rows: unknown[]) => {
  const picked =
    rows.length <= SAMPLE_ROWS
      ? rows
      : [rows[0], rows[Math.floor(rows.length / 2)], rows.at(-1)];

  return picked.map((row) => truncate(showResult(row), MAX_SAMPLE_CHARS));
};

export const toTextOutput = (message: string): ToolOutput => ({
  message,
  images: [],
});

const isInputSchema = (
  schema: z.core.JSONSchema.BaseSchema,
): schema is NetworkTool["inputSchema"] =>
  schema.type === "object" &&
  schema.additionalProperties === false &&
  Array.isArray(schema.required) &&
  isToolInput(schema.properties);

export const toInputSchema = (
  schema: z.ZodObject,
): NetworkTool["inputSchema"] => {
  const inputSchema = z.toJSONSchema(schema);

  if (!isInputSchema(inputSchema)) {
    throw new Error(
      "A network tool's input schema needs every field required and no others",
    );
  }

  return inputSchema;
};
