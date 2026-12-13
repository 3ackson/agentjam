import type { ModelFactory } from "@agentjam/lib-models";
import { skillsWith, type ProfileSkill } from "@agentjam/sdk";

/** What every skill's `consider` and `perform` receive besides the agent. */
export interface AgentContext {
  /**
   * Builds the model a task's input chose, which the factory's own steps run on, such as deduplicating
   * reports and reading evidence.
   */
  modelFor: ModelFactory;
  /** Every skill the factory offers, which Handle Request hands requests to. */
  skills: readonly ProfileSkill[];
}

export const defineSkill = skillsWith<AgentContext>();
