import { errorMessage } from "@agentjam/lib-errors";
import {
  AgentDeclinedError,
  MessagesNotAcceptedError,
  type Agent,
  type Awaitable,
  type IncomingMessage,
  type IncomingTask,
  type OutgoingTask,
  type ReplyOutput,
  type TaskInbox,
} from "@agentjam/sdk";
import { generateText, stepCountIs, tool } from "ai";
import { spend } from "../clock/utils.js";
import {
  FORWARDING_INSTRUCTIONS,
  FORWARDING_NAME,
  MAX_STEERING_ROUNDS,
  STEER_SUBTASK_TOOL,
  STEERING_POLL_INTERVAL_MS,
} from "./constants.js";
import {
  steerSubtaskInputSchema,
  type Change,
  type ChangeListener,
  type Delegation,
  type Delegator,
  type SteeringOptions,
} from "./types.js";
import {
  constructChange,
  countChanges,
  forwardNote,
  isApplied,
  isSettled,
} from "./utils.js";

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

const decideForward = async (
  task: IncomingTask,
  { model, brief, clock }: Delegator,
  change: Change,
) => {
  let worded: string | undefined;

  const steerSubtask = tool({
    description:
      "Sends the subtask the change, worded for the work it was asked to do",
    inputSchema: steerSubtaskInputSchema,
    execute: ({ message }) => {
      worded = message;

      return "Sent";
    },
  });

  await generateText({
    model,
    instructions: FORWARDING_INSTRUCTIONS,
    messages: [
      { role: "user", content: forwardNote(task.text, brief, change) },
    ],
    tools: { [STEER_SUBTASK_TOOL]: steerSubtask },
    abortSignal: task.signal,
    telemetry: { functionId: FORWARDING_NAME },
    stopWhen: stepCountIs(1),
    onStepEnd: (step) => spend(model, step.usage, task, clock),
  });

  return worded;
};

/**
 * Passes the changes a task is steered with on to the tasks it delegated, while they run. The delegator
 * of each decides whether a change reaches it and words it for its work, and what it sends is sent until
 * the subtask takes it. A task delegated later is decided on for the changes passed on before it.
 */
// INVARIANT: `passed` holds, in the order they arrived, the changes taken from the steering for the
// delegated tasks. Each stays unapplied until every delegated task still running took it or had it kept
// by its delegator, and at least one took it, so a change every delegator kept is the task's own to apply.
class Forwarding {
  private readonly delegated = new Map<OutgoingTask, Delegation>();
  private passed: Change[] = [];
  private timer: NodeJS.Timeout | undefined;
  private sending: Promise<void> = Promise.resolve();

  public constructor(
    private readonly task: IncomingTask,
    private readonly steering: Steering,
  ) {}

  public add(outgoing: OutgoingTask, delegator: Delegator) {
    this.delegated.set(outgoing, { delegator, forwards: new Map() });

    this.timer ??= setInterval(
      () => void this.pass(),
      STEERING_POLL_INTERVAL_MS,
    );

    return this.pass();
  }

  public async remove(outgoing: OutgoingTask) {
    this.delegated.delete(outgoing);

    if (this.delegated.size > 0) return this.pass();

    clearInterval(this.timer);
    this.timer = undefined;
    await this.sending;

    const unapplied = this.passed.filter((change) => !isApplied(change));

    this.steering.release(unapplied);
    this.passed = this.passed.filter(isApplied);
  }

  private pass() {
    this.sending = this.sending
      .then(() => this.sendChanges())
      .catch((error: unknown) => {
        console.error(
          "Couldn't pass changes on to a delegated task:",
          errorMessage(error),
        );
      });

    return this.sending;
  }

  private async sendChanges() {
    if (this.delegated.size === 0) return;

    this.passed.push(...(await this.steering.takePending()));

    await Promise.all(
      [...this.delegated].map(([outgoing, delegation]) =>
        this.sendTo(outgoing, delegation),
      ),
    );

    const decisions = [...this.delegated.values()].map(
      ({ forwards }) => forwards,
    );

    const applied = this.passed.filter((change) => {
      const decided = decisions.map((forwards) => forwards.get(change));

      return (
        decided.every((forward) => forward && isSettled(forward)) &&
        decided.some((forward) => forward?.taken)
      );
    });

    await this.steering.markApplied(applied);
  }

  private async sendTo(outgoing: OutgoingTask, delegation: Delegation) {
    for (const change of this.passed) {
      const forward =
        delegation.forwards.get(change) ??
        (await this.decide(delegation, change));

      if (forward.message === undefined || forward.taken) continue;

      const reply = await outgoing
        .send(forward.message, { steer: true })
        .catch(() => undefined);

      if (!reply?.steered) return;

      forward.taken = true;
    }
  }

  private async decide({ delegator, forwards }: Delegation, change: Change) {
    const message = await decideForward(this.task, delegator, change).catch(
      (error: unknown) => {
        console.error(
          `Couldn't decide whether task ${this.task.id} passes a change on, so it keeps it:`,
          errorMessage(error),
        );

        return undefined;
      },
    );

    const forward = { message, taken: false };

    forwards.set(change, forward);

    return forward;
  }
}

/**
 * Opens and finds the steering of the tasks this session runs, and declines every steering message
 * that reaches a task before it opens its inbox or after it closes it.
 */
class Services {
  private readonly open = new WeakMap<IncomingTask, Steering>();
  private readonly forwardings = new WeakMap<Steering, Forwarding>();
  // INVARIANT: counts the calls of `during` and `streamDuring` running on each open steering, which ends once the last one does.
  private readonly holds = new WeakMap<Steering, number>();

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
    const steering = this.hold(task, options);

    try {
      return await work(steering);
    } finally {
      await this.letGo(task, steering);
    }
  }

  public async *streamDuring<Part>(
    task: IncomingTask,
    options: SteeringOptions,
    work: (steering: Steering) => AsyncIterable<Part>,
  ): AsyncGenerator<Part> {
    const steering = this.hold(task, options);

    try {
      yield* work(steering);
    } finally {
      await this.letGo(task, steering);
    }
  }

  public forward(
    task: IncomingTask,
    outgoing: OutgoingTask,
    delegator: Delegator,
    options: SteeringOptions = {},
  ) {
    return this.during(task, options, async (steering) => {
      const forwarding = this.getForwarding(task, steering);

      await forwarding.add(outgoing, delegator);

      try {
        return await outgoing.result();
      } finally {
        await forwarding.remove(outgoing);
      }
    });
  }

  public onMessage(
    otherwise?: (
      message: IncomingMessage,
      agent: Agent,
    ) => Awaitable<ReplyOutput>,
  ) {
    return (message: IncomingMessage, agent: Agent): Awaitable<ReplyOutput> => {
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

  private hold(task: IncomingTask, options: SteeringOptions) {
    const steering = this.find(task) ?? this.start(task, options);

    this.holds.set(steering, (this.holds.get(steering) ?? 0) + 1);

    return steering;
  }

  private async letGo(task: IncomingTask, steering: Steering) {
    const holds = (this.holds.get(steering) ?? 1) - 1;

    this.holds.set(steering, holds);

    if (holds > 0) return;

    await this.end(task);
    await this.reportUnapplied(task, steering.changes);
  }

  private getForwarding(task: IncomingTask, steering: Steering) {
    const forwarding =
      this.forwardings.get(steering) ?? new Forwarding(task, steering);

    this.forwardings.set(steering, forwarding);

    return forwarding;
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
