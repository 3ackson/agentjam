import { MarkdownPromptRenderer } from "@4arch/strompt";
import type { IncomingMessage } from "@agentjam/sdk";
import type { Change } from "./types.js";

export const constructChange = ({ id, text }: IncomingMessage): Change => ({
  id,
  text,
  receivedAt: new Date(),
});

export const isApplied = ({ appliedAt }: Change) => appliedAt !== undefined;

export const countChanges = (changes: Change[]) =>
  `${changes.length} ${changes.length === 1 ? "change" : "changes"}`;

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
