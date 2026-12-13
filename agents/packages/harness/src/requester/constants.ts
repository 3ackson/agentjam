import type { RunMode } from "@agentjam/sdk";
import type { RequesterTools } from "./types.js";

// INVARIANT: each of the SDK's open skill tools goes by the camelCase name the harness's own tools go by.
export const REQUESTER_TOOL_NAMES: Partial<
  Record<string, keyof RequesterTools>
> = {
  run_skill: "runSkill",
  schedule_for_requester: "scheduleForRequester",
};

export const SCHEDULED_RUN_MODES: RunMode[] = ["cron", "trigger"];
