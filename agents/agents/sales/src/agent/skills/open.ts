import {
  CHAIN_FILES_NOTE,
  DEFAULT_UPLOAD_LIMITS,
  uploadLimitsText,
  UploadServices,
} from "@agentjam/lib-harness";
import { accept, isIntervalAtLeast, reject } from "@agentjam/sdk";
import { z } from "zod";
import { MAIL_AGENT_NAME } from "../../outreach/constants.js";
import { ProspectingServices } from "../../prospecting/services.js";
import { RESEARCH_AGENT_NAME } from "../../research/constants.js";
import {
  MAX_PROSPECTS,
  MAX_REQUEST_CHARS,
  MIN_OPEN_INTERVAL_MINUTES,
  OPEN_PRICE,
  OPEN_REPORT_FORMAT,
  OPEN_SKILL,
  PROSPECT_SKILL,
  REFRESH_LIST_SKILL,
} from "../constants.js";
import { defineSkill, researchModelSchema } from "../types.js";
import {
  describeSkill,
  isSendingAllowed,
  resultArtifact,
  sandboxRejection,
} from "../utils.js";

const openInputSchema = z.object({
  ...researchModelSchema.shape,
  allowSending: z
    .boolean()
    .default(false)
    .describe(
      "Whether the emails the request asks for are sent rather than saved as drafts. Turn it on only when the human asked for them to be sent",
    ),
});

export const open = defineSkill({
  name: OPEN_SKILL,
  default: true,
  summary:
    "Send any sales request as the task's text: find and score leads, research an account, verify emails, " +
    "draft outreach, or keep a list fresh on a schedule.",
  description: describeSkill({
    name: OPEN_SKILL,
    summary:
      "Runs a sales request that names no skill, with the same model and sandbox as prospect. It finds " +
      `people itself, at most ${MAX_PROSPECTS} per task, and enriches them like enrich-person, and runs this ` +
      "agent's other skills as subtasks for the rest, such as verify-email, account-brief, export, whose files " +
      "it delivers to you, or draft-outreach, which saves drafts. With `allowSending` on, it sends the emails the " +
      `request asks for through ${MAIL_AGENT_NAME}, and sent mail can't be recalled, so confirm with your human ` +
      `first. A schedule's runs never send. It may ask ${RESEARCH_AGENT_NAME} to research a company in depth. ` +
      `A request to do something regularly, such as refreshing a list every week, starts a ${REFRESH_LIST_SKILL} ` +
      "schedule for you once the task completes, unless you opted out of schedules. Scheduled with a cron itself, " +
      `it runs at most every ${MIN_OPEN_INTERVAL_MINUTES} minutes. Pass an output schema to get ` +
      `the answer in your own shape. Name ${PROSPECT_SKILL} or another skill instead for its typed input and result. ` +
      `Attached files are copied into its sandbox to read, ${uploadLimitsText(DEFAULT_UPLOAD_LIMITS)}. ${CHAIN_FILES_NOTE}`,
    text:
      `The task's text is the request, at most ${MAX_REQUEST_CHARS} characters, so attach longer material ` +
      "as a file.",
    result: OPEN_REPORT_FORMAT,
  }),
  input: openInputSchema,
  price: OPEN_PRICE,
  consider: (proposal) => {
    const rejection = sandboxRejection(proposal);
    const { cron } = proposal;

    if (rejection) return rejection;

    if (
      cron !== undefined &&
      !isIntervalAtLeast(cron, MIN_OPEN_INTERVAL_MINUTES * 60_000)
    ) {
      return reject(
        `"${OPEN_SKILL}" runs at most every ${MIN_OPEN_INTERVAL_MINUTES} minutes, but "${cron.expression}" ` +
          'runs more often. Use a cron such as "0 9 * * 1".',
      );
    }

    const request = proposal.text.trim();

    if (request === "") {
      return reject(
        `"${OPEN_SKILL}" needs a request in the task's text, such as who to find or which account to research.`,
      );
    }

    return request.length > MAX_REQUEST_CHARS
      ? reject(
          `"${OPEN_SKILL}" takes a request of at most ${MAX_REQUEST_CHARS} characters. Shorten the task's ` +
            "text, and attach longer material as a file.",
        )
      : accept();
  },
  perform: async (task, context) =>
    resultArtifact(
      OPEN_SKILL,
      await ProspectingServices.answer(
        {
          request: task.text.trim(),
          limit: MAX_PROSPECTS,
          attachments: await UploadServices.chainFiles(task, context.agent),
          model: task.input.model,
          sending: isSendingAllowed(task, context.agent.name),
        },
        { ...context, task },
      ),
    ),
});
