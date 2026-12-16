import type { LanguageModel, ToolSet } from "ai";
import type {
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
import type { SubagentPiece, SubagentTools } from "../subagents/types.js";
import type { GuardedLoop, LoopClock, ResultFilter } from "../toolbox/types.js";

/** How a loop's workers work their pieces, beyond the catalog and network tools each of them gets. */
export interface DefaultLoopSubagents {
  /** What the agent tells its workers beyond how to work a piece and hand it in. */
  instructions?: string;
  maxSteps?: number;
  /** The catalog a worker searches and calls, the loop's unless set. Without any, workers get no searchTools or callTool. */
  sources?: CatalogSource[];
  /** Decides on each network tool call a worker makes, inside the worker's clock, apart from the loop's guard. */
  guard?: RequesterGuard;
  /** A worker's own tools for its piece, guarded by `loop`, which holds the worker's own steps. */
  tools?: (piece: SubagentPiece, loop: LoopClock) => ToolSet;
}

/** Who a loop acts for, its clock, and where its catalog comes from. */
export interface DefaultLoopContext
  extends Omit<RequesterContext, "network">, GuardedLoop {
  model: LanguageModel;
  /** Gives the loop and its workers the network tools, which find, message and delegate to other agents, each delegation capped at `maxPriceCents` when set. Off unless set. */
  network?: boolean | Pick<NetworkAccess, "maxPriceCents">;
  /** Where the catalog comes from. Without any, the loop and its workers get no searchTools or callTool. */
  sources: CatalogSource[];
  spill?: SpillWriter;
  /** Decides on each requester and network tool call the loop makes, inside its clock, which refuses every call once time is up. */
  guard?: RequesterGuard;
  /** What every string in every result of the loop's and its workers' tools passes through, such as a redaction of the task's secrets. */
  filter?: ResultFilter;
  subagents?: DefaultLoopSubagents;
}

// WARNING: this is a type alias and not an interface, since only an alias can be spread into what
// `generateText` takes as its `ToolSet`, which is indexed by any string.
/** Every tool a loop reaches beyond its sandbox: its catalog, absent without sources, its workers, and what it does for its requester. */
export type DefaultLoopTools = Partial<CatalogTools> &
  SubagentTools &
  RequesterTools;
