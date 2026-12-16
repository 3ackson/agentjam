import type {
  Agent,
  IncomingTask,
  JsonSchema,
  RunMode,
  TriggerCard,
} from "@agentjam/sdk";
import type { Tool } from "ai";
import type { ToolOutput } from "../toolbox/types.js";

/** Who a loop acts for: the agent, the task its requester assigned it, and the skills `runSkill` may run. */
export interface RequesterContext {
  agent: Agent;
  task: IncomingTask;
  /** The skills `runSkill` may run, all of the agent's but its default skill and the task's own unless it names fewer. */
  runnableSkills?: string[];
}

/** Runs a requester tool's work, such as against a toolbox's clock. */
export type RequesterGuard = (
  work: () => Promise<ToolOutput>,
) => Promise<ToolOutput>;

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
/** The tools a loop acts for its requester with, each offered only while the task may use it. */
export type RequesterTools = {
  runSkill?: Tool<unknown, ToolOutput>;
  scheduleForRequester?: Tool<unknown, ToolOutput>;
  forwardArtifact?: Tool<unknown, ToolOutput>;
};

/** The arguments a model calls a requester tool with. */
export type ToolInput = Record<string, unknown>;

/** A skill a schedule can run, as the scheduling tool's description lists it. */
export interface SchedulableSkill {
  name: string;
  description: string;
  default?: true;
  runsAs: RunMode[];
  triggers?: TriggerCard[];
  inputSchema?: JsonSchema;
}
