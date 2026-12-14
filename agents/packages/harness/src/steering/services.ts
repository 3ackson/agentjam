import { errorMessage } from "@agentjam/lib-errors";
import {
  AgentDeclinedError,
  MessagesNotAcceptedError,
  type Agent,
  type IncomingMessage,
  type IncomingTask,
  type ReplyOutput,
  type TaskInbox,
} from "@agentjam/sdk";
import { MAX_STEERING_ROUNDS, STEERING_POLL_INTERVAL_MS } from "./constants.js";
import type { Change, ChangeListener, SteeringOptions } from "./types.js";
import { constructChange, countChanges, isApplied } from "./utils.js";

/**
 * The changes a requester steers one running task with: polls the task's inbox, persists every
 * change through the options' `save` so a resumed attempt replays the unapplied ones, and hands
 * each pending change out once, to a listener while one listens or to whoever takes it.
 */
// INVARIANT: a change in `handed` is unapplied, and was handed out but not yet applied or released.
export class Steering {
  private readonly handed = new Set<Change>();
  private readonly received: Change[];
  private readonly inbox: TaskInbox;
  private listener: ChangeListener | undefined;
  private polled: Promise<void> = Promise.resolve();
  private roundsLeft = MAX_STEERING_ROUNDS;
  private readonly timer: NodeJS.Timeout;

  public constructor(
    private readonly task: IncomingTask,
    private readonly options: SteeringOptions = {},
  ) {
    this.inbox = task.openInbox();
    this.received = (options.replayed ?? []).map((change) => ({ ...change }));

    this.timer = setInterval(
      () => void this.refresh(),
      STEERING_POLL_INTERVAL_MS,
    );
  }

  public get changes(): Change[] {
    return [...this.received];
  }

  public isPending() {
    const arrived = this.receive();

    if (arrived.length > 0) void this.enqueue(() => this.settle(arrived));

    return this.getUnhanded().length > 0;
  }

  public async hasPending() {
    await this.refresh();

    return this.getUnhanded().length > 0;
  }

  public async takePending() {
    await this.refresh();

    const pending = this.getUnhanded();

    for (const change of pending) this.handed.add(change);

    return pending;
  }

  public release(changes: Change[]) {
    for (const change of changes) this.handed.delete(change);
  }

  public async markApplied(changes: Change[]) {
    const applied = changes.filter((change) => !isApplied(change));

    if (applied.length === 0) return;

    const appliedAt = new Date();

    for (const change of applied) {
      change.appliedAt = appliedAt;
      this.handed.delete(change);
      this.options.onApplied?.(change);
    }

    await this.save();
  }

  public claimRound() {
    if (this.roundsLeft === 0) return false;

    this.roundsLeft--;

    return true;
  }

  public listen(listener: ChangeListener | undefined) {
    this.listener = listener;

    return this.enqueue(async () => {
      await this.settle(this.receive());
      await this.hand(this.getUnhanded());
    });
  }

  public async save() {
    await this.options.save?.(this.received);
  }

  public async stop() {
    clearInterval(this.timer);
    this.listener = undefined;
    await this.refresh();
  }

  private refresh() {
    return this.enqueue(() => this.settle(this.receive()));
  }

  private enqueue(work: () => Promise<void>) {
    this.polled = this.polled.then(work).catch((error: unknown) => {
      console.error(
        `Couldn't take the changes to task ${this.task.id}:`,
        errorMessage(error),
      );
    });

    return this.polled;
  }

  private receive() {
    const arrived = this.inbox.take().map(constructChange);

    this.received.push(...arrived);

    return arrived;
  }

  private async settle(arrived: Change[]) {
    if (arrived.length === 0) return;

    await this.save();
    await this.hand(arrived);
  }

  private async hand(changes: Change[]) {
    const pending = changes.filter((change) => !this.handed.has(change));

    if (!this.listener || pending.length === 0) return;

    for (const change of pending) this.handed.add(change);

    try {
      await this.listener(pending);
    } catch (error) {
      this.release(pending);

      console.error(
        `Couldn't pass ${pending.length} changes to task ${this.task.id}'s work:`,
        errorMessage(error),
      );
    }
  }

  private getUnhanded() {
    return this.received.filter(
      (change) => !isApplied(change) && !this.handed.has(change),
    );
  }
}

/**
 * Opens and finds the steering of the tasks this session runs, and declines every steering message
 * that reaches a task before it opens its inbox or after it closes it.
 */
class Services {
  private readonly open = new WeakMap<IncomingTask, Steering>();

  public start(task: IncomingTask, options: SteeringOptions = {}) {
    const steering = new Steering(task, options);

    this.open.set(task, steering);

    return steering;
  }

  public find(task: IncomingTask) {
    return this.open.get(task);
  }

  public async end(task: IncomingTask) {
    await this.open.get(task)?.stop();
    this.open.delete(task);
  }

  public async during<Result>(
    task: IncomingTask,
    options: SteeringOptions,
    work: (steering: Steering) => Promise<Result>,
  ) {
    const enclosing = this.find(task);

    if (enclosing) return work(enclosing);

    const steering = this.start(task, options);

    try {
      return await work(steering);
    } finally {
      await this.end(task);
      await this.reportUnapplied(task, steering.changes);
    }
  }

  public async *streamDuring<Part>(
    task: IncomingTask,
    options: SteeringOptions,
    work: (steering: Steering) => AsyncIterable<Part>,
  ): AsyncGenerator<Part> {
    const enclosing = this.find(task);

    if (enclosing) {
      yield* work(enclosing);

      return;
    }

    const steering = this.start(task, options);

    try {
      yield* work(steering);
    } finally {
      await this.end(task);
      await this.reportUnapplied(task, steering.changes);
    }
  }

  public onMessage(
    otherwise?: (message: IncomingMessage, agent: Agent) => ReplyOutput,
  ) {
    return (message: IncomingMessage, agent: Agent): ReplyOutput => {
      if (message.taskId !== undefined && message.steer) {
        throw new AgentDeclinedError(
          `Task ${message.taskId} isn't taking changes right now, since it hasn't started its work yet or has ` +
            "already finished it. Send the change again shortly, or propose a follow-up once the task ends.",
        );
      }

      if (otherwise) return otherwise(message, agent);

      throw new MessagesNotAcceptedError(agent.name);
    };
  }

  private async reportUnapplied(task: IncomingTask, changes: Change[]) {
    const unapplied = changes.filter((change) => !isApplied(change));

    if (unapplied.length === 0 || task.signal.aborted) return;

    await task
      .update(
        `${countChanges(unapplied)} arrived too late to apply, so this task didn't make ` +
          `${unapplied.length === 1 ? "it" : "them"}: ${unapplied.map(({ text }) => JSON.stringify(text)).join(", ")}. ` +
          "Propose a follow-up with what's still wanted.",
      )
      .catch((error: unknown) => {
        console.error(
          `Couldn't report task ${task.id}'s unapplied changes:`,
          errorMessage(error),
        );
      });
  }
}

export const SteeringServices = new Services();
