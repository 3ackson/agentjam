import {
  accept,
  reject,
  type Agent,
  type Proposal,
  type Verdict,
} from "@agentjam/sdk";
import type { LanguageModel } from "ai";
import { BlackBoxServices } from "../blackbox/services.js";
import type { TestRequest } from "../blackbox/types.js";
import { SandboxServices } from "../sandbox/services.js";
import { accountsOf } from "../sandbox/utils.js";
import { readScope, readTestScope } from "../scope/utils.js";

const considerLogin = async (
  model: LanguageModel,
  { text, input: { url, instructions, login } }: Proposal<TestRequest, unknown>,
): Promise<Verdict> => {
  if (login !== undefined) {
    return accept();
  }

  const { requiresLogin, reason } =
    await BlackBoxServices.assessLoginRequirement(model, {
      url,
      text,
      instructions,
    });

  if (!requiresLogin) {
    return accept();
  }

  return reject(
    `Testing ${url} as requested needs a signed-in account: ${reason} Propose the task again with ` +
      'input.login set to a test account\'s {"username","password"}, plus "loginUrl" if the website ' +
      "doesn't link to its login page.",
  );
};

export const considerStartedSchedule = (
  url: string,
  { from, startedBy }: Pick<Proposal, "from" | "startedBy">,
  agent: Agent,
): Verdict => {
  // INVARIANT: no task of this agent starts a test it didn't schedule, since its model chose the website,
  // so delegating to itself can't carry a test past the origin it was authorized for.
  if (startedBy === undefined) {
    return from === agent.name
      ? reject(
          "A test can't start another test; delegate it back to your requester instead.",
        )
      : accept();
  }

  // INVARIANT: a schedule one of this agent's tasks starts stays on the origin that task's sandbox was
  // held to, so nothing its model read can point the schedule's runs at another website.
  const origin = SandboxServices.getEngagedOrigin(startedBy);

  if (origin !== undefined && readScope(url).scope?.origin === origin) {
    return accept();
  }

  return reject(
    origin === undefined
      ? "Only a test held to a website can start a schedule of it."
      : `A schedule this test starts must stay on ${origin}, the website it was authorized to test.`,
  );
};

export const considerTest = async (
  model: LanguageModel,
  proposal: Proposal<TestRequest, unknown>,
  agent: Agent,
): Promise<Verdict> => {
  const { url, login, secondLogin } = proposal.input;

  const { refusal } = readTestScope(
    url,
    login?.loginUrl,
    secondLogin?.loginUrl,
  );

  if (refusal !== undefined) {
    return reject(refusal);
  }

  const started = considerStartedSchedule(url, proposal, agent);

  if (!started.accepted) {
    return started;
  }

  accountsOf(login, secondLogin);

  return considerLogin(model, proposal);
};
