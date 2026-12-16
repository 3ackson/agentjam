import {
  clockNote,
  fillMissingInput,
  resolvedPath,
  timeIsUp,
  type RequesterCall,
  type RequesterGuard,
  type ToolOutput,
} from "@agentjam/lib-harness";
import {
  type IncomingTask,
  type JsonObject,
  type SkillCard,
} from "@agentjam/sdk";
import type { ModelMessage } from "ai";
import type { IncidentRecord } from "../incidents/types.js";
import { FINISH_TOOL_NAME } from "../investigation/constants.js";
import { WORKSPACE_LAYOUT } from "../sandbox/constants.js";
import {
  delegationSchema,
  inputPropertiesSchema,
  skillCallSchema,
  type DelegationRule,
  type PinnedCall,
  type RequestInput,
  type RequestLoop,
} from "./types.js";

export const toSandboxPath = (path: string) => {
  const absolute = resolvedPath(
    path,
    WORKSPACE_LAYOUT.project,
    WORKSPACE_LAYOUT.root,
  );

  if (!absolute) throw new Error(`${path} is outside ${WORKSPACE_LAYOUT.root}`);

  return absolute;
};

export const runTimed = async (
  { clock, steps }: Pick<RequestLoop, "clock" | "steps">,
  work: () => Promise<string>,
) => {
  if (timeIsUp(clock)) {
    return `Time is up, so this didn't run. Call ${FINISH_TOOL_NAME} with what you have.\n${clockNote(clock, steps)}`;
  }

  return `${await work()}\n${clockNote(clock, steps)}`;
};

export const constructToolOutput = (message: string): ToolOutput => ({
  message,
  images: [],
});

export const findDelegationRefusal = (
  call: RequesterCall | undefined,
  rules: DelegationRule[],
) => {
  if (call?.name !== "delegateTask") return undefined;

  const parsed = delegationSchema.safeParse(call.input);

  if (!parsed.success) return undefined;

  const { agent, skill } = parsed.data;

  return rules.find(
    (rule) =>
      rule.agent === agent &&
      (rule.skill === undefined || rule.skill === skill),
  )?.refusal;
};

export const constructDelegationGuard =
  (rules: DelegationRule[]): RequesterGuard =>
  async (work, call) => {
    const refusal = findDelegationRefusal(call, rules);

    return refusal === undefined ? work() : constructToolOutput(refusal);
  };

export const listRunnableSkills = (skills: readonly SkillCard[]) =>
  skills
    .filter(
      ({ visibility, runsAs, default: isDefault }) =>
        visibility !== "private" &&
        // INVARIANT: the default skill is the request's own, so a request never runs it as a subtask.
        isDefault !== true &&
        (runsAs?.includes("oneOff") ?? true),
    )
    .map(({ name }) => name);

/**
 * Pins the input of a skill the model runs or schedules to the request's own model, and to its own
 * repository unless the request's text names the one the model wrote, so neither comes from a draft
 * that something the request quoted could have steered.
 *
 * @param call The tool call's arguments, as the model wrote them.
 * @param skills The agent's skill cards, whose input schemas say which skills take a repository or a model.
 * @param request The request's text and input.
 * @return The call with its input filled in and pinned, the call as written when the SDK will refuse it anyway, or why
 * the call is refused when it names a repository the request doesn't.
 */
export const pinSkillInput = (
  call: unknown,
  skills: SkillCard[],
  {
    text,
    input: { repository, model },
  }: Pick<IncomingTask<RequestInput>, "text" | "input">,
): PinnedCall => {
  const filled = fillMissingInput(call, skills);
  const parsed = skillCallSchema.safeParse(filled);

  if (!parsed.success || parsed.data.input === undefined) {
    return { call: filled };
  }

  const { skill, input } = parsed.data;

  const card = skills.find((each) =>
    skill === undefined ? each.default === true : each.name === skill,
  );

  const written = readJsonObject(input);

  if (card === undefined || written === undefined) return { call: filled };

  const properties =
    inputPropertiesSchema.safeParse(card.inputSchema).data?.properties ?? {};

  const pinned = { ...written };

  if ("model" in properties) pinned.model = model;

  if ("repository" in properties) {
    const chosen =
      typeof written.repository === "string" ? written.repository : undefined;

    const isNamed =
      chosen !== undefined && text.toLowerCase().includes(chosen.toLowerCase());

    if (!isNamed && repository === undefined && chosen !== undefined) {
      return {
        refusal:
          `The request names no repository ${chosen}, so ${card.name} can't run on it. Use a repository ` +
          "the request's text names, or ask the requester for one in your answer.",
      };
    }

    const own = isNamed ? chosen : repository;

    if (own !== undefined) pinned.repository = own;
  }

  return { call: { ...parsed.data, input: pinned } };
};

const readJsonObject = (input: string | JsonObject): JsonObject | undefined => {
  if (typeof input !== "string") return input;

  try {
    const parsed: unknown = JSON.parse(input);

    return typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
      ? (parsed as JsonObject)
      : undefined;
  } catch {
    return undefined;
  }
};

export const describeIncident = ({
  _id,
  title,
  status,
  source,
  updatedAt,
  issueUrl,
  pullRequestUrl,
}: IncidentRecord) => {
  const links = [issueUrl, pullRequestUrl].filter((link) => link !== undefined);

  return (
    `- ${_id.toString()}: ${title} (${status}, from ${source}, updated ${updatedAt.toISOString()})` +
    (links.length === 0 ? "" : ` ${links.join(" ")}`)
  );
};

export const findLastAnswer = (messages: ModelMessage[]) =>
  messages
    .flatMap(({ role, content }) => {
      if (role !== "assistant") return [];

      if (typeof content === "string") return [content];

      return [
        content
          .flatMap((part) => (part.type === "text" ? [part.text] : []))
          .join(""),
      ];
    })
    .findLast((text) => text.trim() !== "");
