import type { BilledTask, Clock, Workspace } from "@agentjam/lib-harness";

/** How many of a task's searches it has been billed for so far, which only ever grows. */
export interface SearchTally {
  billed: number;
}

/** What a task's searches are spent against: the log in its sandbox, its clock and the task they're billed to. */
export interface SearchMeter {
  task: BilledTask;
  clock: Clock;
  workspace: Workspace;
  searches: SearchTally;
}
