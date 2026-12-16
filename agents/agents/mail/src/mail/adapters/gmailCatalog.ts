import type { gmail_v1 } from "@googleapis/gmail";
import { z } from "zod";
import { GMAIL_INBOX_LABEL_ID, GMAIL_UNREAD_LABEL_ID } from "../constants.js";
import type { MailCatalogEntry } from "../types.js";
import { defineMailEntry } from "../utils.js";
import type { GmailAdapter } from "./gmail.js";

const ME = { userId: "me" };

const labelInput = z.object({
  label: z.string().min(1).describe("The label's name, as listLabels lists it"),
});

const filterInput = z.object({
  from: z.string().optional().describe("Match email from this address or name"),
  to: z.string().optional().describe("Match email to this address or name"),
  subject: z
    .string()
    .optional()
    .describe("Match email whose subject has these words"),
  query: z
    .string()
    .optional()
    .describe("Match email this Gmail search query finds"),
  hasAttachment: z.boolean().optional(),
  addLabels: z
    .array(z.string().min(1))
    .optional()
    .describe(
      "Labels to add to each matching email, creating the ones that don't exist",
    ),
  archive: z.boolean().optional().describe("Skip the inbox"),
  markRead: z.boolean().optional(),
});

const vacationInput = z.object({
  enabled: z.boolean(),
  subject: z.string().optional(),
  message: z.string().optional().describe("The reply's plain text"),
  startTime: z.iso.datetime().optional(),
  endTime: z.iso.datetime().optional(),
  contactsOnly: z
    .boolean()
    .optional()
    .describe("Reply only to the account's contacts"),
});

const toEpochMs = (dateTime: string | undefined) =>
  dateTime === undefined ? null : String(Date.parse(dateTime));

/** The Gmail operations Mail's own tools don't cover, for a loop's catalog. */
export class GmailCatalog {
  public constructor(
    private readonly client: gmail_v1.Gmail,
    private readonly adapter: GmailAdapter,
  ) {}

