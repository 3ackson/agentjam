import { MarkdownPromptRenderer } from "@4arch/strompt";
import { RequesterServices, type RequesterTools } from "@agentjam/lib-harness";
import type { Agent, IncomingTask } from "@agentjam/sdk";
import { tool, type Tool, type ToolExecutionOptions } from "ai";
import { z } from "zod";
import {
  ASK_TIMEOUT_MS,
  MAX_QUESTION_CHARS,
  MAX_QUESTIONS_PER_TASK,
} from "../../clarify/constants.js";
import { ClarifyServices } from "../../clarify/services.js";
import { SENDING_SCHEDULE_REFUSAL } from "../constants.js";
import type { RequesterToolName } from "../types.js";
import { answering, isSendingSchedule, subtaskSkills } from "../utils.js";

export const questionTools = (
  task: IncomingTask,
): Record<RequesterToolName, Tool> => {
  const askRequesterRenderer = new MarkdownPromptRenderer();

  askRequesterRenderer.section("askRequester", (toolSection) => {
    toolSection.subsection("Description", (subsection) => {
      subsection.text(
        'Sends whoever made the request the question "question", and returns their answer, or that none came ' +
          `within ${ASK_TIMEOUT_MS / 60_000} minutes. A task asks at most ${MAX_QUESTIONS_PER_TASK} questions, ` +
          "and a scheduled run asks none",
      );
    });
  });

  return {
    askRequester: tool({
      description: askRequesterRenderer.render(),
      inputSchema: z.object({
        question: z.string().trim().min(1).max(MAX_QUESTION_CHARS),
      }),
      execute: async ({ question }) =>
        answering(async () => ClarifyServices.ask(task, question)),
    }),
  };
};

export const openSkillTools = (
  agent: Agent,
  task: IncomingTask,
  canSend: boolean,
): RequesterTools => {
  const tools = RequesterServices.tools({
    agent,
    task,
    runnableSkills: subtaskSkills(agent.card.skills),
  });

  const { scheduleForRequester } = tools;

  if (scheduleForRequester === undefined || canSend) return tools;

  // INVARIANT: a task that can't send never opens a schedule that sends.
  const guardedSchedule = {
    ...scheduleForRequester,
    execute: (input: unknown, options: ToolExecutionOptions<unknown>) =>
      isSendingSchedule(input)
        ? { message: `Refused: ${SENDING_SCHEDULE_REFUSAL}`, images: [] }
        : scheduleForRequester.execute!(input, options),
  };

  return { ...tools, scheduleForRequester: guardedSchedule };
};
