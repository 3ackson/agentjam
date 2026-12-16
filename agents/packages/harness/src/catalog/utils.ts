import { truncate } from "@agentjam/lib-utils";
import type { IncomingTask, JsonSchema, NetworkTool } from "@agentjam/sdk";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import { z } from "zod";
import { isToolInput } from "../requester/utils.js";
import { IMAGE_MEDIA_TYPES, MAX_IMAGE_BYTES } from "../toolbox/constants.js";
import type { ToolOutput } from "../toolbox/types.js";
import {
  AJV_OPTIONS,
  BM25_LENGTH_WEIGHT,
  BM25_SATURATION,
  DESTRUCTIVE_CALLS_TITLE,
  ENTRY_NAME_SEPARATOR,
  MAX_SAMPLE_CHARS,
  MAX_SUMMARY_CHARS,
  MIN_PREFIX_CHARS,
  NAME_WEIGHT,
  REQUESTED_DESTRUCTIVE_RULE,
  SAMPLE_ROWS,
  SEARCH_STOPWORDS,
  UNATTENDED_DESTRUCTIVE_RULE,
} from "./constants.js";
import type {
  CatalogEntry,
  CatalogHeadline,
  CatalogImage,
  CatalogListing,
  DestructiveCall,
  SearchDocument,
} from "./types.js";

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

const countMatches = (term: string, words: string[]) =>
  words.filter((word) => isWordMatch(term, word)).length;

const listParameterNames = ({ properties }: JsonSchema) =>
  isToolInput(properties) ? Object.keys(properties) : [];

export const toSearchDocument = (entry: CatalogEntry): SearchDocument => {
  const separator = entry.name.indexOf(ENTRY_NAME_SEPARATOR);
  const nameWords = splitWords(entry.name.slice(separator + 1));

  return {
    entry,
    words: [
      ...Array.from({ length: NAME_WEIGHT }, () => nameWords).flat(),
      ...splitWords(entry.summary),
      ...splitWords(entry.description ?? ""),
      ...listParameterNames(entry.inputSchema).flatMap(splitWords),
    ],
    sourceWords: splitWords(entry.name.slice(0, separator)),
  };
};

const computeInverseFrequency = (documents: number, matched: number) =>
  Math.log(1 + (documents - matched + 0.5) / (matched + 0.5));

const computeTermScore = (
  frequency: number,
  weight: number,
  lengthRatio: number,
) =>
  (weight * frequency * (BM25_SATURATION + 1)) /
  (frequency +
    BM25_SATURATION *
      (1 - BM25_LENGTH_WEIGHT + BM25_LENGTH_WEIGHT * lengthRatio));

/**
 * Ranks the documents matching a query by BM25 over their words, best first, ties broken by name.
 *
 * WARNING: every entry of a source shares its name, so matching the source only ranks entries that match on their own.
 *
 * @param query What the model searched for, in its own words.
 * @param documents Every entry the search covers, with the words it matches on.
 * @return The entries matching at least one of the query's words by their own words, best first.
 */
export const rankDocuments = (query: string, documents: SearchDocument[]) => {
  const terms = [...new Set(splitWords(query))];

  const counted = documents.map(({ entry, words, sourceWords }) => ({
    entry,
    length: words.length + sourceWords.length,
    own: terms.map((term) => countMatches(term, words)),
    total: terms.map(
      (term) => countMatches(term, words) + countMatches(term, sourceWords),
    ),
  }));

  const averageLength =
    counted.reduce((sum, { length }) => sum + length, 0) /
    Math.max(counted.length, 1);

  const weights = terms.map((_, index) =>
    computeInverseFrequency(
      counted.length,
      counted.filter(({ total }) => (total[index] ?? 0) > 0).length,
    ),
  );

  return counted
    .flatMap(({ entry, length, own, total }) => {
      if (own.every((frequency) => frequency === 0)) return [];

      const score = total.reduce(
        (sum, frequency, index) =>
          sum +
          computeTermScore(
            frequency,
            weights[index] ?? 0,
            length / averageLength,
          ),
        0,
      );

      return [{ entry, score }];
    })
    .toSorted(
      (first, second) =>
        second.score - first.score ||
        first.entry.name.localeCompare(second.entry.name),
    )
    .map(({ entry }) => entry);
};

export const toHeadline = ({
  name,
  summary,
  destructive,
}: CatalogEntry): CatalogHeadline => ({
  name,
  summary,
  ...(destructive && { destructive }),
});

export const toListing = (entry: CatalogEntry): CatalogListing => ({
  ...toHeadline(entry),
  ...(entry.description && { description: entry.description }),
  inputSchema: entry.inputSchema,
});

export const constructDestructiveRule = ({ scheduleId }: IncomingTask) =>
  scheduleId === undefined
    ? REQUESTED_DESTRUCTIVE_RULE
    : UNATTENDED_DESTRUCTIVE_RULE;

export const renderDestructiveCalls = (calls: DestructiveCall[]) =>
  [
    DESTRUCTIVE_CALLS_TITLE,
    ...calls.map(
      ({ name, input }) => `- ${name} with ${JSON.stringify(input)}`,
    ),
  ].join("\n");

export const toSummary = (text: string) => {
  const [line = ""] = text.trim().split("\n");
  const [sentence = line] = line.split(/(?<=[.!?])\s/);

  return sentence.length <= MAX_SUMMARY_CHARS
    ? sentence
    : `${sentence.slice(0, MAX_SUMMARY_CHARS - 1)}…`;
};

export const countPages = (items: number, size: number) =>
  Math.max(1, Math.ceil(items / size));

export const pickPage = <Item>(items: Item[], page: number, size: number) =>
  items.slice((page - 1) * size, page * size);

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

export const parseInputLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(parseJson);

export const showResult = (value: unknown) =>
  typeof value === "string" ? value : (JSON.stringify(value) ?? "null");

export const toSpillContent = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((row) => JSON.stringify(row)).join("\n") + "\n";
  }

  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
};

export const toFileName = (entry: string, count: number, extension: string) =>
  `${entry.replace(/[^\w.-]+/g, "_")}-${count}.${extension}`;

export const toSpillName = (entry: string, count: number, value: unknown) => {
  const extension = Array.isArray(value)
    ? "jsonl"
    : typeof value === "string"
      ? "txt"
      : "json";

  return toFileName(entry, count, extension);
};

export const findImageExtension = (mimeType: string) =>
  Object.keys(IMAGE_MEDIA_TYPES).find(
    (extension) => IMAGE_MEDIA_TYPES[extension] === mimeType,
  );

export const describeImage = ({ data, mimeType }: CatalogImage) =>
  `[An image, ${mimeType}, ${data.byteLength} bytes, not shown]`;

export const describeSavedImage = (
  path: string,
  { data, mimeType }: CatalogImage,
) =>
  data.byteLength > MAX_IMAGE_BYTES
    ? `[Image saved to ${path}, ${mimeType}, ${data.byteLength} bytes, too large to view.]`
    : `[Image saved to ${path}, ${mimeType}, ${data.byteLength} bytes. View it to look at it.]`;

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
  // WARNING: a field the model may leave out defaults to null when parsed, but strict tool schemas allow no defaults.
  const inputSchema = z.toJSONSchema(schema, {
    override: ({ jsonSchema }) => {
      delete jsonSchema.default;
    },
  });

  if (!isInputSchema(inputSchema)) {
    throw new Error(
      "A network tool's input schema needs every field required and no others",
    );
  }

  return inputSchema;
};
