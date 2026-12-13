import { AgentJamError, InvalidInputError } from "../errors.js";
import { configProblem, inputProblem } from "../inputs.js";
import type { EnvelopeDraft, StartedScheduleRef } from "../protocol.js";
import {
  findProposalProblem,
  findProposedSkill,
  listOfferedFiles,
} from "../skillChecks.js";
import type { AgentCard, SkillCard } from "../types.js";
import { assertOutputSchema } from "./outputs.js";
import type { OpenedSchedule } from "./schedules.js";

type Stamped = EnvelopeDraft & { from: string };

type Draft<Type extends Stamped["type"]> = Extract<Stamped, { type: Type }>;

/** A schedule a task started, which opens once the task completes and runs once nothing is `pending`. */
export type ScheduleDraft = OpenedSchedule & {
  taskId: string;
  /** The providers the requester's human must still connect before the first run. */
  pending: Set<string>;
};

/** A completion as the requester receives it, and the schedules it opens, in the order its task started them. */
export type Completion = {
  completion: Draft<"task.complete">;
  opened: ScheduleDraft[];
};

type ProposedTask = {
  executor: string;
  principal: string | undefined;
  isWorking: boolean;
  isPreparation: boolean;
  isSelf: boolean;
  isOptedOut: boolean;
  /** The providers the requester's human connected for the task. */
  connected: Set<string>;
  drafts: ScheduleDraft[];
};

/** The most schedules one task may start. */
export const maxStartedSchedules = 15;

const keyOf = (requester: string, id: string) => `${requester}/${id}`;

const constructRef = ({
  id,
  skill,
  cron,
  trigger,
  expiresAt,
  pending,
}: ScheduleDraft): StartedScheduleRef => ({
  scheduleId: id,
  skill,
  ...(cron && { cron }),
  ...(trigger && { trigger: trigger.name }),
  ...(expiresAt && { expiresAt: expiresAt.toISOString() }),
  requiresAction: pending.size > 0,
});

/**
 * Checks the trigger of a schedule a task started for `skill`, which the requester proposing it would leave to its executor.
 *
 * @throws {AgentJamError} If the skill doesn't declare it, or its schema doesn't match its config.
 */
const assertTrigger = (
  skill: SkillCard,
  { trigger }: Draft<"task.schedule">,
) => {
  if (!trigger) return;

  const declared = skill.triggers?.find(({ name }) => name === trigger.name);
  if (!declared) {
    throw new AgentJamError(
      `The "${skill.name}" skill has no trigger named "${trigger.name}"`,
    );
  }

  const problem = configProblem(declared, trigger.config);
  if (problem) throw new AgentJamError(problem);
};

/** Opens the schedules that one-off tasks proposed through a `MemoryRelay` start for their requesters once they complete. */
export class StartedScheduleBook {
  private readonly tasks = new Map<string, ProposedTask>();
  private readonly waiting = new Map<string, ScheduleDraft>();

  /** Records a one-off proposal, which may start schedules once it's accepted. */
  public propose({
    from,
    to,
    id,
    cron,
    trigger,
    principal,
    prepare,
    schedules,
  }: Draft<"task.propose">) {
    if (cron || trigger) return;

    this.tasks.set(keyOf(from, id), {
      executor: to,
      principal,
      isWorking: false,
      isPreparation: prepare === true,
      isSelf: from === to,
      isOptedOut: schedules === false,
      connected: new Set(),
      drafts: [],
    });
  }

  /** Marks the task `id` of `requester` as working once its executor accepts it, whether or not actions remain. */
  public accept(requester: string, id: string) {
    const task = this.tasks.get(keyOf(requester, id));
    if (task) task.isWorking = true;
  }

