import type { ConnectionHolder } from "@agentjam/sdk";
import { simpleParser, type AddressObject } from "mailparser";
import { createHash } from "node:crypto";
import MailComposer from "nodemailer/lib/mail-composer";
import { DRAFT_MESSAGE_ID_DOMAIN, MAX_EMAIL_CHARACTERS } from "./constants.js";
import type {
  AutoDraftStatus,
  EventSubscription,
  IncomingEmail,
  Mailbox,
  ReplyDraft,
  WatchSnapshot,
} from "./types.js";

const addressText = (addresses: AddressObject | AddressObject[] | undefined) =>
  [addresses ?? []]
    .flat()
    .map(({ text }) => text)
    .join(", ");

export class CursorExpiredError extends Error {}

export const parseIncomingEmail = async (
  source: Buffer | string,
): Promise<IncomingEmail> => {
  const parsed = await simpleParser(source);

  return {
    messageId: parsed.messageId,
    from: parsed.from?.text ?? "",
    to: addressText(parsed.to),
    replyTo: (parsed.replyTo ?? parsed.from)?.text ?? "",
    subject: parsed.subject ?? "",
    date: parsed.date?.toISOString() ?? "",
    references:
      typeof parsed.references === "string"
        ? [parsed.references]
        : (parsed.references ?? []),
    text: (parsed.text ?? "").slice(0, MAX_EMAIL_CHARACTERS),
    fullText: parsed.text ?? "",
  };
};

export const subscriptionHolder = ({
  requester,
  scheduleId,
}: EventSubscription): ConnectionHolder =>
  // INVARIANT: the SDK holds a trigger schedule's grant for the schedule's requester under the schedule's id,
  // and releases it once the schedule ends.
  ({ requester, id: scheduleId });

export const describeDrafting = (status: AutoDraftStatus) => {
  switch (status) {
    case "drafted":
      return "Drafted a reply to the email, saved for review and never sent.";

    case "alreadyDrafted":
      return "Drafted no reply, since the email already had one.";

    case "notMatching":
      return "Drafted no reply, since the email doesn't match the rule.";

    case "missing":
      return "Drafted no reply, since the email left the mailbox first.";

    default: {
      const unknown: never = status;

      throw new Error(`Unknown drafting status: ${String(unknown)}`);
    }
  }
};

export const isWatching = ({
  subscriptions,
}: Pick<WatchSnapshot, "subscriptions">) => subscriptions.length > 0;

export const draftMessageId = (
  { provider, emailAddress }: Mailbox,
  emailKey: string,
) => {
  const digest = createHash("sha256")
    .update(`${provider}:${emailAddress}:${emailKey}`)
    .digest("hex")
    .slice(0, 32);

  return `<${digest}@${DRAFT_MESSAGE_ID_DOMAIN}>`;
};

export const composeReplyDraft = ({
  email,
  from,
  body,
  messageId,
}: ReplyDraft) => {
  const subject = /^re:/i.test(email.subject)
    ? email.subject
    : `Re: ${email.subject}`;

  const threading = email.messageId && {
    inReplyTo: email.messageId,
    references: [...email.references, email.messageId],
  };

  return new MailComposer({
    from,
    to: email.replyTo,
    subject,
    text: body,
    messageId,
    ...threading,
  })
    .compile()
    .build();
};
