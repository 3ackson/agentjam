/** A change the requester steered a running task with, applied once the work first reads it. */
export interface Change {
  id: string;
  text: string;
  receivedAt: Date;
  appliedAt?: Date;
}

export type ChangeListener = (changes: Change[]) => Promise<void>;

/** Where a task's changes come from before it starts, and what happens to them as they arrive and are applied. */
export interface SteeringOptions {
  /** The changes an earlier attempt at the task received, of which this one replays those it never applied. */
  replayed?: Change[];
  /** Persists every change received so far, so a resumed attempt can replay them. */
  save?: (changes: Change[]) => Promise<unknown>;
  /** Hears each change once it's applied, such as to record it in the task's trace. */
  onApplied?: (change: Change) => void;
}