  /**
   * Checks a schedule an executor started for the requester of its task against the executor's `card`, as a
   * proposal from that requester, and holds it until the task completes.
   *
   * @returns The reply telling the executor the schedule's id and the skill it resolved to.
   * @throws {AgentJamError} If the task can't start it, the requester opted out, or the schedule fails a check.
   * @throws {SkillRequiredError} If it names no skill and the executor has no default skill.
   * @throws {InvalidInputError} If its input doesn't match the skill's input schema.
   */
  public schedule(
    draft: Draft<"task.schedule">,
    card: AgentCard,
  ): Draft<"task.scheduled"> {
    const { from: executor, to: requester, taskId } = draft;
    const task = this.findStarter(requester, executor, taskId);
    if (!draft.cron === !draft.trigger) {
      throw new AgentJamError(
        "A schedule needs exactly one of cron and trigger",
      );
    }

    const proposal = { ...draft, from: requester };
    const skill = findProposedSkill(card, proposal);
    if (!skill) {
      throw new AgentJamError(`"${card.name}" has no "${draft.skill}" skill`);
    }

    const problem = findProposalProblem(
      card,
      { ...proposal, skill: skill.name },
      listOfferedFiles({}),
    );
    if (problem) throw new AgentJamError(problem);

    assertTrigger(skill, draft);

    const inputIssue = inputProblem(draft.input, skill);
    if (inputIssue) throw new InvalidInputError(card.name, inputIssue);
    assertOutputSchema(card, skill.name, draft.outputSchema);
    if (draft.then) {
      throw new AgentJamError(
        "MemoryRelay doesn't run schedule follow-ups, so start the schedule without then",
      );
    }

    const declared = new Set(
      skill.connections?.map(({ provider }) => provider),
    );
    const providers = (draft.actions ?? []).map(({ provider }) => provider);
    const undeclared = providers.find((provider) => !declared.has(provider));
    if (undeclared !== undefined) {
      throw new AgentJamError(
        `The "${skill.name}" skill declares no "${undeclared}" connection, so the schedule can't ask for it`,
      );
    }

    const scheduled: ScheduleDraft = {
      id: `${taskId}:schedule:${task.drafts.length + 1}`,
      taskId,
      requester,
      executor,
      principal: task.principal,
      text: draft.text,
      skill: skill.name,
      input: draft.input,
      outputSchema: draft.outputSchema,
      cron: draft.cron,
      trigger: draft.trigger,
      expiresAt:
        draft.expiresAt === undefined ? undefined : new Date(draft.expiresAt),
      pending: new Set(
        providers.filter((provider) => !task.connected.has(provider)),
      ),
    };
    task.drafts.push(scheduled);

    return {
      type: "task.scheduled",
      id: crypto.randomUUID(),
      from: requester,
      to: executor,
      replyTo: draft.id,
      scheduleId: scheduled.id,
      skill: skill.name,
      requiresAction: scheduled.pending.size > 0,
    };
  }

  /** Adds the schedules a completed task started to its completion, opening each. */
  public complete(envelope: Draft<"task.complete">): Completion {
    const { schedules: _sent, ...completion } = envelope;
    const key = keyOf(envelope.to, envelope.taskId);
    const opened = this.tasks.get(key)?.drafts ?? [];
    this.tasks.delete(key);
    if (opened.length === 0) return { completion, opened };

    for (const draft of opened) {
      if (draft.pending.size > 0) {
        this.waiting.set(keyOf(draft.requester, draft.id), draft);
      }
    }

    return {
      completion: { ...completion, schedules: opened.map(constructRef) },
      opened,
    };
  }

  /** Forgets a task that ended without completing, opening none of the schedules it started. */
  public end(requester: string, id: string) {
    this.tasks.delete(keyOf(requester, id));
  }

  /**
   * Records that `requester`'s human connected `provider` for the task or opened schedule `id`.
   *
   * @returns The opened schedules left waiting on nothing, which can now run.
   */
  public connect(requester: string, id: string, provider: string) {
    const task = this.tasks.get(keyOf(requester, id));
    if (task) {
      task.connected.add(provider);
      for (const draft of task.drafts) draft.pending.delete(provider);

      return [];
    }

    const waiting = [...this.waiting.values()].filter(
      (draft) =>
        draft.requester === requester &&
        (draft.id === id || draft.taskId === id),
    );
    for (const draft of waiting) draft.pending.delete(provider);

    const ready = waiting.filter(({ pending }) => pending.size === 0);
    for (const draft of ready) this.waiting.delete(keyOf(requester, draft.id));

    return ready;
  }

  /**
   * Finds the task `taskId` that `executor` runs for `requester`, which a schedule may start from.
   *
   * @throws {AgentJamError} If it isn't a working one-off task the executor runs, or it can't start schedules.
   */
  private findStarter(requester: string, executor: string, taskId: string) {
    const task = this.tasks.get(keyOf(requester, taskId));
    if (!task || task.executor !== executor || !task.isWorking) {
      throw new AgentJamError(
        `"${executor}" runs no working one-off task "${taskId}" for "${requester}"`,
      );
    }
    if (task.isPreparation) {
      throw new AgentJamError(
        `Task "${taskId}" is a preparation, which can't start schedules`,
      );
    }
    if (task.isSelf) {
      throw new AgentJamError(
        `Task "${taskId}" was proposed by its own executor, so it can't start schedules`,
      );
    }
    if (task.drafts.length >= maxStartedSchedules) {
      throw new AgentJamError(
        `Task "${taskId}" already started ${maxStartedSchedules} schedules, the most one task can`,
      );
    }
    if (task.isOptedOut) {
      throw new AgentJamError(
        "The requester opted out of schedules for this task",
      );
    }

    return task;
  }
}
