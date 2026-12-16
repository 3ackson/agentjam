import { MarkdownPromptRenderer } from "@4arch/strompt";
import { HAND_IN_TOOL } from "./constants.js";
import type { SubagentPiece } from "./types.js";

export const constructWorkerInstructions = (instructions?: string) => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section("Working a piece", (section) => {
    section.subsection("Your role", (subsection) => {
      subsection.text(
        "You work one piece of a larger task, which was split into pieces that workers like you do at the same time. " +
          "Your brief is all you know of the task, so work only your piece, with your tools.",
      );
    });

    section.subsection("Handing in", (subsection) => {
      subsection.text(
        `Once your piece is done, call ${HAND_IN_TOOL} with its result, which is all the task sees of your work. ` +
          `If time runs out or you can't finish, call ${HAND_IN_TOOL} with what you have and what is missing.`,
      );
    });

    if (instructions !== undefined) {
      section.subsection("Your agent", (subsection) => {
        subsection.text(instructions);
      });
    }
  });

  return renderer.render();
};

export const constructWorkerPrompt = ({ title, brief }: SubagentPiece) =>
  `${title}\n\n${brief}`;

export const computeWorkerDirectory = (
  root: string,
  { title }: SubagentPiece,
) => {
  const slug = title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");

  return `${root}/${slug || "piece"}`;
};
