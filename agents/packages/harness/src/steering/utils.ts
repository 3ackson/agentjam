import { MarkdownPromptRenderer } from "@4arch/strompt";
import type { IncomingMessage } from "@agentjam/sdk";
import { STEER_SUBTASK_TOOL } from "./constants.js";
import type { Change, Forward } from "./types.js";

export const constructChange = ({ id, text }: IncomingMessage): Change => ({
  id,
  text,
  receivedAt: new Date(),
});

export const isApplied = ({ appliedAt }: Change) => appliedAt !== undefined;

export const isSettled = ({ message, taken }: Forward) =>
  message === undefined || taken;

export const countChanges = (changes: Change[]) =>
  `${changes.length} ${changes.length === 1 ? "change" : "changes"}`;

/**
 * Writes what a delegator's model reads to decide whether a change to its task reaches a subtask.
 *
 * @param request What the task's requester asked for.
 * @param brief What the task asked the subtask to do.
 * @param change The change the requester just sent.
 * @return The prompt, which asks for the change worded for the subtask's work when it affects it.
 */
export const forwardNote = (request: string, brief: string, change: Change) => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section("A change for a subtask", (section) => {
    section
      .subsection("Your task", (subsection) => {
        subsection.documents(
          "The requester asked you for this",
          "requests",
          "request",
          (documents) => documents.document(request),
        );
      })
      .subsection("The subtask", (subsection) => {
        subsection.documents(
          "You delegated part of the task to another agent, which is working on this brief now",
          "briefs",
          "brief",
          (documents) => documents.document(brief),
        );
      })
      .subsection("The change", (subsection) => {
        subsection
          .documents(
            "The requester just sent your task this change",
            "changes",
            "change",
            (documents) => documents.document(change.text),
          )
          .text(
            `If it affects the subtask's work, call ${STEER_SUBTASK_TOOL} with the change worded for that work. ` +
              "Otherwise answer without calling it, and your task applies the change itself once the subtask is done.",
          );
      });
  });

  return renderer.render();
};

export const changesNote = (changes: Change[]) => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section("Changes from the requester", (section) => {
    section
      .subsection("Messages", (subsection) => {
        subsection.documents(
          `The requester changed the task while you were working, in ${changes.length === 1 ? "this message" : "these messages, oldest first"}`,
          "changes",
          "change",
          (documents) => {
            for (const { text } of changes) documents.document(text);
          },
        );
      })
      .subsection("Applying them", (subsection) => {
        subsection.text(
          "Carry on the task with the changes. The requester's newest instruction wins over anything earlier " +
            "it contradicts, and work you already did that a change makes wrong is redone, not kept.",
        );
      });
  });

  return renderer.render();
};
