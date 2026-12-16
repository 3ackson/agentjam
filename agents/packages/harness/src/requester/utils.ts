import type { NetworkTool, SkillCard } from "@agentjam/sdk";
import { jsonSchema, tool, type Tool } from "ai";
import type { Clock } from "../clock/types.js";
import type { ToolOutput } from "../toolbox/types.js";
import { toModelContent } from "../toolbox/utils.js";
import {
  EMPTY_INPUT,
  NETWORK_TOOL_NAMES,
  PRICE_CAP_FIELD,
  PRICE_CAP_NOTE,
  REQUESTER_TOOL_NAMES,
  SCHEDULED_RUN_MODES,
} from "./constants.js";
import type {
  RequesterGuard,
  RequesterTools,
  SchedulableSkill,
  ToolInput,
} from "./types.js";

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

export const isNetworkTool = ({ name }: NetworkTool) => {
  const requesterName = REQUESTER_TOOL_NAMES[name];

  return (
    requesterName !== undefined && NETWORK_TOOL_NAMES.includes(requesterName)
  );
};

export const computeBudgetLeft = ({ maxCents, spentCents }: Clock) =>
  Math.max(0, maxCents - spentCents);

export const capPrice = (input: ToolInput, leftCents: number): ToolInput => {
  const asked = input[PRICE_CAP_FIELD];

  return {
    ...input,
    [PRICE_CAP_FIELD]:
      typeof asked === "number" ? Math.min(asked, leftCents) : leftCents,
  };
};

export const constructPriceCapNote = (maxPriceCents: number | undefined) =>
  maxPriceCents === undefined
    ? PRICE_CAP_NOTE
    : `${PRICE_CAP_FIELD} is capped at ${maxPriceCents} cents, and set to that when left out.`;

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

export const composeGuards =
  (outer: RequesterGuard, inner: RequesterGuard | undefined): RequesterGuard =>
  (work, call) =>
    outer(() => (inner === undefined ? work() : inner(work, call)), call);

export const constructGuardedTool = (
  { description, inputSchema, execute }: NetworkTool,
  guard: RequesterGuard,
  name?: keyof RequesterTools,
): Tool<unknown, ToolOutput> =>
  tool({
    description,
    inputSchema: jsonSchema(inputSchema),
    execute: (input, { abortSignal }) =>
      guard(
        async () => {
          // INVARIANT: the SDK's tools resolve with the relay's refusal as text, so a refused call reaches the model
          // as a result it can correct, and none receives files, which `runSkill` describes and `forwardArtifact` delivers.
          const { text } = await execute(input, { signal: abortSignal });

          return { message: text, images: [] };
        },
        name === undefined ? undefined : { name, input },
      ),
    toModelOutput: ({ output }) => toModelContent(output),
  });
