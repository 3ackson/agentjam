import type { SkillCard } from "@agentjam/sdk";
import { SCHEDULED_RUN_MODES } from "./constants.js";
import type { SchedulableSkill } from "./types.js";

const schedulableSkill = ({
  name,
  summary,
  description,
  default: isDefault,
  runsAs,
  visibility,
  triggers = [],
  inputSchema,
}: SkillCard): SchedulableSkill[] => {
  const modes = SCHEDULED_RUN_MODES.filter(
    (mode) =>
      (runsAs?.includes(mode) ?? true) &&
      (mode === "cron" || triggers.length > 0),
  );

  if (visibility === "private" || modes.length === 0) return [];

  return [
    {
      name,
      description: summary ?? description,
      ...(isDefault && { default: isDefault }),
      runsAs: modes,
      ...(modes.includes("trigger") && { triggers }),
      ...(inputSchema && { inputSchema }),
    },
  ];
};

export const getSchedulableSkills = (skills: SkillCard[]) =>
  skills.flatMap(schedulableSkill);

export const schedulesNote = (skills: SkillCard[]) =>
  `The skills a schedule can run, each with how it runs, the triggers it offers and the input it takes: ${JSON.stringify(getSchedulableSkills(skills))}`;
