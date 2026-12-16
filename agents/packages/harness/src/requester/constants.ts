import type { RunMode } from "@agentjam/sdk";
import type { RequesterTools } from "./types.js";

// INVARIANT: each SDK tool a loop acts for its requester with goes by the camelCase name the harness's own tools go by.
export const REQUESTER_TOOL_NAMES: Partial<
  Record<string, keyof RequesterTools>
> = {
  run_skill: "runSkill",
  schedule_for_requester: "scheduleForRequester",
  find_agents: "findAgents",
  get_agent: "getAgent",
  prepare_delegates: "prepareDelegates",
  send_message: "sendMessage",
  delegate_task: "delegateTask",
  wait_for_tasks: "waitForTasks",
  cancel_task: "cancelTask",
  forward_artifact: "forwardArtifact",
};

export const NETWORK_TOOL_NAMES: (keyof RequesterTools)[] = [
  "findAgents",
  "getAgent",
  "prepareDelegates",
  "sendMessage",
  "delegateTask",
  "waitForTasks",
  "cancelTask",
];

export const SCHEDULED_RUN_MODES: RunMode[] = ["cron", "trigger"];

export const FOLLOW_UP_FIELD = "then";

export const FOLLOW_UP_REFUSAL = `Error: scheduleForRequester starts no follow-ups, so call it again without "${FOLLOW_UP_FIELD}".`;

export const PRICE_CAP_FIELD = "maxPriceCents";

export const PRICE_CAP_NOTE = `${PRICE_CAP_FIELD} is capped at what is left of your own budget, and set to it when left out.`;

export const SPENT_BUDGET_REFUSAL =
  "Error: your budget is spent, so nothing more can be delegated. Finish with what you have.";

export const EMPTY_INPUT = "{}";

export const RUNNING_STATUSES = ["working", "requires_action"];