  /**
   * Lists the entries, each saying whether it reads the mailbox, changes it or sends from it.
   *
   * @returns The catalog's entries.
   */
  public listEntries(): MailCatalogEntry[] {
    return [
      defineMailEntry({
        name: "getLabelCounts",
        summary:
          "Counts a label's emails and threads, and how many of each are unread",
        effect: "reads",
        input: labelInput,
        execute: async ({ label }) => {
          const { data } = await this.client.users.labels.get({
            ...ME,
            id: await this.findLabelId(label),
          });

          return {
            label: data.name,
            messages: data.messagesTotal,
            unreadMessages: data.messagesUnread,
            threads: data.threadsTotal,
            unreadThreads: data.threadsUnread,
          };
        },
      }),
      defineMailEntry({
        name: "renameLabel",
        summary: "Renames a label, which every email carrying it keeps",
        effect: "changes",
        input: labelInput.extend({ newName: z.string().min(1) }),
        execute: async ({ label, newName }) => {
          await this.client.users.labels.patch({
            ...ME,
            id: await this.findLabelId(label),
            requestBody: { name: newName },
          });

          return { renamed: label, to: newName };
        },
      }),
      defineMailEntry({
        name: "deleteLabel",
        summary:
          "Deletes a label, taking it off every email but keeping the emails",
        effect: "changes",
        input: labelInput,
        execute: async ({ label }) => {
          await this.client.users.labels.delete({
            ...ME,
            id: await this.findLabelId(label),
          });

          return { deleted: label };
        },
      }),
      defineMailEntry({
        name: "untrashThreads",
        summary: "Takes threads back out of the trash",
        effect: "changes",
        input: z.object({ threadIds: z.array(z.string().min(1)).min(1) }),
        execute: async ({ threadIds }) => {
          await Promise.all(
            threadIds.map((id) =>
              this.client.users.threads.untrash({ ...ME, id }),
            ),
          );

          return { untrashed: threadIds };
        },
      }),
      defineMailEntry({
        name: "listFilters",
        summary:
          "Lists the mailbox's filters, each with what it matches and what it does to new email",
        effect: "reads",
        input: z.object({}),
        execute: () => this.listFilters(),
      }),
      defineMailEntry({
        name: "createFilter",
        summary:
          "Creates a filter that labels, archives or marks read each new email matching it. It never forwards",
        effect: "changes",
        input: filterInput,
        execute: (filter) => this.createFilter(filter),
      }),
      defineMailEntry({
        name: "deleteFilter",
        summary: "Deletes a filter, by its id as listFilters lists it",
        effect: "changes",
        input: z.object({ filterId: z.string().min(1) }),
        execute: async ({ filterId }) => {
          await this.client.users.settings.filters.delete({
            ...ME,
            id: filterId,
          });

          return { deleted: filterId };
        },
      }),
      defineMailEntry({
        name: "getVacationResponder",
        summary:
          "Reads the vacation responder's auto-reply, whether it is on, and when",
        effect: "reads",
        input: z.object({}),
        execute: async () =>
          (await this.client.users.settings.getVacation(ME)).data,
      }),
      defineMailEntry({
        name: "setVacationResponder",
        summary:
          "Turns the vacation responder on or off, which replies by email to whoever writes",
        effect: "sends",
        input: vacationInput,
        execute: async (vacation) => {
          const { data } = await this.client.users.settings.updateVacation({
            ...ME,
            requestBody: {
              enableAutoReply: vacation.enabled,
              responseSubject: vacation.subject ?? null,
              responseBodyPlainText: vacation.message ?? null,
              restrictToContacts: vacation.contactsOnly ?? null,
              startTime: toEpochMs(vacation.startTime),
              endTime: toEpochMs(vacation.endTime),
            },
          });

          return data;
        },
      }),
      defineMailEntry({
        name: "listSendAs",
        summary:
          "Lists the addresses the account sends as, with each one's display name and signature",
        effect: "reads",
        input: z.object({}),
        execute: async () => {
          const { data } = await this.client.users.settings.sendAs.list(ME);

          return (data.sendAs ?? []).map(
            ({ sendAsEmail, displayName, signature, isDefault }) => ({
              sendAsEmail,
              displayName,
              signature,
              isDefault,
            }),
          );
        },
      }),
      defineMailEntry({
        name: "setSignature",
        summary:
          "Sets the signature, as HTML, of an address the account sends as",
        effect: "changes",
        input: z.object({
          sendAsEmail: z
            .string()
            .min(1)
            .describe("The address, as listSendAs lists it"),
          signature: z.string(),
        }),
        execute: async ({ sendAsEmail, signature }) => {
          await this.client.users.settings.sendAs.patch({
            ...ME,
            sendAsEmail,
            requestBody: { signature },
          });

          return { sendAsEmail, signature };
        },
      }),
      defineMailEntry({
        name: "getAutoForwarding",
        summary:
          "Reads whether new email is forwarded automatically, and to which address",
        effect: "reads",
        input: z.object({}),
        execute: async () =>
          (await this.client.users.settings.getAutoForwarding(ME)).data,
      }),
    ];
  }

  private async findLabelId(name: string) {
    return this.adapter.labelId(await this.adapter.labels(), name);
  }

  private async listFilters() {
    const [{ data }, labels] = await Promise.all([
      this.client.users.settings.filters.list(ME),
      this.adapter.labels(),
    ]);

    const labelNames = new Map(labels.map(({ id, name }) => [id, name]));

    const nameLabels = (ids: string[]) =>
      ids.map((id) => labelNames.get(id) ?? id);

    return (data.filter ?? []).map(({ id, criteria, action }) => ({
      id,
      criteria,
      addLabels: nameLabels(action?.addLabelIds ?? []),
      removeLabels: nameLabels(action?.removeLabelIds ?? []),
    }));
  }

  private async createFilter({
    from,
    to,
    subject,
    query,
    hasAttachment,
    addLabels = [],
    archive,
    markRead,
  }: z.infer<typeof filterInput>) {
    const removeLabelIds = [
      ...(archive ? [GMAIL_INBOX_LABEL_ID] : []),
      ...(markRead ? [GMAIL_UNREAD_LABEL_ID] : []),
    ];

    const { data } = await this.client.users.settings.filters.create({
      ...ME,
      requestBody: {
        criteria: {
          from: from ?? null,
          to: to ?? null,
          subject: subject ?? null,
          query: query ?? null,
          hasAttachment: hasAttachment ?? null,
        },
        action: {
          addLabelIds: await this.adapter.labelIdsCreating(addLabels),
          removeLabelIds,
        },
      },
    });

    return {
      filterId: data.id,
      criteria: data.criteria,
      addLabels,
      archive,
      markRead,
    };
  }
}
