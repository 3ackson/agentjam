import { MarkdownPromptRenderer } from "@4arch/strompt";
import type { IncomingTask } from "@agentjam/sdk";
import { tool, type Tool } from "ai";
import { z } from "zod";
import {
  ASK_TIMEOUT_MS,
  MAX_QUESTION_CHARS,
  MAX_QUESTIONS_PER_TASK,
} from "../../clarify/constants.js";
import { ClarifyServices } from "../../clarify/services.js";
import type { RequesterToolName } from "../types.js";
import { answering } from "../utils.js";

export const requesterTools = (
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
