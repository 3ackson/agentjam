import {
  constructMeteredPrice,
  constructModelRates,
  type TypicalCents,
} from "@agentjam/lib-costs";
import {
  ModelServices,
  SUPPORTED_MODELS,
  type SupportedModel,
} from "@agentjam/lib-models";
import { z } from "zod";
import {
  DEFAULT_MAIL_MODEL,
  MAIL_MAX_HOLD_CENTS,
  MAIL_PRICE_NOTE,
} from "./constants.js";

export const timetableScheduling = () =>
  "Propose it as a task to run it now, or as a schedule with a cron to run it on a timetable, such as " +
  '{"expression":"0 8 * * 1-5","timeZone":"Europe/Berlin"} for every weekday morning.';

export const accountChoice = () =>
  "When the user names a mailbox or a provider, set account to its address, or to `gmail` or `outlook`. " +
  "When they mean several mailboxes, such as all their email, propose one task or schedule per mailbox, each naming its account.";

export const autoDraftRuleGuidelines = () => [
  "List the current rules first, and change an existing rule rather than adding a near-duplicate",
  "Separate each request into a filter, describing which emails get a reply, and instructions, describing how to write replies",
  "Each rule runs as a schedule that starts once this task completes, so it drafts replies only to emails " +
    "arriving after that",
  "Each email gets at most one draft, from whichever matching rule drafts first",
  "Each new email a rule checks is a small charge to the requester",
  "Replies are only ever saved as drafts for the user to review, never sent",
  "After listing or changing the rules, finish by stating the rules now in effect",
];

export const followUpGuidelines = () => [
  "Find the conversations still waiting for an answer with findUnanswered, over the user's " +
    "sent email. Unless the request names a period, check the email sent in the last 30 days, " +
    "and report what has waited 3 days or more",
  "Leave out what needs no answer: an email of the user's that closes a conversation, such " +
    "as a thank-you, and email to an address nobody reads, such as a no-reply address. Read " +
    "a thread with readThread when its subject doesn't settle it",
  "Answer with each conversation's recipient and subject, how many days it has waited, and " +
    "what the user asked for, longest waiting first",
  "Save a follow-up as a draft only when the request asks for drafts. Read the thread " +
    "first, write it as the reply-drafting guide says, and save it with saveDraft under " +
    'the thread\'s "threadId", leaving "to" and "subject" empty so it goes to the people ' +
    "the user's email went to. Save one draft a thread",
];

export const constructMailPrice = (
  typicalCents: TypicalCents,
  model: SupportedModel = DEFAULT_MAIL_MODEL,
) =>
  constructMeteredPrice({
    // INVARIANT: a Mail skill holds no more than its typical high, so a cap within its typical range is accepted.
    holdCents: Math.min(typicalCents.high, MAIL_MAX_HOLD_CENTS),
    rates: constructModelRates(model),
    typicalCents,
    note: MAIL_PRICE_NOTE,
  });

export const readModelSetting = (
  name: string,
  defaultModel: SupportedModel,
) => {
  const setting = z
    .enum(SUPPORTED_MODELS)
    .safeParse(process.env[name] || defaultModel);

  if (!setting.success) {
    throw new Error(
      `${name} must be one of ${SUPPORTED_MODELS.join(", ")}, not "${process.env[name]}"`,
    );
  }

  if (!ModelServices.isConfigured(setting.data)) {
    throw new Error(
      `${name} is ${setting.data}, but its provider has no API key`,
    );
  }

  return setting.data;
};
