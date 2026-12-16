export const RUN_SUBAGENTS_TOOL = "runSubagents";

export const HAND_IN_TOOL = "handIn";

export const SUBAGENT_NAME = "subagent";

export const SUBAGENT_CONCURRENCY = 4;

export const MAX_SUBAGENT_PIECES = 8;

export const DEFAULT_SUBAGENT_STEPS = 30;

export const MAX_PIECE_TITLE_CHARS = 80;

export const MAX_HANDED_IN_CHARS = 6_000;

export const WITHHELD_WORKER_TOOLS = [
  RUN_SUBAGENTS_TOOL,
  HAND_IN_TOOL,
  "runSkill",
  "scheduleForRequester",
  "forwardArtifact",
];
