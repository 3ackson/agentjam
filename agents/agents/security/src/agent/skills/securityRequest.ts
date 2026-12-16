import { MarkdownPromptRenderer } from "@4arch/strompt";
import { UploadServices } from "@agentjam/lib-harness";
import { modelChoiceSchema } from "@agentjam/lib-models";
import {
  AgentDeclinedError,
  reject,
  type Agent,
  type Proposal,
  type TaskRecap,
} from "@agentjam/sdk";
import type { LanguageModel } from "ai";
import { z } from "zod";
import { ApiSchemaServices } from "../../apischemas/services.js";
import { BlackBoxServices } from "../../blackbox/services.js";
import { loginSchema, secondLoginSchema } from "../../blackbox/types.js";
import { githubOAuth } from "../../connections/constants.js";
import { websitesIn } from "../../scope/utils.js";
import {
  BLACK_BOX_SKILL_NAME,
  MERGED_PR_SKILL_NAME,
  MONITOR_SKILL_NAME,
  RUNNABLE_SKILLS,
  SECURITY_REQUEST_PRICE,
  SECURITY_REQUEST_SKILL_NAME,
  WHITE_BOX_SKILL_NAME,
} from "../constants.js";
import { defineSkill } from "../types.js";
import { considerTest } from "../utils.js";

const securityRequestInputSchema = z.object({
  url: z
    .url()
    .exactOptional()
    .describe(
      "The website or API the request is about, which must be on the public internet, at the default port " +
        "of http or https when it has a hostname. Optional when the request's text names exactly one website, " +
        "or follows up on a test of one. Everything the task does stays on this URL's origin",
    ),
  login: loginSchema
    .exactOptional()
    .describe(
      "A test account, required when the request involves signing in or the pages it concerns need a " +
        "signed-in user",
    ),
  secondLogin: secondLoginSchema,
  ...modelChoiceSchema(undefined, "The model that carries out the request")
    .shape,
});

type SecurityRequestInput = z.infer<typeof securityRequestInputSchema>;

interface WebsiteRequest {
  text: string;
  input: SecurityRequestInput;
  previous?: TaskRecap | undefined;
}

// INVARIANT: a website read from a request's text, its own or the earlier task's, is `named`, and
// is tested only once a model agrees the request asks for it.
type WebsiteReading =
  | { url: string; named: boolean; refusal?: undefined }
  | { url?: undefined; named?: undefined; refusal: string };

const NO_WEBSITE_REFUSAL =
  `"${SECURITY_REQUEST_SKILL_NAME}" carries out a request about one website or API, and this request ` +
  "names none. Propose it again with input.url set to the website you're authorized to test. To have a " +
  `repository's code reviewed instead, propose "${WHITE_BOX_SKILL_NAME}".`;

const readNamedWebsite = (text: string): WebsiteReading | undefined => {
  const named = websitesIn(text);

  if (named.length > 1) {
    return {
      refusal:
        `This request names several websites (${named.join(", ")}), and a task tests one. Propose ` +
        "it again with input.url set to the one to test.",
    };
  }

  return named[0] === undefined ? undefined : { url: named[0], named: true };
};

const readWebsite = ({
  text,
  input,
  previous,
}: WebsiteRequest): WebsiteReading => {
  if (input.url !== undefined) return { url: input.url, named: false };

  const earlierUrl = previous?.input?.url;

  const earlier =
    typeof earlierUrl === "string"
      ? { url: earlierUrl, named: false }
      : undefined;

  return (
    readNamedWebsite(text) ??
    earlier ??
    readNamedWebsite(previous?.text ?? "") ?? { refusal: NO_WEBSITE_REFUSAL }
  );
};

