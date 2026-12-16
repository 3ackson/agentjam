import { MarkdownPromptRenderer } from "@4arch/strompt";
import { AssistantServices } from "../../assistant/services.js";
import { accountInputSchema } from "../../auth/types.js";
import { emailConnection } from "../../connections/constants.js";
import {
  AUTO_DRAFT_REPLIES_SKILL,
  MAIL_SKILL_HOLD_CENTS,
} from "../constants.js";
import { defineSkill } from "../types.js";
import {
  accountChoice,
  autoDraftRuleGuidelines,
  constructMailPrice,
} from "../utils.js";

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(AUTO_DRAFT_REPLIES_SKILL, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Automatically drafts replies to new emails that match your descriptions, following your " +
            "instructions for each. Can also list, change, or remove auto-draft rules",
        );
      })
      .subsection("Account", (subsection) => {
        subsection.text(accountChoice());
      });
  });

  return renderer.render();
};

export const autoDraftReplies = defineSkill({
  name: AUTO_DRAFT_REPLIES_SKILL,
  description: description(),
  input: accountInputSchema.default({}),
  connections: [emailConnection],
  price: constructMailPrice(MAIL_SKILL_HOLD_CENTS, { low: 1, high: 20 }),
  perform: (task, context) =>
    AssistantServices.run(context, task, {
      description: description(),
      toolNames: [
        "listAutoDraftRules",
        "addAutoDraftRule",
        "updateAutoDraftRule",
        "removeAutoDraftRule",
        "disableAutoDrafts",
      ],
      guidelines: autoDraftRuleGuidelines(),
    }),
});
