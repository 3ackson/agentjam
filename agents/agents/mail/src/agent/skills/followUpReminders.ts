import { MarkdownPromptRenderer } from "@4arch/strompt";
import { QUERY_TOOL_NAMES } from "../../assistant/constants.js";
import { AssistantServices } from "../../assistant/services.js";
import { accountInputSchema } from "../../auth/types.js";
import { emailConnection } from "../../connections/constants.js";
import {
  FOLLOW_UP_REMINDERS_SKILL,
  MAIL_SKILL_HOLD_CENTS,
} from "../constants.js";
import { defineSkill } from "../types.js";
import {
  accountChoice,
  constructMailPrice,
  followUpGuidelines,
  timetableScheduling,
} from "../utils.js";

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(FOLLOW_UP_REMINDERS_SKILL, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Finds the emails you sent that nobody has answered: the conversations where the last word is " +
            "yours, with how long each has waited. When you ask for drafts, it also writes a short " +
            "follow-up in each thread and saves it as a draft for you to review and send. It never " +
            "sends anything",
        );
      })
      .subsection("Scheduling", (subsection) => {
        subsection.text(timetableScheduling());
      })
      .subsection("Account", (subsection) => {
        subsection.text(accountChoice());
      });
  });

  return renderer.render();
};

export const followUpReminders = defineSkill({
  name: FOLLOW_UP_REMINDERS_SKILL,
  description: description(),
  input: accountInputSchema.default({}),
  connections: [emailConnection],
  price: constructMailPrice(MAIL_SKILL_HOLD_CENTS, { low: 1, high: 20 }),
  perform: (task, context) =>
    AssistantServices.run(context, task, {
      description: description(),
      toolNames: [
        "searchEmails",
        "readThread",
        ...QUERY_TOOL_NAMES,
        "findUnanswered",
        "saveDraft",
      ],
      guidelines: [
        ...followUpGuidelines(),
        "Nothing is sent. Finish with the drafts you saved, and that the user reviews and sends them",
      ],
      dated: true,
    }),
});
