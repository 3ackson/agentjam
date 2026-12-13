import { MarkdownPromptRenderer } from "@4arch/strompt";
import { CODER_AGENT_NAME } from "../../coder/constants.js";
import { RequestServices } from "../../requests/services.js";
import { requestInputSchema } from "../../requests/types.js";
import {
  BUILD_FEATURE_SKILL_NAME,
  FIX_SENTRY_ERRORS_SKILL_NAME,
  HANDLE_REQUEST_PRICE,
  HANDLE_REQUEST_SKILL_NAME,
  INVESTIGATE_BUG_REPORT_SKILL_NAME,
  TRIAGE_BACKLOG_SKILL_NAME,
  WORK_ASSIGNED_ISSUES_SKILL_NAME,
  WRITE_POSTMORTEM_SKILL_NAME,
} from "../constants.js";
import { defineSkill } from "../types.js";

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(HANDLE_REQUEST_SKILL_NAME, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Takes a request about a GitHub repository in your own words, the task's text, and hands it to the " +
            "one skill that does what it asks: one of the factory's own that runs as a task, such as " +
            `${INVESTIGATE_BUG_REPORT_SKILL_NAME}, ${BUILD_FEATURE_SKILL_NAME}, ${WRITE_POSTMORTEM_SKILL_NAME} ` +
            `or ${TRIAGE_BACKLOG_SKILL_NAME}, or ${CODER_AGENT_NAME}'s Implement Change for a change to the ` +
            "code, Explore Repository for a question about it, or Review Pull Request for an open pull request. " +
            "A request none of them does is declined with the reason.",
        );
      })
      .subsection("Routing", (subsection) => {
        subsection.text(
          "The chosen skill's input is written from what the request says, with this task's repository and " +
            "model. A request that only reports a problem is investigated rather than changed, and a pull " +
            "request is only opened when the request asks for a change to the code. A change's pull request " +
            `is followed as every pull request the factory has ${CODER_AGENT_NAME} open: its CI is waited for ` +
            "and its review feedback addressed. The accounts the chosen skill connects are asked for once it's " +
            "chosen.",
        );
      })
      .subsection("Schedules", (subsection) => {
        subsection.text(
          `Skills that only run on a schedule, such as ${WORK_ASSIGNED_ISSUES_SKILL_NAME} or ` +
            `${FIX_SENTRY_ERRORS_SKILL_NAME}, aren't started by a request. Schedule them yourself.`,
        );
      })
      .subsection("Attached files", (subsection) => {
        subsection.text(
          "The files attached to the task and the tasks it follows up on go to the chosen skill, all but " +
            `email.json when it's one of ${CODER_AGENT_NAME}'s.`,
        );
      })
      .subsection("Result", (subsection) => {
        subsection.text(
          "What the chosen skill delivers: one of the factory's skills' own reports, or pull-request.md, " +
            `answer.md or review.md from ${CODER_AGENT_NAME}.`,
        );
      });
  });

  return renderer.render();
};

export const handleRequest = defineSkill({
  name: HANDLE_REQUEST_SKILL_NAME,
  description: description(),
  input: requestInputSchema,
  runsAs: ["oneOff"],
  price: HANDLE_REQUEST_PRICE,
  perform: (task, { modelFor, agent, skills }) =>
    RequestServices.handleRequest(
      modelFor(task.input.model),
      task,
      agent,
      skills,
    ),
});
