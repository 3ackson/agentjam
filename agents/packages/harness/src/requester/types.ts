import type {
  Agent,
  IncomingTask,
  JsonSchema,
  RunMode,
  TriggerCard,
} from "@agentjam/sdk";
import type { Tool } from "ai";
import type { Clock } from "../clock/types.js";
import type { ToolOutput } from "../toolbox/types.js";

/** Who a loop acts for: the agent, the task its requester assigned it, and the skills `runSkill` may run. */
export interface RequesterContext {
  agent: Agent;
  task: IncomingTask;
  /** The skills `runSkill` may run, all of the agent's but its default skill and the task's own unless it names fewer. */
  runnableSkills?: string[];
  /** Opts the loop into the SDK's network tools, which find, message and delegate to other agents. Off unless set. */
  network?: NetworkAccess;
}

/** What a loop's network tools need: the clock whose cost ceiling caps each task it delegates, unless `maxPriceCents` does. */
export interface NetworkAccess {
  clock: Clock;
  /** The most each delegated task may cost, in cents, in place of what is left of the clock's budget. */
  maxPriceCents?: number;
  /** The most every task the task delegates may cost together, in cents, which each delegation reserves its price cap from until its charge is known. */
  maxTotalCents?: number;
}

/** A task `delegateTask` or `waitForTasks` reported, and whether it ended, after which its charge is known. */
export interface ReportedTask {
  taskId: string;
  ended: boolean;
}

// INVARIANT: reservedCents is the charges of the settled delegations plus the price caps of the rest, which
// capsByTask holds by task until each charge is known.
export interface SpendLedger {
  reservedCents: number;
  capsByTask: Map<string, number>;
}

/** A requester tool call a guard decides on, under the harness's name for the tool. */
export interface RequesterCall {
  name: keyof RequesterTools;
  input: unknown;
}

/** Runs a tool's work, such as against a toolbox's clock, and may answer a requester tool's `call` without running it. */
export type RequesterGuard = (
  work: () => Promise<ToolOutput>,
  call?: RequesterCall,
) => Promise<ToolOutput>;

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
/** The tools a loop acts for its requester with, each offered only while the task may use it. */
export type RequesterTools = {
  runSkill?: Tool<unknown, ToolOutput>;
  scheduleForRequester?: Tool<unknown, ToolOutput>;
  findAgents?: Tool<unknown, ToolOutput>;
  getAgent?: Tool<unknown, ToolOutput>;
  prepareDelegates?: Tool<unknown, ToolOutput>;
  sendMessage?: Tool<unknown, ToolOutput>;
  delegateTask?: Tool<unknown, ToolOutput>;
  waitForTasks?: Tool<unknown, ToolOutput>;
  cancelTask?: Tool<unknown, ToolOutput>;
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
