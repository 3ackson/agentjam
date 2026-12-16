export const SEARCH_TOOL_NAME = "searchTools";

export const CALL_TOOL_NAME = "callTool";

export const MAX_SEARCH_RESULTS = 8;

export const MAX_MORE_RESULTS = 20;

export const SOURCE_PAGE_SIZE = 50;

export const BM25_SATURATION = 1.2;

export const BM25_LENGTH_WEIGHT = 0.75;

export const NAME_WEIGHT = 2;

export const MIN_PREFIX_CHARS = 3;

export const MAX_SUMMARY_CHARS = 200;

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

export const BATCH_CONCURRENCY = 4;

export const MAX_BATCH_CALLS = 1_000;

export const SPILL_NOTE =
  "The whole result is in the file, so read it from there rather than calling again.";

export const TRUNCATED_NOTE =
  "The result was cut short, so narrow the call for the rest.";

export const NO_MATCH_NOTE =
  "No tool matches. Search again with other words for what the tool should do.";

export const SEARCH_MODE_ERROR =
  "Error: pass exactly one of query, names or source, leaving the others null.";

export const CALL_MODE_ERROR =
  "Error: pass either input, or both inputsFile and outputFile, leaving the others null.";

export const INPUT_OBJECT_ERROR =
  "Error: input must be a JSON object, such as {}.";

const DESTRUCTIVE_TOOLS =
  "A tool marked destructive may delete or overwrite what it reaches.";

export const REQUESTED_DESTRUCTIVE_RULE =
  `${DESTRUCTIVE_TOOLS} Call one only when the request asks for that or clearly implies it. Otherwise ask ` +
  "your requester before calling it, or skip it and say so in your answer.";

export const UNATTENDED_DESTRUCTIVE_RULE =
  `${DESTRUCTIVE_TOOLS} This run has no requester to ask, since it runs on a schedule or a trigger, so call ` +
  "one only when the request names what it does, and skip any other, saying so in your answer.";

export const DESTRUCTIVE_CALLS_TITLE = "Destructive calls made:";

export const DESTRUCTIVE_REPORT = {
  name: "destructive-calls.md",
  mimeType: "text/markdown",
  key: "destructive-calls",
};

export const AJV_OPTIONS = {
  allErrors: true,
  strict: false,
  validateFormats: false,
};
