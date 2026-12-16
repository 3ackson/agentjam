import type { RunMode } from "@agentjam/sdk";
import type { RequesterTools } from "./types.js";

// INVARIANT: each SDK tool a loop acts for its requester with goes by the camelCase name the harness's own tools go by.
export const REQUESTER_TOOL_NAMES: Partial<
  Record<string, keyof RequesterTools>
> = {
  run_skill: "runSkill",
  schedule_for_requester: "scheduleForRequester",
  forward_artifact: "forwardArtifact",
};

export const SCHEDULED_RUN_MODES: RunMode[] = ["cron", "trigger"];

export const FOLLOW_UP_FIELD = "then";

export const FOLLOW_UP_REFUSAL = `Error: scheduleForRequester starts no follow-ups, so call it again without "${FOLLOW_UP_FIELD}".`;

export const EMPTY_INPUT = "{}";
