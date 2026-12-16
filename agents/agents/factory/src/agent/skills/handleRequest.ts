import { MarkdownPromptRenderer } from "@4arch/strompt";
import { CODER_AGENT_NAME } from "../../coder/constants.js";
import {
  atlassianOAuth,
  datadogAlertsConnection,
  githubOAuth,
  grafanaAlertsConnection,
  pagerDutyOAuth,
  posthogApiConnection,
  sentryOAuth,
} from "../../connections/constants.js";
import { RequestServices } from "../../requests/services.js";
import { requestInputSchema } from "../../requests/types.js";
import {
  FIX_SENTRY_ERRORS_SKILL_NAME,
  HANDLE_REQUEST_PRICE,
  HANDLE_REQUEST_SKILL_NAME,
  RELIABILITY_DIGEST_SKILL_NAME,
  TRIAGE_BACKLOG_SKILL_NAME,
  WRITE_POSTMORTEM_SKILL_NAME,
} from "../constants.js";
import { defineSkill } from "../types.js";

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(HANDLE_REQUEST_SKILL_NAME, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Does any request about your GitHub repositories in your own words, the task's text, and is what a " +
            "task that names no skill runs. It runs the factory's own skills as subtasks, such as " +
            `${TRIAGE_BACKLOG_SKILL_NAME} or ${WRITE_POSTMORTEM_SKILL_NAME}, has ${CODER_AGENT_NAME} change, ` +
            "explore or review the code, reads the incidents the factory handled for you, and works on your " +
            "files. It delegates what none of those does to other agents, and can split work that covers many " +
            "things, such as a project's open Sentry issues, among workers that run at the same time. " +
            "A request nothing it reaches does is declined with the reason.",
        );
      })
      .subsection("Your accounts", (subsection) => {
        subsection.text(
          "It reads your GitHub, Sentry, PagerDuty, Jira, Datadog, Grafana, Splunk and PostHog accounts when a " +
            "request needs them, and asks you to connect one only once it reads it. It may also write to them, " +
            "such as an issue, a comment or a monitor, only when the request asks for that, and only as far as " +
            "the access you granted allows.",
        );
      })
      .subsection("Schedules", (subsection) => {
        subsection.text(
          "What you want done again and again becomes a schedule of the skill that does it: a digest every " +
            `morning a schedule of ${RELIABILITY_DIGEST_SKILL_NAME}, and fixing new Sentry errors as they come ` +
            `in a schedule of ${FIX_SENTRY_ERRORS_SKILL_NAME}. A request no skill does can itself run on a cron ` +
            "schedule. Leave schedules out to keep it from opening any.",
        );
      })
      .subsection("Pull requests", (subsection) => {
        subsection.text(
          `A pull request ${CODER_AGENT_NAME} opens is only opened when the request asks for a change, and is ` +
            "followed as every pull request the factory opens: its CI is waited for and its review feedback " +
            "addressed.",
        );
      })
      .subsection("Attached files", (subsection) => {
        subsection.text(
          "The files attached to the task and the tasks it follows up on are read in an offline sandbox, which " +
            "also holds the long results and batches of calls it reads your accounts with, and go " +
            `to ${CODER_AGENT_NAME}, all but email.json. A skill it runs gets the files of this task it reads, ` +
            "such as the spec Build Feature builds or the report Investigate Bug Report investigates.",
        );
      })
      .subsection("Result", (subsection) => {
        subsection.text(
          "answer.md, after what each skill it ran and each pull request or review delivered, and the files " +
            "it made. The structured output you ask for is filled from the answer.",
        );
      });
  });

  return renderer.render();
};

export const handleRequest = defineSkill({
  name: HANDLE_REQUEST_SKILL_NAME,
  description: description(),
  summary:
    "Any request about your GitHub repositories in your own words: a bug, a change, a question about the " +
    "code, or work to repeat on a schedule. Put the repository in the input",
  default: true,
  input: requestInputSchema,
  runsAs: ["oneOff", "cron"],
  optionalConnections: [
    githubOAuth,
    sentryOAuth,
    pagerDutyOAuth,
    atlassianOAuth,
    datadogAlertsConnection,
    grafanaAlertsConnection,
    posthogApiConnection,
  ],
  price: HANDLE_REQUEST_PRICE,
  perform: (task, { modelFor, agent }) =>
    RequestServices.handleRequest(modelFor(task.input.model), task, agent),
});
