import { modelChoiceSchema } from "@agentjam/lib-models";
import type { JsonObject } from "@agentjam/sdk";
import { z } from "zod";
import type {
  EXPLORE_REPOSITORY_SKILL_NAME,
  IMPLEMENT_CHANGE_SKILL_NAME,
  REVIEW_PULL_REQUEST_SKILL_NAME,
} from "../coder/constants.js";
import { REPOSITORY_PATTERN } from "../github/constants.js";

const repositorySchema = z
  .string()
  .regex(REPOSITORY_PATTERN)
  .describe("The GitHub repository the request is about, as owner/name");

export const requestInputSchema = z.object({
  repository: repositorySchema,
  ...modelChoiceSchema().shape,
});

export type RequestInput = z.output<typeof requestInputSchema>;

const baseBranchSchema = z
  .string()
  .min(1)
  .describe(
    "The branch to work from, which defaults to the repository's default branch",
  );

const pullRequestSchema = z.number().int().positive();

const isOneBase = ({
  baseBranch,
  pullRequest,
}: {
  baseBranch?: string;
  pullRequest?: number;
}) => baseBranch === undefined || pullRequest === undefined;

const ONE_BASE_MESSAGE = "Give baseBranch or pullRequest, not both";

// INVARIANT: these schemas accept no more than the coder agent's skills of the same name accept.
export const implementChangeInputSchema = z
  .object({
    repository: repositorySchema,
    ...modelChoiceSchema().shape,
    baseBranch: baseBranchSchema.exactOptional(),
    pullRequest: pullRequestSchema
      .exactOptional()
      .describe(
        "An open pull request to push the change to, instead of opening a new one",
      ),
    draft: z
      .boolean()
      .exactOptional()
      .describe("Whether a new pull request opens as a draft"),
  })
  .refine(isOneBase, ONE_BASE_MESSAGE)
  .refine(
    ({ pullRequest, draft }) =>
      pullRequest === undefined || draft === undefined,
    "Leave draft out when pushing to an open pull request",
  );

export const exploreRepositoryInputSchema = z
  .object({
    repository: repositorySchema,
    ...modelChoiceSchema().shape,
    baseBranch: baseBranchSchema.exactOptional(),
    pullRequest: pullRequestSchema
      .exactOptional()
      .describe(
        "An open pull request whose branch to read, instead of a base branch",
      ),
  })
  .refine(isOneBase, ONE_BASE_MESSAGE);

export const reviewPullRequestInputSchema = z.object({
  repository: repositorySchema,
  ...modelChoiceSchema().shape,
  pullRequest: pullRequestSchema.describe("The open pull request to review"),
});

export type CoderRouteSkill =
  | typeof IMPLEMENT_CHANGE_SKILL_NAME
  | typeof EXPLORE_REPOSITORY_SKILL_NAME
  | typeof REVIEW_PULL_REQUEST_SKILL_NAME;

/** A skill a request can be handed to, with the input its tasks take, which holds the request's repository. */
export type Route =
  | { kind: "factory"; skill: string; description: string; input: z.ZodObject }
  | { kind: "coder"; skill: CoderRouteSkill; input: z.ZodObject };

/** The route the model chose for a request, with the routed skill's input as JSON text. */
export interface RouteDraft {
  route: string | null;
  reason: string;
  input: string;
}

export const routeDraftSchema = (skills: string[]): z.ZodType<RouteDraft> =>
  z.object({
    route: z
      .enum(skills)
      .nullable()
      .describe(
        "The name of the skill to hand the request to, or null when no skill listed does what it asks",
      ),
    reason: z
      .string()
      .describe(
        "Why that skill does what the request asks, or why none does and what the requester can do instead",
      ),
    input: z
      .string()
      .describe(
        "The skill's input as one JSON object, written from what the request says, or {} when declining",
      ),
  });

/** A request's route, with the input its task is proposed with. */
export interface RoutedRequest {
  route: Route;
  input: JsonObject;
}
