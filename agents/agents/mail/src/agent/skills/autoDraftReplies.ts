import { MarkdownPromptRenderer } from "@4arch/strompt";
import { AutoDraftServices } from "../../autoDraft/services.js";
import {
  autoDraftInputSchema,
  autoDraftOutputSchema,
} from "../../autoDraft/types.js";
import { emailConnection } from "../../connections/constants.js";
import { EMAIL_RECEIVED_TRIGGER_NAME } from "../../events/constants.js";
import { EventServices } from "../../events/services.js";
import {
  AUTO_DRAFT_REPLIES_SKILL,
  DEFAULT_AUTO_DRAFT_MODEL,
} from "../constants.js";
import { defineSkill } from "../types.js";
import { accountChoice, constructMailPrice } from "../utils.js";

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(AUTO_DRAFT_REPLIES_SKILL, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Drafts a reply to each new email in your inbox that matches the filter you describe, following " +
            "your instructions for writing it. Replies are saved as drafts for you to review, never sent.",
        );
      })
      .subsection("Scheduling", (subsection) => {
        subsection.unorderedList(
          "Propose it as a trigger schedule, never as a one-off task",
          (rules) => {
            rules
              .bullet(
                `Set trigger {"name":"${EMAIL_RECEIVED_TRIGGER_NAME}","config":{}}`,
              )
              .bullet(
                "Each email that reaches the inbox after the schedule starts begins one run, which handles " +
                  "just that email, except emails sent from the mailbox's own addresses",
              )
              .bullet(
                "An email gets at most one draft, from whichever matching schedule drafts first",
              );
          },
        );
      })
      .subsection("Account", (subsection) => {
        subsection.text(accountChoice());
      })
      .subsection("Result", (subsection) => {
        subsection.text(
          "Each run's result says whether it drafted a reply. Its structured output is " +
            '{"messageId","status"}, where status is "drafted", "alreadyDrafted" when the email already had ' +
            'a drafted reply, "notMatching" when the email doesn\'t match the filter, or "missing" when the ' +
            "email left the mailbox first.",
        );
      });
  });

  return renderer.render();
};

export const autoDraftReplies = defineSkill({
  name: AUTO_DRAFT_REPLIES_SKILL,
  description: description(),
  input: autoDraftInputSchema,
  output: autoDraftOutputSchema,
  connections: [emailConnection],
  price: constructMailPrice({ low: 0, high: 5 }, DEFAULT_AUTO_DRAFT_MODEL),
  runsAs: ["trigger"],
  triggers: {
    [EMAIL_RECEIVED_TRIGGER_NAME]: EventServices.emailReceivedTrigger(),
  },
  perform: (task, { autoDraftModel }) =>
    AutoDraftServices.draftReply(task, autoDraftModel),
});
