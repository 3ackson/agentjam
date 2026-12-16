import { generateText, stepCountIs, type ModelMessage } from "ai";
import { isOverdue, spend } from "../clock/utils.js";
import {
  cachedInstructions,
  pruneImages,
  withCacheBreakpoint,
} from "../conversation/utils.js";
import { isFinishFailed, throwFinishError } from "../finish/utils.js";
import { changesNote } from "../steering/utils.js";
import { DIRECTOR_NAME, WORKER_NAME } from "./constants.js";
import type { DirectorJob, WorkerJob } from "./types.js";

class Services {
  public async work(job: WorkerJob): Promise<ModelMessage[]> {
    const { model, instructions, tools, steps, done, signal, clock, task } =
      job;

    const prompt: ModelMessage = { role: "user", content: job.prompt };

    const result = await generateText({
      model,
      instructions: cachedInstructions(instructions),
      messages: [prompt],
      tools,
      abortSignal: signal,
      telemetry: { functionId: job.name ?? WORKER_NAME },
      stopWhen: [
        () => done(),
        () => isOverdue(clock),
        stepCountIs(steps.max),
        isFinishFailed,
      ],
      prepareStep: ({ stepNumber, messages }) => {
        steps.used = stepNumber + 1;

        return { messages: withCacheBreakpoint(pruneImages(messages)) };
      },
      onStepEnd: (step) => spend(model, step.usage, task, clock),
    });

    throwFinishError(result.steps);

    return [prompt, ...result.responseMessages];
  }

  /**
   * Runs a task's director until its closing tool accepts the work. A director that stops without
   * calling the closing tool is reminded to, up to `maxNudges` times, and the session is saved
   * after every step. A director that is overdue, `OVERTIME_GRACE_MS` past the clock's ceiling or
   * `OVERSPEND_GRACE_CENTS` over its cost, is stopped after the step it is taking. With `steering`,
   * the director is stopped after the step during which a change arrived, and goes on with the change
   * as its next message, and a change that arrives once the work was accepted reopens it, up to
   * `MAX_STEERING_ROUNDS` times.
   *
   * Precondition: `job.session.messages` starts with the task's prompt.
   *
   * Postcondition: every model call has been billed to the job's task and added to its clock, and the session
   * holds the whole conversation, with the oldest images dropped.
   *
   * @param job The model, its instructions and tools, the session, and how its closing tool reports it is done.
   * @return Whether the closing tool accepted the work. When it didn't, the director is out of steps,
   * reminders or time, and the caller delivers the work as it stands.
   */
  public async direct(job: DirectorJob): Promise<boolean> {
    const {
      name = DIRECTOR_NAME,
      model,
      instructions,
      session,
      tools,
      nudge,
      maxNudges,
      done,
      save,
      signal,
      clock,
      task,
      steering,
    } = job;

    const { steps } = session;

    const stopped = () => done() || isOverdue(clock);

    const steered = () => steering?.steering.isPending() ?? false;

    while (true) {
      await this.applyChanges(job);

      if (stopped() || session.nudges > maxNudges || steps.used >= steps.max) {
        break;
      }

      const taken = steps.used;

      const result = await generateText({
        model,
        instructions: cachedInstructions(instructions),
        messages: session.messages,
        tools,
        abortSignal: signal,
        telemetry: { functionId: name },
        stopWhen: [
          stopped,
          steered,
          stepCountIs(steps.max - taken),
          isFinishFailed,
        ],
        prepareStep: ({ stepNumber, messages }) => {
          steps.used = taken + stepNumber + 1;
          session.messages = withCacheBreakpoint(pruneImages(messages));

          return { messages: session.messages };
        },
        onStepEnd: async (step) => {
          spend(model, step.usage, task, clock);
          // INVARIANT: a step's response holds only that step's messages, so the conversation is
          // what the step was sent followed by what it answered.
          session.messages = [...session.messages, ...step.response.messages];

          await save();
        },
      });

      throwFinishError(result.steps);

      if (!stopped() && !steered()) {
        session.nudges += 1;

        session.messages = [
          ...session.messages,
          { role: "user", content: nudge },
        ];
      }
    }

    return done();
  }

  private async applyChanges({
    steering: director,
    session,
    done,
    clock,
    save,
  }: DirectorJob) {
    if (director === undefined || isOverdue(clock)) return;

    if (session.steps.used >= session.steps.max) return;

    const {
      steering,
      apply = async (changes) => changesNote(changes),
      reopen,
    } = director;

    if (!steering.isPending()) return;

    if (done()) {
      if (!steering.claimRound()) return;

      reopen();

      if (done()) return;
    }

    const changes = await steering.takePending();

    if (changes.length === 0) return;

    try {
      session.messages = [
        ...session.messages,
        { role: "user", content: await apply(changes) },
      ];
    } catch (error) {
      steering.release(changes);
      throw error;
    }

    await steering.markApplied(changes);
    await save();
  }
}

export const CrewServices = new Services();
