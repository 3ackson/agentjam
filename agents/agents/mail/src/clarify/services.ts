import { truncate } from "@agentjam/lib-utils";
import { AgentDeclinedError, type IncomingTask } from "@agentjam/sdk";
import {
  ASK_TIMEOUT_MS,
  MAX_ANSWER_CHARS,
  MAX_QUESTIONS_PER_TASK,
  NO_ANSWER,
} from "./constants.js";

class Services {
  private readonly asked = new WeakMap<IncomingTask, number>();

  /**
   * Asks the task's requester a question about its request, and waits a while for the answer.
   *
   * Postcondition: unless refused, the question was sent to the requester, and the task's count of questions
   * includes it whether or not an answer came.
   *
   * @param task The task whose requester is asked.
   * @param question The question, in the model's words.
   * @return What the model is told: the requester's answer, or that none came and to go on without it.
   * @throws {AgentDeclinedError} If the task is a scheduled run, or has asked its last question.
   */
  public async ask(task: IncomingTask, question: string): Promise<string> {
    if (task.scheduleId !== undefined) {
      throw new AgentDeclinedError(
        "A scheduled run has nobody waiting to answer. Go on with the most likely reading of the request, " +
          "and say in your answer which reading you took",
      );
    }

    const asked = this.asked.get(task) ?? 0;

    if (asked >= MAX_QUESTIONS_PER_TASK) {
      throw new AgentDeclinedError(
        `A task asks at most ${MAX_QUESTIONS_PER_TASK} questions. Go on with the most likely reading of ` +
          "the request, and say in your answer which reading you took",
      );
    }

    // INVARIANT: a question is counted before its first await, so questions asked side by side never pass the cap.
    this.asked.set(task, asked + 1);

    const reply = await task.step(
      "Asking you a question",
      async (update) => {
        const answer = await task.sendWithDefault(
          `The mail agent has a question about your request before it goes on:\n\n${question}\n\n` +
            `Reply with your answer. Without one within ${ASK_TIMEOUT_MS / 60_000} minutes, it goes on ` +
            "with the reading it thinks most likely, and says which in its answer.",
          ASK_TIMEOUT_MS,
          undefined,
          { signal: task.signal },
        );

        if (answer === undefined) {
          await update.complete(
            "No answer came, so it goes on with the most likely reading",
          );
        }

        return answer;
      },
      { done: "Got your answer" },
    );

    task.signal.throwIfAborted();

    const text = reply?.text.trim() ?? "";

    if (text === "") {
      return NO_ANSWER;
    }

    return `The requester answered, in their own words:\n\n${truncate(text, MAX_ANSWER_CHARS)}`;
  }
}

export const ClarifyServices = new Services();
