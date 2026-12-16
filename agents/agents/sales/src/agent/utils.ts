import { MarkdownPromptRenderer } from "@4arch/strompt";
import {
  artifact,
  reject,
  type IncomingTask,
  type Proposal,
  type Verdict,
} from "@agentjam/sdk";
import { LeadCommands } from "../leads/commands.js";
import type { SkillOutline, SkillResult } from "./types.js";

export const describeSkill = ({
  name,
  summary,
  text = "The task's text isn't read, so any text works.",
  result,
}: SkillOutline) => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(name, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(summary).text(text);
      })
      .subsection("Result", (subsection) => {
        subsection.text(`A JSON artifact: ${result}`);
      });
  });

  return renderer.render();
};

export const resultArtifact = (skill: string, result: SkillResult) =>
  artifact(JSON.stringify(result, null, 2), {
    name: `${skill}.json`,
    mimeType: "application/json",
  });

export const sandboxRejection = ({ skill }: Proposal): Verdict | undefined =>
  // INVARIANT: a skill that works in a sandbox is refused while E2B isn't configured, so its task never starts.
  LeadCommands.isConfigured()
    ? undefined
    : reject(`"${skill}" isn't available right now`);

export const isSendingAllowed = (
  {
    from,
    scheduleId,
    input,
  }: Pick<
    IncomingTask<{ allowSending: boolean }>,
    "from" | "scheduleId" | "input"
  >,
  agentName: string,
) =>
  // INVARIANT: only the requester's own input on a task it proposed directly turns sending on, never this agent or a schedule's run.
  input.allowSending && from !== agentName && scheduleId === undefined;
