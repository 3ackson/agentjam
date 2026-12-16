import { skillsWith } from "@agentjam/sdk";
import type { LanguageModel } from "ai";

/** What every skill's `consider` and `perform` receive besides the agent. */
export interface AgentContext {
  /** The model `MAIL_MODEL` names, which drives every tool loop and reads each email an extraction reads. */
  model: LanguageModel;
  /** The model `AUTO_DRAFT_MODEL` names, which writes each reply Auto Draft Replies drafts. */
  autoDraftModel: LanguageModel;
}

export const defineSkill = skillsWith<AgentContext>();
