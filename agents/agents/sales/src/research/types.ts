import type { SupportedModel } from "@agentjam/lib-models";
import type { Attachment, IncomingTask } from "@agentjam/sdk";
import type { LanguageModel } from "ai";

/** How a Deep Research task is proposed: the model it runs on, the signal that cancels it, and the files it reads. */
export interface ResearchOptions {
  model: SupportedModel;
  signal: AbortSignal;
  attachments?: Attachment[];
  /** The task whose changes reach the research while it runs, left out where a director takes them. */
  forwardFrom?: ForwardingTask;
}

/** A task that passes its changes on to a subtask, with the model that decides which reach it and how they're worded. */
export interface ForwardingTask {
  task: IncomingTask;
  model: LanguageModel;
}
