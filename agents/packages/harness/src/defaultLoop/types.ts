import type { LanguageModel, ToolSet } from "ai";
import type {
  CatalogFiles,
  CatalogSource,
  CatalogTools,
  SpillWriter,
} from "../catalog/types.js";
import type {
  NetworkAccess,
  RequesterContext,
  RequesterGuard,
  RequesterTools,
} from "../requester/types.js";
import type { SubagentTools } from "../subagents/types.js";
import type { GuardedLoop, ResultFilter } from "../toolbox/types.js";

/** Where the loop's or a worker's own tools work: the directory their writes are held to, and the loop they serve. */
export interface ToolScope {
  /** The worker's own directory, or undefined for the loop's tools, which reach the whole project. */
  directory: string | undefined;
  /** The clock, steps and closing tool of the loop or worker, which the tools' guard points at once time is up. */
  loop: GuardedLoop;
}

/** How a loop's workers work their pieces, each with the loop's tools but those no worker gets. */
export interface DefaultLoopSubagents {
  /** What the agent tells its workers beyond how to work a piece and hand it in. */
  instructions?: string;
  maxSteps?: number;
  /** Where each worker's directory goes, named after its piece, `workers` unless set. */
  directory?: string;
  /** The catalog a worker searches and calls, the loop's unless set. Without any, workers get no searchTools or callTool. */
  sources?: CatalogSource[];
  /** Decides on each requester and network tool call a worker makes, inside the worker's clock, apart from the loop's guard. */
  guard?: RequesterGuard;
  /** The loop's tools no worker gets, beyond runSubagents, scheduleForRequester, ask, askRequester and the closing tool. */
  withhold?: string[];
}

/** Who a loop acts for, its clock, where its catalog comes from, and its own tools, which its workers share. */
export interface DefaultLoopContext
  extends Omit<RequesterContext, "network">, GuardedLoop {
  model: LanguageModel;
  /** Gives the loop and its workers the network tools, which find, message and delegate to other agents, each delegation capped at `maxPriceCents` and all of them together at `maxTotalCents` when set. Off unless set. */
  network?: boolean | Pick<NetworkAccess, "maxPriceCents" | "maxTotalCents">;
  /** Where the catalog comes from. Without any, the loop and its workers get no searchTools or callTool. */
  sources: CatalogSource[];
  spill?: SpillWriter;
  /** The sandbox files callTool reads a batch's inputs from and writes its results to, without which it takes one call at a time. */
  files?: CatalogFiles;
  /** Decides on each requester and network tool call the loop makes, inside its clock, which refuses every call once time is up. */
  guard?: RequesterGuard;
  /** What every string in every result of the loop's and its workers' tools passes through, such as a redaction of the task's secrets. */
  filter?: ResultFilter;
  /** The agent's own tools, built once for the loop and once for each worker, in its own directory and on its own clock. */
  ownTools?: (scope: ToolScope) => ToolSet;
  subagents?: DefaultLoopSubagents;
}

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
/** Every tool a loop reaches: its catalog, absent without sources, its workers, what it does for its requester, and its own. */
export type DefaultLoopTools = Partial<CatalogTools> &
  SubagentTools &
  RequesterTools &
  ToolSet;