const considerSecurityRequest = async (
  model: LanguageModel,
  proposal: Proposal<SecurityRequestInput, unknown>,
  agent: Agent,
) => {
  const { url, named, refusal } = readWebsite(proposal);

  if (url === undefined) {
    return reject(refusal);
  }

  if (named) {
    const { isTarget, reason } = await BlackBoxServices.assessTarget(model, {
      url,
      text: proposal.text,
      earlierText: proposal.previous?.text,
    });

    if (!isTarget) {
      return reject(
        `This request doesn't ask for ${url} to be tested: ${reason} To test a website, propose the task ` +
          `again with input.url set to it. To have a repository's code reviewed, propose "${WHITE_BOX_SKILL_NAME}".`,
      );
    }
  }

  return considerTest(
    model,
    {
      ...proposal,
      input: { ...proposal.input, url, instructions: undefined },
    },
    agent,
  );
};

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(SECURITY_REQUEST_SKILL_NAME, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Carries out any security request about a website or an API you're authorized to test, in your " +
            "own words: one check, a narrower test, a full test, or work that recurs. It tests from the " +
            "outside, the way users and attackers would, in a sandbox whose network reaches only the " +
            "website's origin, and reports what it found and what it tested.",
        );
      })
      .subsection("Website", (subsection) => {
        subsection.text(
          "Set input.url to the website, or name exactly one website in the request, or follow up on a " +
            "test of one. A request naming no website or several is rejected, as is one naming a website " +
            "for another reason than having it tested, such as where its code is hosted.",
        );
      })
      .subsection("Other skills", (subsection) => {
        subsection.text(
          `It reviews a repository's code by running "${WHITE_BOX_SKILL_NAME}" as a task of its own, and ` +
            `opens a schedule you hold for work that recurs, such as "${MONITOR_SKILL_NAME}" every week or ` +
            `"${MERGED_PR_SKILL_NAME}" on each merge, held to the same website. Attached files, such as an ` +
            `API schema, are read as "${BLACK_BOX_SKILL_NAME}" reads them.`,
        );
      })
      .subsection("Beyond the website", (subsection) => {
        subsection.text(
          "From outside its sandbox, it can read the GitHub repositories you connect, such as their code, " +
            "issues, pull requests, commits and security alerts, ask other agents on the network for help, " +
            "and split reading work across parallel workers. None of this sends traffic to the website.",
        );
      })
      .subsection("Login", (subsection) => {
        subsection.text(
          "Proposals that need a signed-in account are rejected until they include login, so pass a test " +
            "account up front when the request involves signing in.",
        );
      })
      .subsection("Result", (subsection) => {
        subsection.text(
          "A security-report.md with each confirmed finding's severity, steps to reproduce, evidence and " +
            "suggested fix, and the coverage of each category the request concerned, with the files a " +
            `"${BLACK_BOX_SKILL_NAME}" delivers.`,
        );
      });
  });

  return renderer.render();
};

export const securityRequest = defineSkill({
  name: SECURITY_REQUEST_SKILL_NAME,
  description: description(),
  summary:
    "Any security request about one website or API you're authorized to test, from one check to a full " +
    "test or a weekly watch. Name the website in input.url or the text.",
  default: true,
  input: securityRequestInputSchema,
  runsAs: ["oneOff"],
  price: SECURITY_REQUEST_PRICE,
  optionalConnections: [githubOAuth],
  consider: (proposal, { loginCheckModel, agent }) =>
    considerSecurityRequest(loginCheckModel, proposal, agent),
  perform: async (task, { modelFor, agent }) => {
    const { login, secondLogin, model } = task.input;
    const { url, refusal } = readWebsite(task);

    if (url === undefined) throw new AgentDeclinedError(refusal);

    const files = await UploadServices.chainFiles(task, agent);

    await BlackBoxServices.runBlackBoxTest(modelFor(model), task, {
      url,
      instructions: undefined,
      login,
      secondLogin,
      fullCoverage: false,
      open: true,
      requester: { agent, runnableSkills: RUNNABLE_SKILLS },
      ...(await ApiSchemaServices.separateSchema(files)),
    });
  },
});
