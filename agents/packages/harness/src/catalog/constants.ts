export const SEARCH_TOOL_NAME = "searchTools";

export const CALL_TOOL_NAME = "callTool";

export const MAX_SEARCH_RESULTS = 8;

export const NAME_MATCH_SCORE = 2;

export const SUMMARY_MATCH_SCORE = 1;

export const SOURCE_MATCH_SCORE = 1;

export const MIN_PREFIX_CHARS = 3;

export const SEARCH_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);

export const ENTRY_NAME_SEPARATOR = ".";

export const MAX_RESULT_CHARS = 8_000;

export const SAMPLE_ROWS = 3;

export const MAX_SAMPLE_CHARS = 400;

export const SPILL_NOTE =
  "The whole result is in the file, so read it from there rather than calling again.";

export const TRUNCATED_NOTE =
  "The result was cut short, so narrow the call for the rest.";

export const UNLOADED_SCHEMA_NOTE =
  "A tool whose inputSchema is null shows it once called, which asks your requester to connect its account " +
  "if they haven't. An input that doesn't match comes back with the schema, so call it with your best guess.";

export const NO_MATCH_NOTE =
  "No tool matches. Search again with other words for what the tool should do.";

export const AJV_OPTIONS = {
  allErrors: true,
  strict: false,
  validateFormats: false,
};
