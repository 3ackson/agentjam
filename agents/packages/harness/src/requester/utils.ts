import type { NetworkTool, SkillCard } from "@agentjam/sdk";
import { EMPTY_INPUT, SCHEDULED_RUN_MODES } from "./constants.js";
import type { SchedulableSkill, ToolInput } from "./types.js";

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

export const isToolInput = (input: unknown): input is ToolInput =>
  typeof input === "object" && input !== null;

export const hasField = (input: unknown, field: string) =>
  isToolInput(input) && (input[field] ?? undefined) !== undefined;

export const fillMissingInput = (input: unknown, skills: SkillCard[]) => {
  if (!isToolInput(input) || hasField(input, "input")) return input;

  const named = skills.find((skill) =>
    typeof input.skill === "string"
      ? skill.name === input.skill
      : skill.default,
  );

  return named?.inputSchema === undefined
    ? input
    : { ...input, input: EMPTY_INPUT };
};

export const omitField = (
  schema: NetworkTool["inputSchema"],
  field: string,
): NetworkTool["inputSchema"] => ({
  ...schema,
  properties: Object.fromEntries(
    Object.entries(schema.properties).filter(([name]) => name !== field),
  ),
  required: schema.required.filter((name) => name !== field),
});
