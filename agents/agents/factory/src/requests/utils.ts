import type { ObjectDraft } from "@agentjam/lib-harness";
import {
  artifact,
  type Artifact,
  type JsonObject,
  type ProfileSkill,
} from "@agentjam/sdk";
import { z } from "zod";
import { HANDLE_REQUEST_SKILL_NAME } from "../agent/constants.js";
import { ROUTE_NOUN } from "./constants.js";
import type {
  RequestInput,
  Route,
  RouteDraft,
  RoutedRequest,
} from "./types.js";

export const isRoutableSkill = (
  skill: ProfileSkill,
): skill is ProfileSkill & { input: z.ZodObject } =>
  skill.name !== HANDLE_REQUEST_SKILL_NAME &&
  skill.visibility !== "private" &&
  (skill.runsAs?.includes("oneOff") ?? true) &&
  skill.input instanceof z.ZodObject &&
  "repository" in skill.input.shape;

export const isScheduledSkill = ({ visibility, runsAs }: ProfileSkill) =>
  visibility !== "private" &&
  runsAs !== undefined &&
  !runsAs.includes("oneOff");

/**
 * Reads the route a model drafted for a request into the task to propose, with the request's repository
 * and model in place of whatever the draft wrote for them.
 *
 * @param draft The model's route, naming a skill.
 * @param routes Every skill the request may be handed to.
 * @param request The request's repository and model.
 * @return The routed request, or what is wrong with the draft, each to send back to the model.
 */
export const readRoutedDraft = (
  { route: skill, input }: RouteDraft,
  routes: Route[],
  { repository, model }: RequestInput,
): ObjectDraft<RoutedRequest> => {
  const route = routes.find((candidate) => candidate.skill === skill);
  const written = parseJsonObject(input);

  if (route === undefined) {
    return {
      value: undefined,
      issues: [`The ${ROUTE_NOUN}'s route: name one of the skills listed`],
    };
  }

  if (written === undefined) {
    return {
      value: undefined,
      issues: [`The ${ROUTE_NOUN}'s input: write it as one JSON object`],
    };
  }

  const routed = {
    ...written,
    repository,
    ...("model" in route.input.shape ? { model } : {}),
  };

  const parsed = route.input.safeParse(routed);

  return parsed.success
    ? { value: { route, input: routed }, issues: [] }
    : {
        value: undefined,
        issues: parsed.error.issues.map(
          ({ path, message }) =>
            `The ${ROUTE_NOUN}'s ${["input", ...path].join(".")}: ${message}`,
        ),
      };
};

export const forwardedArtifact = (received: Artifact) => {
  const key = received.key === undefined ? {} : { key: received.key };

  if (received.type === "file") return artifact(received, key);

  return artifact(received.text, {
    ...key,
    ...(received.name === undefined ? {} : { name: received.name }),
    ...(received.mimeType === undefined ? {} : { mimeType: received.mimeType }),
  });
};

const parseJsonObject = (text: string): JsonObject | undefined => {
  try {
    const parsed: unknown = JSON.parse(text);

    return typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
      ? (parsed as JsonObject)
      : undefined;
  } catch {
    return undefined;
  }
};
