import type {
  Clock,
  FinishGate,
  Skill,
  StepCount,
  Uploads,
  Workspace,
} from "@agentjam/lib-harness";
import { modelChoiceSchema } from "@agentjam/lib-models";
import type { Agent, Attachment, IncomingTask } from "@agentjam/sdk";
import type { LanguageModel } from "ai";
import { z } from "zod";
import { REPOSITORY_PATTERN } from "../github/constants.js";
import { MAX_READ_LINES } from "./constants.js";

const repositorySchema = z
  .string()
  .regex(REPOSITORY_PATTERN)
  .describe("The GitHub repository, as owner/name");

export const requestInputSchema = z.object({
  repository: repositorySchema
    .exactOptional()
    .describe(
      "The GitHub repository the request is about, as owner/name, when it's about one",
    ),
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

const coderBriefSchema = (what: string) =>
  z
    .string()
    .min(1)
    .describe(
      `${what}, with everything the coder agent needs from the request, in the requester's words where they ` +
        "gave them, since it sees nothing else of it",
    );

// INVARIANT: these schemas accept no more of the coder agent's input than its skills of the same name accept.
export const implementChangeToolSchema = z
  .object({
    repository: repositorySchema,
    request: coderBriefSchema("The change to make"),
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
    monitorCi: z
      .boolean()
      .default(true)
      .describe(
        "Whether the coder waits for the pull request's CI and pushes fixes for what fails, after opening it " +
          "and after each round of review feedback it addresses. Turn it off when the request says not to " +
          "wait for CI, or the repository has none",
      ),
  })
  .refine(isOneBase, ONE_BASE_MESSAGE)
  .refine(
    ({ pullRequest, draft }) =>
      pullRequest === undefined || draft === undefined,
    "Leave draft out when pushing to an open pull request",
  );

export const exploreRepositoryToolSchema = z
  .object({
    repository: repositorySchema,
    question: coderBriefSchema("The question to answer from the code"),
    baseBranch: baseBranchSchema.exactOptional(),
    pullRequest: pullRequestSchema
      .exactOptional()
      .describe(
        "An open pull request whose branch to read, instead of a base branch",
      ),
  })
  .refine(isOneBase, ONE_BASE_MESSAGE);

export const reviewPullRequestToolSchema = z.object({
  repository: repositorySchema,
  pullRequest: pullRequestSchema.describe("The open pull request to review"),
  focus: coderBriefSchema("What to review the pull request for"),
});

export const listIncidentsToolSchema = z.object({
  repository: repositorySchema,
});

export const readResultToolSchema = z.object({
  file: z
    .string()
    .min(1)
    .describe(
      "The file a tool's result was written to, as that result names it",
    ),
  offset: z
    .number()
    .int()
    .nonnegative()
    .default(0)
    .describe("The first line to read, counting from 0"),
  limit: z
    .number()
    .int()
    .positive()
    .max(MAX_READ_LINES)
    .default(MAX_READ_LINES)
    .describe("How many lines to read"),
});

export const declineToolSchema = z.object({
  reason: z
    .string()
    .min(1)
    .describe(
      "Why nothing the factory reaches does what the request asks, and what the requester can do instead",
    ),
});

export const finishToolSchema = z.object({
  answer: z
    .string()
    .min(1)
    .describe(
      "Your answer to the requester, in markdown: what you found and did, what each skill and coder task " +
        "you started delivered, with its links, and what is left open",
    ),
});

/** The arguments of a `runSkill` or `scheduleForRequester` call that name a skill and its input, keeping the rest. */
export const skillCallSchema = z.looseObject({
  skill: z.string().optional(),
  input: z.union([z.string(), z.record(z.string(), z.unknown())]).optional(),
});

export const inputPropertiesSchema = z.object({
  properties: z.record(z.string(), z.unknown()),
});

/** A skill call with its input pinned to the request's own, or why it's refused without running. */
export type PinnedCall = { call: unknown } | { refusal: string };

/** A delegation a loop refuses, to an agent's skill or to any of its skills when `skill` is left out, and why. */
export interface DelegationRule {
  agent: string;
  skill?: string;
  refusal: string;
}

export const delegationSchema = z.looseObject({
  agent: z.string().optional(),
  skill: z.string().optional(),
});

/** What every tool of a request's loop works with: the task, the agent, the model and the clock. */
export interface RequestLoop {
  task: IncomingTask<RequestInput>;
  agent: Agent;
  model: LanguageModel;
  clock: Clock;
  steps: StepCount;
  /** The files of the task's chain, which coder tasks get all but the email of. */
  files: Attachment[];
}

/**
 * Where the loop works: an offline sandbox holding the request's files and the skill guides, when one is configured,
 * or else the host, with a directory of its own for the tool results too long to show.
 */
export type RequestDesk =
  | { kind: "sandbox"; workspace: Workspace; uploads: Uploads; skills: Skill[] }
  | { kind: "host"; results: string };

/** How a request's loop ended: the answer its finish handed in, or why it declined. */
export interface RequestState extends FinishGate {
  finished: string | undefined;
  declined: string | undefined;
}
