import { z } from "zod";
import type { MailCatalogEntry } from "../types.js";
import { defineMailEntry } from "../utils.js";
import type { GraphClient } from "./graphClient.js";

const FOLDER_FIELDS =
  "id,displayName,totalItemCount,unreadItemCount,childFolderCount";

const folderIdInput = z.object({
  folderId: z
    .string()
    .min(1)
    .describe("The folder's id, as listFolders lists it"),
});

const ruleInput = z.object({
  name: z.string().min(1),
  from: z
    .array(z.string().min(1))
    .optional()
    .describe("Match email from any of these addresses"),
  subjectContains: z.array(z.string().min(1)).optional(),
  bodyContains: z.array(z.string().min(1)).optional(),
  moveToFolderId: z
    .string()
    .optional()
    .describe("Move each match to this folder, by its id"),
  categories: z
    .array(z.string().min(1))
    .optional()
    .describe("Categories to add to each match"),
  markRead: z.boolean().optional(),
});

const automaticRepliesInput = z.object({
  status: z.enum(["disabled", "alwaysEnabled", "scheduled"]),
  internalReplyMessage: z
    .string()
    .optional()
    .describe("The reply to people in the organization"),
  externalReplyMessage: z
    .string()
    .optional()
    .describe("The reply to everyone else"),
  externalAudience: z.enum(["none", "contactsOnly", "all"]).optional(),
  start: z.iso
    .datetime()
    .optional()
    .describe("When a scheduled reply starts, in UTC"),
  end: z.iso
    .datetime()
    .optional()
    .describe("When a scheduled reply ends, in UTC"),
});

const inUtc = (dateTime: string | undefined) =>
  dateTime && { dateTime, timeZone: "UTC" };

/** The Outlook operations Mail's own tools don't cover, for a loop's catalog. */
export class OutlookCatalog {
  public constructor(
    private readonly client: GraphClient,
    private readonly moveThread: (
      threadId: string,
      folderId: string,
    ) => Promise<void>,
  ) {}

  /**
   * Lists the entries, each saying whether it reads the mailbox, changes it or sends from it.
   *
   * @returns The catalog's entries.
   */
  public listEntries(): MailCatalogEntry[] {
    return [
      defineMailEntry({
        name: "listFolders",
        summary:
          "Lists mail folders with how many emails each holds and how many are unread",
        effect: "reads",
        input: z.object({
          parentFolderId: z
            .string()
            .optional()
            .describe(
              "List this folder's subfolders, rather than the top-level folders",
            ),
        }),
        execute: async ({ parentFolderId }) => {
          const path =
            parentFolderId === undefined
              ? "/me/mailFolders"
              : `/me/mailFolders/${parentFolderId}/childFolders`;

          const { value } = await this.client.get<{ value: unknown[] }>(path, {
            $select: FOLDER_FIELDS,
            $top: "100",
          });

          return value;
        },
      }),
      defineMailEntry({
        name: "createFolder",
        summary:
          "Creates a mail folder, at the top level or inside another folder",
        effect: "changes",
        input: z.object({
          name: z.string().min(1),
          parentFolderId: z.string().optional(),
        }),
        execute: ({ name, parentFolderId }) =>
          this.client.post(
            parentFolderId === undefined
              ? "/me/mailFolders"
              : `/me/mailFolders/${parentFolderId}/childFolders`,
            { displayName: name },
          ),
      }),
      defineMailEntry({
        name: "renameFolder",
        summary: "Renames a mail folder",
        effect: "changes",
        input: folderIdInput.extend({ name: z.string().min(1) }),
        execute: async ({ folderId, name }) => {
          await this.client.patch(`/me/mailFolders/${folderId}`, {
            displayName: name,
          });

          return { renamed: folderId, to: name };
        },
      }),
      defineMailEntry({
        name: "deleteFolder",
        summary:
          "Deletes a mail folder, moving it and the email in it to the deleted items",
        effect: "changes",
        input: folderIdInput,
        execute: async ({ folderId }) => {
          await this.client.delete(`/me/mailFolders/${folderId}`);

          return { deleted: folderId };
        },
      }),
      defineMailEntry({
        name: "moveThreads",
        summary:
          "Moves threads to a folder, such as out of the deleted items and back to the inbox",
        effect: "changes",
        input: folderIdInput.extend({
          threadIds: z.array(z.string().min(1)).min(1),
        }),
        execute: async ({ folderId, threadIds }) => {
          await Promise.all(
            threadIds.map((threadId) => this.moveThread(threadId, folderId)),
          );

          return { moved: threadIds, to: folderId };
        },
      }),
      defineMailEntry({
        name: "listInboxRules",
        summary:
          "Lists the inbox rules, each with what it matches and what it does to new email",
        effect: "reads",
        input: z.object({}),
        execute: async () =>
          (
            await this.client.get<{ value: unknown[] }>(
              "/me/mailFolders/inbox/messageRules",
            )
          ).value,
      }),
      defineMailEntry({
        name: "createInboxRule",
        summary:
          "Creates an inbox rule that moves, categorizes or marks read each new email matching it. It never forwards",
        effect: "changes",
        input: ruleInput,
        execute: ({
          name,
          from,
          subjectContains,
          bodyContains,
          moveToFolderId,
          categories,
          markRead,
        }) =>
          this.client.post("/me/mailFolders/inbox/messageRules", {
            displayName: name,
            sequence: 1,
            isEnabled: true,
            conditions: {
              fromAddresses: from?.map((address) => ({
                emailAddress: { address },
              })),
              subjectContains,
              bodyContains,
            },
            actions: {
              moveToFolder: moveToFolderId,
              assignCategories: categories,
              markAsRead: markRead,
            },
          }),
      }),
      defineMailEntry({
        name: "deleteInboxRule",
        summary: "Deletes an inbox rule, by its id as listInboxRules lists it",
        effect: "changes",
        input: z.object({ ruleId: z.string().min(1) }),
        execute: async ({ ruleId }) => {
          await this.client.delete(
            `/me/mailFolders/inbox/messageRules/${ruleId}`,
          );

          return { deleted: ruleId };
        },
      }),
      defineMailEntry({
        name: "getMailboxSettings",
        summary:
          "Reads the mailbox's automatic replies, time zone, language and working hours",
        effect: "reads",
        input: z.object({}),
        execute: () => this.client.get("/me/mailboxSettings"),
      }),
      defineMailEntry({
        name: "setAutomaticReplies",
        summary:
          "Turns automatic replies on, off or on a schedule, which reply by email to whoever writes",
        effect: "sends",
        input: automaticRepliesInput,
        execute: async ({
          status,
          internalReplyMessage,
          externalReplyMessage,
          externalAudience,
          start,
          end,
        }) => {
          await this.client.patch("/me/mailboxSettings", {
            automaticRepliesSetting: {
              status,
              internalReplyMessage,
              externalReplyMessage,
              externalAudience,
              scheduledStartDateTime: inUtc(start),
              scheduledEndDateTime: inUtc(end),
            },
          });

          return { status };
        },
      }),
    ];
  }
}
