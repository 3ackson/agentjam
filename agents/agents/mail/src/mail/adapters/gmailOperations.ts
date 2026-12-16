import type { ApiOperation } from "@agentjam/lib-harness";

export const GMAIL_OPERATIONS: ApiOperation[] = [
  {
    id: "gmail.users.drafts.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/drafts",
    summary: "Lists the drafts in the user's mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "includeSpamTrash",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description: "Include drafts from `SPAM` and `TRASH` in the results.",
          type: "boolean",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "100",
          description: "Maximum number of drafts to return.",
          format: "uint32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Page token to retrieve a specific page of results in the list.",
          type: "string",
        },
      },
      {
        name: "q",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return draft messages matching the specified query.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.drafts.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/drafts",
    summary: "Creates a draft with the `DRAFT` label.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "A draft email in the user's mailbox.",
        properties: {
          id: { description: "The immutable ID of the draft.", type: "string" },
          message: {
            description: "An email message.",
            properties: {
              classificationLabelValues: {
                description: "Classification Label values on the message.",
                items: {
                  description:
                    "Classification Labels applied to the email message.",
                  properties: {
                    fields: {
                      description:
                        "Field values for the given classification label ID.",
                      items: {
                        description: "Field values for a classification label.",
                        properties: {
                          fieldId: { description: "Required.", type: "string" },
                          selection: {
                            description:
                              "Selection choice ID for the selection option.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      type: "array",
                    },
                    labelId: { description: "Required.", type: "string" },
                  },
                  type: "object",
                },
                type: "array",
              },
              historyId: {
                description:
                  "The ID of the last history record that modified this message.",
                format: "uint64",
                type: "string",
              },
              id: {
                description: "The immutable ID of the message.",
                type: "string",
              },
              internalDate: {
                description:
                  "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
                format: "int64",
                type: "string",
              },
              labelIds: {
                description: "List of IDs of labels applied to this message.",
                items: { type: "string" },
                type: "array",
              },
              payload: {
                description: "A single MIME message part.",
                properties: {
                  body: {
                    description: "The body of a single MIME message part.",
                    properties: {
                      attachmentId: {
                        description:
                          "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                        type: "string",
                      },
                      data: {
                        description:
                          "The body data of a MIME message part as a base64url encoded string.",
                        format: "byte",
                        type: "string",
                      },
                      size: {
                        description:
                          "Number of bytes for the message part data (encoding notwithstanding).",
                        format: "int32",
                        type: "integer",
                      },
                    },
                    type: "object",
                  },
                  filename: {
                    description: "The filename of the attachment.",
                    type: "string",
                  },
                  headers: {
                    description: "List of headers on this message part.",
                    items: {
                      properties: {
                        name: {
                          description:
                            "The name of the header before the `:` separator.",
                          type: "string",
                        },
                        value: {
                          description:
                            "The value of the header after the `:` separator.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  mimeType: {
                    description: "The MIME type of the message part.",
                    type: "string",
                  },
                  partId: {
                    description: "The immutable ID of the message part.",
                    type: "string",
                  },
                  parts: {
                    description: "The child MIME message parts of this part.",
                    items: {},
                    type: "array",
                  },
                },
                type: "object",
              },
              raw: {
                description:
                  "The entire email message in an RFC 2822 formatted and base64url encoded string.",
                format: "byte",
                type: "string",
              },
              sizeEstimate: {
                description: "Estimated size in bytes of the message.",
                format: "int32",
                type: "integer",
              },
              snippet: {
                description: "A short part of the message text.",
                type: "string",
              },
              threadId: {
                description: "The ID of the thread the message belongs to.",
                type: "string",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.drafts.send",
    method: "POST",
    path: "/gmail/v1/users/{userId}/drafts/send",
    summary:
      "Sends the specified, existing draft to the recipients in the `To`, `Cc`, and `Bcc` headers.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "A draft email in the user's mailbox.",
        properties: {
          id: { description: "The immutable ID of the draft.", type: "string" },
          message: {
            description: "An email message.",
            properties: {
              classificationLabelValues: {
                description: "Classification Label values on the message.",
                items: {
                  description:
                    "Classification Labels applied to the email message.",
                  properties: {
                    fields: {
                      description:
                        "Field values for the given classification label ID.",
                      items: {
                        description: "Field values for a classification label.",
                        properties: {
                          fieldId: { description: "Required.", type: "string" },
                          selection: {
                            description:
                              "Selection choice ID for the selection option.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      type: "array",
                    },
                    labelId: { description: "Required.", type: "string" },
                  },
                  type: "object",
                },
                type: "array",
              },
              historyId: {
                description:
                  "The ID of the last history record that modified this message.",
                format: "uint64",
                type: "string",
              },
              id: {
                description: "The immutable ID of the message.",
                type: "string",
              },
              internalDate: {
                description:
                  "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
                format: "int64",
                type: "string",
              },
              labelIds: {
                description: "List of IDs of labels applied to this message.",
                items: { type: "string" },
                type: "array",
              },
              payload: {
                description: "A single MIME message part.",
                properties: {
                  body: {
                    description: "The body of a single MIME message part.",
                    properties: {
                      attachmentId: {
                        description:
                          "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                        type: "string",
                      },
                      data: {
                        description:
                          "The body data of a MIME message part as a base64url encoded string.",
                        format: "byte",
                        type: "string",
                      },
                      size: {
                        description:
                          "Number of bytes for the message part data (encoding notwithstanding).",
                        format: "int32",
                        type: "integer",
                      },
                    },
                    type: "object",
                  },
                  filename: {
                    description: "The filename of the attachment.",
                    type: "string",
                  },
                  headers: {
                    description: "List of headers on this message part.",
                    items: {
                      properties: {
                        name: {
                          description:
                            "The name of the header before the `:` separator.",
                          type: "string",
                        },
                        value: {
                          description:
                            "The value of the header after the `:` separator.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  mimeType: {
                    description: "The MIME type of the message part.",
                    type: "string",
                  },
                  partId: {
                    description: "The immutable ID of the message part.",
                    type: "string",
                  },
                  parts: {
                    description: "The child MIME message parts of this part.",
                    items: {},
                    type: "array",
                  },
                },
                type: "object",
              },
              raw: {
                description:
                  "The entire email message in an RFC 2822 formatted and base64url encoded string.",
                format: "byte",
                type: "string",
              },
              sizeEstimate: {
                description: "Estimated size in bytes of the message.",
                format: "int32",
                type: "integer",
              },
              snippet: {
                description: "A short part of the message text.",
                type: "string",
              },
              threadId: {
                description: "The ID of the thread the message belongs to.",
                type: "string",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.drafts.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/drafts/{id}",
    summary: "Gets the specified draft.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the draft to retrieve.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "full",
          description: "The format to return the draft in.",
          enum: ["minimal", "full", "raw", "metadata"],
          enumDescriptions: [
            "Returns only email message ID and labels; does not return the email headers, body, or payload.",
            "Returns the full email message data with body content parsed in the `payload` field; the `raw` field is not used. Format cannot be used when accessing the api using the gmail.metadata scope.",
            "Returns the full email message data with body content in the `raw` field as a base64url encoded string; the `payload` field is not used. Format cannot be used when accessing the api using the gmail.metadata scope.",
            "Returns only email message ID, labels, and email headers.",
          ],
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.drafts.update",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/drafts/{id}",
    summary: "Replaces a draft's content.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the draft to update.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "A draft email in the user's mailbox.",
        properties: {
          id: { description: "The immutable ID of the draft.", type: "string" },
          message: {
            description: "An email message.",
            properties: {
              classificationLabelValues: {
                description: "Classification Label values on the message.",
                items: {
                  description:
                    "Classification Labels applied to the email message.",
                  properties: {
                    fields: {
                      description:
                        "Field values for the given classification label ID.",
                      items: {
                        description: "Field values for a classification label.",
                        properties: {
                          fieldId: { description: "Required.", type: "string" },
                          selection: {
                            description:
                              "Selection choice ID for the selection option.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      type: "array",
                    },
                    labelId: { description: "Required.", type: "string" },
                  },
                  type: "object",
                },
                type: "array",
              },
              historyId: {
                description:
                  "The ID of the last history record that modified this message.",
                format: "uint64",
                type: "string",
              },
              id: {
                description: "The immutable ID of the message.",
                type: "string",
              },
              internalDate: {
                description:
                  "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
                format: "int64",
                type: "string",
              },
              labelIds: {
                description: "List of IDs of labels applied to this message.",
                items: { type: "string" },
                type: "array",
              },
              payload: {
                description: "A single MIME message part.",
                properties: {
                  body: {
                    description: "The body of a single MIME message part.",
                    properties: {
                      attachmentId: {
                        description:
                          "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                        type: "string",
                      },
                      data: {
                        description:
                          "The body data of a MIME message part as a base64url encoded string.",
                        format: "byte",
                        type: "string",
                      },
                      size: {
                        description:
                          "Number of bytes for the message part data (encoding notwithstanding).",
                        format: "int32",
                        type: "integer",
                      },
                    },
                    type: "object",
                  },
                  filename: {
                    description: "The filename of the attachment.",
                    type: "string",
                  },
                  headers: {
                    description: "List of headers on this message part.",
                    items: {
                      properties: {
                        name: {
                          description:
                            "The name of the header before the `:` separator.",
                          type: "string",
                        },
                        value: {
                          description:
                            "The value of the header after the `:` separator.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  mimeType: {
                    description: "The MIME type of the message part.",
                    type: "string",
                  },
                  partId: {
                    description: "The immutable ID of the message part.",
                    type: "string",
                  },
                  parts: {
                    description: "The child MIME message parts of this part.",
                    items: {},
                    type: "array",
                  },
                },
                type: "object",
              },
              raw: {
                description:
                  "The entire email message in an RFC 2822 formatted and base64url encoded string.",
                format: "byte",
                type: "string",
              },
              sizeEstimate: {
                description: "Estimated size in bytes of the message.",
                format: "int32",
                type: "integer",
              },
              snippet: {
                description: "A short part of the message text.",
                type: "string",
              },
              threadId: {
                description: "The ID of the thread the message belongs to.",
                type: "string",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.history.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/history",
    summary: "Lists the history of all changes to the given mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "historyTypes",
        in: "query",
        required: false,
        schema: {
          description: "History types to be returned by the function",
          items: {
            description: "History types to be returned by the function",
            enum: [
              "messageAdded",
              "messageDeleted",
              "labelAdded",
              "labelRemoved",
            ],
            enumDescriptions: ["", "", "", ""],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "labelId",
        in: "query",
        required: false,
        schema: {
          description: "Only return messages with a label matching the ID.",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "100",
          description: "Maximum number of history records to return.",
          format: "uint32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Page token to retrieve a specific page of results in the list.",
          type: "string",
        },
      },
      {
        name: "startHistoryId",
        in: "query",
        required: false,
        schema: { description: "Required.", format: "uint64", type: "string" },
      },
    ],
  },
  {
    id: "gmail.users.labels.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/labels",
    summary: "Lists all labels in the user's mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.labels.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/labels",
    summary: "Creates a label.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Labels are used to categorize messages and threads within the user's mailbox.",
        properties: {
          color: {
            properties: {
              backgroundColor: {
                description:
                  "The background color represented as hex string #RRGGBB (ex #000000).",
                type: "string",
              },
              textColor: {
                description:
                  "The text color of the label, represented as hex string.",
                type: "string",
              },
            },
            type: "object",
          },
          id: { description: "The immutable ID of the label.", type: "string" },
          labelListVisibility: {
            description:
              "The visibility of the label in the label list in the Gmail web interface.",
            enum: ["labelShow", "labelShowIfUnread", "labelHide"],
            enumDescriptions: [
              "Show the label in the label list.",
              "Show the label if there are any unread messages with that label.",
              "Do not show the label in the label list.",
            ],
            type: "string",
          },
          messageListVisibility: {
            description:
              "The visibility of messages with this label in the message list in the Gmail web interface.",
            enum: ["show", "hide"],
            enumDescriptions: [
              "Show the label in the message list.",
              "Do not show the label in the message list.",
            ],
            type: "string",
          },
          messagesTotal: {
            description: "The total number of messages with the label.",
            format: "int32",
            type: "integer",
          },
          messagesUnread: {
            description: "The number of unread messages with the label.",
            format: "int32",
            type: "integer",
          },
          name: {
            description: "The display name of the label.",
            type: "string",
          },
          threadsTotal: {
            description: "The total number of threads with the label.",
            format: "int32",
            type: "integer",
          },
          threadsUnread: {
            description: "The number of unread threads with the label.",
            format: "int32",
            type: "integer",
          },
          type: {
            description: "The owner type for the label.",
            enum: ["system", "user"],
            enumDescriptions: [
              "Labels created by Gmail.",
              "Custom labels created by the user or application.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.labels.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/labels/{id}",
    summary: "Gets the specified label.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the label to retrieve.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.labels.update",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/labels/{id}",
    summary: "Updates the specified label.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the label to update.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Labels are used to categorize messages and threads within the user's mailbox.",
        properties: {
          color: {
            properties: {
              backgroundColor: {
                description:
                  "The background color represented as hex string #RRGGBB (ex #000000).",
                type: "string",
              },
              textColor: {
                description:
                  "The text color of the label, represented as hex string.",
                type: "string",
              },
            },
            type: "object",
          },
          id: { description: "The immutable ID of the label.", type: "string" },
          labelListVisibility: {
            description:
              "The visibility of the label in the label list in the Gmail web interface.",
            enum: ["labelShow", "labelShowIfUnread", "labelHide"],
            enumDescriptions: [
              "Show the label in the label list.",
              "Show the label if there are any unread messages with that label.",
              "Do not show the label in the label list.",
            ],
            type: "string",
          },
          messageListVisibility: {
            description:
              "The visibility of messages with this label in the message list in the Gmail web interface.",
            enum: ["show", "hide"],
            enumDescriptions: [
              "Show the label in the message list.",
              "Do not show the label in the message list.",
            ],
            type: "string",
          },
          messagesTotal: {
            description: "The total number of messages with the label.",
            format: "int32",
            type: "integer",
          },
          messagesUnread: {
            description: "The number of unread messages with the label.",
            format: "int32",
            type: "integer",
          },
          name: {
            description: "The display name of the label.",
            type: "string",
          },
          threadsTotal: {
            description: "The total number of threads with the label.",
            format: "int32",
            type: "integer",
          },
          threadsUnread: {
            description: "The number of unread threads with the label.",
            format: "int32",
            type: "integer",
          },
          type: {
            description: "The owner type for the label.",
            enum: ["system", "user"],
            enumDescriptions: [
              "Labels created by Gmail.",
              "Custom labels created by the user or application.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.labels.patch",
    method: "PATCH",
    path: "/gmail/v1/users/{userId}/labels/{id}",
    summary: "Patch the specified label.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the label to update.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Labels are used to categorize messages and threads within the user's mailbox.",
        properties: {
          color: {
            properties: {
              backgroundColor: {
                description:
                  "The background color represented as hex string #RRGGBB (ex #000000).",
                type: "string",
              },
              textColor: {
                description:
                  "The text color of the label, represented as hex string.",
                type: "string",
              },
            },
            type: "object",
          },
          id: { description: "The immutable ID of the label.", type: "string" },
          labelListVisibility: {
            description:
              "The visibility of the label in the label list in the Gmail web interface.",
            enum: ["labelShow", "labelShowIfUnread", "labelHide"],
            enumDescriptions: [
              "Show the label in the label list.",
              "Show the label if there are any unread messages with that label.",
              "Do not show the label in the label list.",
            ],
            type: "string",
          },
          messageListVisibility: {
            description:
              "The visibility of messages with this label in the message list in the Gmail web interface.",
            enum: ["show", "hide"],
            enumDescriptions: [
              "Show the label in the message list.",
              "Do not show the label in the message list.",
            ],
            type: "string",
          },
          messagesTotal: {
            description: "The total number of messages with the label.",
            format: "int32",
            type: "integer",
          },
          messagesUnread: {
            description: "The number of unread messages with the label.",
            format: "int32",
            type: "integer",
          },
          name: {
            description: "The display name of the label.",
            type: "string",
          },
          threadsTotal: {
            description: "The total number of threads with the label.",
            format: "int32",
            type: "integer",
          },
          threadsUnread: {
            description: "The number of unread threads with the label.",
            format: "int32",
            type: "integer",
          },
          type: {
            description: "The owner type for the label.",
            enum: ["system", "user"],
            enumDescriptions: [
              "Labels created by Gmail.",
              "Custom labels created by the user or application.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.labels.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/labels/{id}",
    summary:
      "Immediately and permanently deletes the specified label and removes it from any messages and threads that it's applied to.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the label to delete.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.messages.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/messages",
    summary: "Lists the messages in the user's mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "includeSpamTrash",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Include messages from `SPAM` and `TRASH` in the results.",
          type: "boolean",
        },
      },
      {
        name: "labelIds",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return messages with labels that match all of the specified label IDs.",
          items: {
            description:
              "Only return messages with labels that match all of the specified label IDs.",
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "100",
          description: "Maximum number of messages to return.",
          format: "uint32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Page token to retrieve a specific page of results in the list.",
          type: "string",
        },
      },
      {
        name: "q",
        in: "query",
        required: false,
        schema: {
          description: "Only return messages matching the specified query.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.messages.insert",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages",
    summary:
      "Directly inserts a message into only this user's mailbox similar to `IMAP APPEND`, bypassing most scanning and classification.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "deleted",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Mark the email as permanently deleted (not TRASH) and only visible in Google Vault to a Vault administrator.",
          type: "boolean",
        },
      },
      {
        name: "internalDateSource",
        in: "query",
        required: false,
        schema: {
          default: "receivedTime",
          description: "Source for Gmail's internal date of the message.",
          enum: ["receivedTime", "dateHeader"],
          enumDescriptions: [
            "Internal message date set to current time when received by Gmail.",
            "Internal message time based on 'Date' header in email, when valid.",
          ],
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "An email message.",
        properties: {
          classificationLabelValues: {
            description: "Classification Label values on the message.",
            items: {
              description:
                "Classification Labels applied to the email message.",
              properties: {
                fields: {
                  description:
                    "Field values for the given classification label ID.",
                  items: {
                    description: "Field values for a classification label.",
                    properties: {
                      fieldId: { description: "Required.", type: "string" },
                      selection: {
                        description:
                          "Selection choice ID for the selection option.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                labelId: { description: "Required.", type: "string" },
              },
              type: "object",
            },
            type: "array",
          },
          historyId: {
            description:
              "The ID of the last history record that modified this message.",
            format: "uint64",
            type: "string",
          },
          id: {
            description: "The immutable ID of the message.",
            type: "string",
          },
          internalDate: {
            description:
              "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
            format: "int64",
            type: "string",
          },
          labelIds: {
            description: "List of IDs of labels applied to this message.",
            items: { type: "string" },
            type: "array",
          },
          payload: {
            description: "A single MIME message part.",
            properties: {
              body: {
                description: "The body of a single MIME message part.",
                properties: {
                  attachmentId: {
                    description:
                      "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                    type: "string",
                  },
                  data: {
                    description:
                      "The body data of a MIME message part as a base64url encoded string.",
                    format: "byte",
                    type: "string",
                  },
                  size: {
                    description:
                      "Number of bytes for the message part data (encoding notwithstanding).",
                    format: "int32",
                    type: "integer",
                  },
                },
                type: "object",
              },
              filename: {
                description: "The filename of the attachment.",
                type: "string",
              },
              headers: {
                description: "List of headers on this message part.",
                items: {
                  properties: {
                    name: {
                      description:
                        "The name of the header before the `:` separator.",
                      type: "string",
                    },
                    value: {
                      description:
                        "The value of the header after the `:` separator.",
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              mimeType: {
                description: "The MIME type of the message part.",
                type: "string",
              },
              partId: {
                description: "The immutable ID of the message part.",
                type: "string",
              },
              parts: {
                description: "The child MIME message parts of this part.",
                items: {},
                type: "array",
              },
            },
            type: "object",
          },
          raw: {
            description:
              "The entire email message in an RFC 2822 formatted and base64url encoded string.",
            format: "byte",
            type: "string",
          },
          sizeEstimate: {
            description: "Estimated size in bytes of the message.",
            format: "int32",
            type: "integer",
          },
          snippet: {
            description: "A short part of the message text.",
            type: "string",
          },
          threadId: {
            description: "The ID of the thread the message belongs to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.messages.batchModify",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/batchModify",
    summary:
      "Modifies the labels and the Classification Label values on the specified messages.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          addClassificationLabels: {
            description: "A list of Classification Label values to add.",
            items: {
              description:
                "Classification Labels applied to the email message.",
              properties: {
                fields: {
                  description:
                    "Field values for the given classification label ID.",
                  items: {
                    description: "Field values for a classification label.",
                    properties: {
                      fieldId: { description: "Required.", type: "string" },
                      selection: {
                        description:
                          "Selection choice ID for the selection option.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                labelId: { description: "Required.", type: "string" },
              },
              type: "object",
            },
            type: "array",
          },
          addLabelIds: {
            description: "A list of label IDs to add to messages.",
            items: { type: "string" },
            type: "array",
          },
          ids: {
            description: "The IDs of the messages to modify.",
            items: { type: "string" },
            type: "array",
          },
          removeClassificationLabelIds: {
            description:
              "A list of Classification Label values to remove from messages.",
            items: { type: "string" },
            type: "array",
          },
          removeLabelIds: {
            description: "A list of label IDs to remove from messages.",
            items: { type: "string" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.messages.import",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/import",
    summary:
      "Imports a message into only this user's mailbox, with standard email delivery scanning and classification similar to receiving via SMTP.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "deleted",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Mark the email as permanently deleted (not TRASH) and only visible in Google Vault to a Vault administrator.",
          type: "boolean",
        },
      },
      {
        name: "internalDateSource",
        in: "query",
        required: false,
        schema: {
          default: "dateHeader",
          description: "Source for Gmail's internal date of the message.",
          enum: ["receivedTime", "dateHeader"],
          enumDescriptions: [
            "Internal message date set to current time when received by Gmail.",
            "Internal message time based on 'Date' header in email, when valid.",
          ],
          type: "string",
        },
      },
      {
        name: "neverMarkSpam",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Ignore the Gmail spam classifier decision and never mark this email as SPAM in the mailbox.",
          type: "boolean",
        },
      },
      {
        name: "processForCalendar",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Process calendar invites in the email and add any extracted meetings to the Google Calendar for this user.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "An email message.",
        properties: {
          classificationLabelValues: {
            description: "Classification Label values on the message.",
            items: {
              description:
                "Classification Labels applied to the email message.",
              properties: {
                fields: {
                  description:
                    "Field values for the given classification label ID.",
                  items: {
                    description: "Field values for a classification label.",
                    properties: {
                      fieldId: { description: "Required.", type: "string" },
                      selection: {
                        description:
                          "Selection choice ID for the selection option.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                labelId: { description: "Required.", type: "string" },
              },
              type: "object",
            },
            type: "array",
          },
          historyId: {
            description:
              "The ID of the last history record that modified this message.",
            format: "uint64",
            type: "string",
          },
          id: {
            description: "The immutable ID of the message.",
            type: "string",
          },
          internalDate: {
            description:
              "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
            format: "int64",
            type: "string",
          },
          labelIds: {
            description: "List of IDs of labels applied to this message.",
            items: { type: "string" },
            type: "array",
          },
          payload: {
            description: "A single MIME message part.",
            properties: {
              body: {
                description: "The body of a single MIME message part.",
                properties: {
                  attachmentId: {
                    description:
                      "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                    type: "string",
                  },
                  data: {
                    description:
                      "The body data of a MIME message part as a base64url encoded string.",
                    format: "byte",
                    type: "string",
                  },
                  size: {
                    description:
                      "Number of bytes for the message part data (encoding notwithstanding).",
                    format: "int32",
                    type: "integer",
                  },
                },
                type: "object",
              },
              filename: {
                description: "The filename of the attachment.",
                type: "string",
              },
              headers: {
                description: "List of headers on this message part.",
                items: {
                  properties: {
                    name: {
                      description:
                        "The name of the header before the `:` separator.",
                      type: "string",
                    },
                    value: {
                      description:
                        "The value of the header after the `:` separator.",
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              mimeType: {
                description: "The MIME type of the message part.",
                type: "string",
              },
              partId: {
                description: "The immutable ID of the message part.",
                type: "string",
              },
              parts: {
                description: "The child MIME message parts of this part.",
                items: {},
                type: "array",
              },
            },
            type: "object",
          },
          raw: {
            description:
              "The entire email message in an RFC 2822 formatted and base64url encoded string.",
            format: "byte",
            type: "string",
          },
          sizeEstimate: {
            description: "Estimated size in bytes of the message.",
            format: "int32",
            type: "integer",
          },
          snippet: {
            description: "A short part of the message text.",
            type: "string",
          },
          threadId: {
            description: "The ID of the thread the message belongs to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.messages.send",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/send",
    summary:
      "Sends the specified message to the recipients in the `To`, `Cc`, and `Bcc` headers.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "An email message.",
        properties: {
          classificationLabelValues: {
            description: "Classification Label values on the message.",
            items: {
              description:
                "Classification Labels applied to the email message.",
              properties: {
                fields: {
                  description:
                    "Field values for the given classification label ID.",
                  items: {
                    description: "Field values for a classification label.",
                    properties: {
                      fieldId: { description: "Required.", type: "string" },
                      selection: {
                        description:
                          "Selection choice ID for the selection option.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                labelId: { description: "Required.", type: "string" },
              },
              type: "object",
            },
            type: "array",
          },
          historyId: {
            description:
              "The ID of the last history record that modified this message.",
            format: "uint64",
            type: "string",
          },
          id: {
            description: "The immutable ID of the message.",
            type: "string",
          },
          internalDate: {
            description:
              "The internal message creation timestamp (epoch ms), which determines ordering in the inbox.",
            format: "int64",
            type: "string",
          },
          labelIds: {
            description: "List of IDs of labels applied to this message.",
            items: { type: "string" },
            type: "array",
          },
          payload: {
            description: "A single MIME message part.",
            properties: {
              body: {
                description: "The body of a single MIME message part.",
                properties: {
                  attachmentId: {
                    description:
                      "When present, contains the ID of an external attachment that can be retrieved in a separate `messages.attachments.get` request.",
                    type: "string",
                  },
                  data: {
                    description:
                      "The body data of a MIME message part as a base64url encoded string.",
                    format: "byte",
                    type: "string",
                  },
                  size: {
                    description:
                      "Number of bytes for the message part data (encoding notwithstanding).",
                    format: "int32",
                    type: "integer",
                  },
                },
                type: "object",
              },
              filename: {
                description: "The filename of the attachment.",
                type: "string",
              },
              headers: {
                description: "List of headers on this message part.",
                items: {
                  properties: {
                    name: {
                      description:
                        "The name of the header before the `:` separator.",
                      type: "string",
                    },
                    value: {
                      description:
                        "The value of the header after the `:` separator.",
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              mimeType: {
                description: "The MIME type of the message part.",
                type: "string",
              },
              partId: {
                description: "The immutable ID of the message part.",
                type: "string",
              },
              parts: {
                description: "The child MIME message parts of this part.",
                items: {},
                type: "array",
              },
            },
            type: "object",
          },
          raw: {
            description:
              "The entire email message in an RFC 2822 formatted and base64url encoded string.",
            format: "byte",
            type: "string",
          },
          sizeEstimate: {
            description: "Estimated size in bytes of the message.",
            format: "int32",
            type: "integer",
          },
          snippet: {
            description: "A short part of the message text.",
            type: "string",
          },
          threadId: {
            description: "The ID of the thread the message belongs to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.messages.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/messages/{id}",
    summary: "Gets the specified message.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the message to retrieve.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "full",
          description: "The format to return the message in.",
          enum: ["minimal", "full", "raw", "metadata"],
          enumDescriptions: [
            "Returns only email message ID and labels; does not return the email headers, body, or payload.",
            "Returns the full email message data with body content parsed in the `payload` field; the `raw` field is not used. Format cannot be used when accessing the api using the gmail.metadata scope.",
            "Returns the full email message data with body content in the `raw` field as a base64url encoded string; the `payload` field is not used. Format cannot be used when accessing the api using the gmail.metadata scope.",
            "Returns only email message ID, labels, and email headers.",
          ],
          type: "string",
        },
      },
      {
        name: "metadataHeaders",
        in: "query",
        required: false,
        schema: {
          description:
            "When given and format is `METADATA`, only include headers specified.",
          items: {
            description:
              "When given and format is `METADATA`, only include headers specified.",
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "gmail.users.messages.modify",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/{id}/modify",
    summary:
      "Modifies the labels and the Classification Label values on the specified message.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the message to modify.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          addClassificationLabels: {
            description: "A list of classification label values to add.",
            items: {
              description:
                "Classification Labels applied to the email message.",
              properties: {
                fields: {
                  description:
                    "Field values for the given classification label ID.",
                  items: {
                    description: "Field values for a classification label.",
                    properties: {
                      fieldId: { description: "Required.", type: "string" },
                      selection: {
                        description:
                          "Selection choice ID for the selection option.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                labelId: { description: "Required.", type: "string" },
              },
              type: "object",
            },
            type: "array",
          },
          addLabelIds: {
            description: "A list of IDs of labels to add to this message.",
            items: { type: "string" },
            type: "array",
          },
          removeClassificationLabelIds: {
            description:
              "A list of Classification Label values to remove from this message.",
            items: { type: "string" },
            type: "array",
          },
          removeLabelIds: {
            description: "A list IDs of labels to remove from this message.",
            items: { type: "string" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.messages.trash",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/{id}/trash",
    summary: "Moves the specified message to the trash.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the message to Trash.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.messages.untrash",
    method: "POST",
    path: "/gmail/v1/users/{userId}/messages/{id}/untrash",
    summary: "Removes the specified message from the trash.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the message to remove from Trash.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.messages.attachments.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/messages/{messageId}/attachments/{id}",
    summary: "Gets the specified message attachment.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the attachment.", type: "string" },
      },
      {
        name: "messageId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the message containing the attachment.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.getProfile",
    method: "GET",
    path: "/gmail/v1/users/{userId}/profile",
    summary: "Gets the current user's Gmail profile.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.getAutoForwarding",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/autoForwarding",
    summary: "Gets the auto-forwarding setting for the specified account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.updateAutoForwarding",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/autoForwarding",
    summary: "Updates the auto-forwarding setting for the specified account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Auto-forwarding settings for an account.",
        properties: {
          disposition: {
            description:
              "The state that a message should be left in after it has been forwarded.",
            enum: [
              "dispositionUnspecified",
              "leaveInInbox",
              "archive",
              "trash",
              "markRead",
            ],
            enumDescriptions: [
              "Unspecified disposition.",
              "Leave the message in the `INBOX`.",
              "Archive the message.",
              "Move the message to the `TRASH`.",
              "Leave the message in the `INBOX` and mark it as read.",
            ],
            type: "string",
          },
          emailAddress: {
            description:
              "Email address to which all incoming messages are forwarded.",
            type: "string",
          },
          enabled: {
            description:
              "Whether all incoming mail is automatically forwarded to another address.",
            type: "boolean",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.identities.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/cse/identities",
    summary:
      "Lists the client-side encrypted identities for an authenticated user.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
      {
        name: "pageSize",
        in: "query",
        required: false,
        schema: {
          default: "20",
          description: "The number of identities to return.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Pagination token indicating which page of identities to return.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.cse.identities.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/cse/identities",
    summary:
      "Creates and configures a client-side encryption identity that's authorized to send mail from the user account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "The client-side encryption (CSE) configuration for the email address of an authenticated user.",
        properties: {
          emailAddress: {
            description: "The email address for the sending identity.",
            type: "string",
          },
          primaryKeyPairId: {
            description:
              "If a key pair is associated, the ID of the key pair, CseKeyPair.",
            type: "string",
          },
          signAndEncryptKeyPairs: {
            description:
              "The configuration of a CSE identity that uses different key pairs for signing and encryption.",
            properties: {
              encryptionKeyPairId: {
                description:
                  "The ID of the CseKeyPair that encrypts signed outgoing mail.",
                type: "string",
              },
              signingKeyPairId: {
                description:
                  "The ID of the CseKeyPair that signs outgoing mail.",
                type: "string",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.identities.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/cse/identities/{cseEmailAddress}",
    summary: "Retrieves a client-side encryption identity configuration.",
    parameters: [
      {
        name: "cseEmailAddress",
        in: "path",
        required: true,
        schema: {
          description:
            "The primary email address associated with the client-side encryption identity configuration that's retrieved.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.cse.identities.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/cse/identities/{cseEmailAddress}",
    summary: "Deletes a client-side encryption identity.",
    parameters: [
      {
        name: "cseEmailAddress",
        in: "path",
        required: true,
        schema: {
          description:
            "The primary email address associated with the client-side encryption identity configuration that's removed.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.cse.identities.patch",
    method: "PATCH",
    path: "/gmail/v1/users/{userId}/settings/cse/identities/{emailAddress}",
    summary:
      "Associates a different key pair with an existing client-side encryption identity.",
    parameters: [
      {
        name: "emailAddress",
        in: "path",
        required: true,
        schema: {
          description:
            "The email address of the client-side encryption identity to update.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "The client-side encryption (CSE) configuration for the email address of an authenticated user.",
        properties: {
          emailAddress: {
            description: "The email address for the sending identity.",
            type: "string",
          },
          primaryKeyPairId: {
            description:
              "If a key pair is associated, the ID of the key pair, CseKeyPair.",
            type: "string",
          },
          signAndEncryptKeyPairs: {
            description:
              "The configuration of a CSE identity that uses different key pairs for signing and encryption.",
            properties: {
              encryptionKeyPairId: {
                description:
                  "The ID of the CseKeyPair that encrypts signed outgoing mail.",
                type: "string",
              },
              signingKeyPairId: {
                description:
                  "The ID of the CseKeyPair that signs outgoing mail.",
                type: "string",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.keypairs.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs",
    summary:
      "Lists client-side encryption key pairs for an authenticated user.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
      {
        name: "pageSize",
        in: "query",
        required: false,
        schema: {
          default: "20",
          description: "The number of key pairs to return.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Pagination token indicating which page of key pairs to return.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.cse.keypairs.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs",
    summary:
      "Creates and uploads a client-side encryption S/MIME public key certificate chain and private key metadata for the authenticated user.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
      {
        name: "chainValidation",
        in: "query",
        required: false,
        schema: {
          default: "all",
          description:
            "The type of certificate chain validation to perform at creation.",
          enum: ["all", "none"],
          enumDescriptions: [
            "Enable all certificate chain validation and certificate revocation checks. Recommended for normal use.",
            "Disable all certificate chain validation and certificate revocation checks. This may be useful when deliberately creating key pairs with invalid, out-of-use certificate chains to be used only for decryption of historical S/MIME messages. Key pairs created with invalid or revoked certificates cannot be used in a CseIdentity object.",
          ],
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "A client-side encryption S/MIME key pair, which is comprised of a public key, its certificate chain, and metadata for its paired private key.",
        properties: {
          pkcs7: { description: "Input only.", type: "string" },
          privateKeyMetadata: {
            description:
              "Metadata for instances of this key pair's private key.",
            items: {
              description: "Metadata for a private key instance.",
              properties: {
                hardwareKeyMetadata: {
                  description: "Metadata for hardware keys.",
                  properties: {
                    description: {
                      description: "Description about the hardware key.",
                      type: "string",
                    },
                  },
                  type: "object",
                },
                kaclsKeyMetadata: {
                  description:
                    "Metadata for a cryptographic key managed by an external key access control list service.",
                  properties: {
                    kaclsData: {
                      description:
                        "Opaque data generated and used by the key access control list service.",
                      type: "string",
                    },
                    kaclsUri: {
                      description:
                        "The URI of the key access control list service that manages the key.",
                      type: "string",
                    },
                  },
                  type: "object",
                },
              },
              type: "object",
            },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.keypairs.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs/{keyPairId}",
    summary: "Retrieves an existing client-side encryption key pair.",
    parameters: [
      {
        name: "keyPairId",
        in: "path",
        required: true,
        schema: {
          description: "The identifier of the key pair to retrieve.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.cse.keypairs.disable",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs/{keyPairId}:disable",
    summary: "Turns off a client-side encryption key pair.",
    parameters: [
      {
        name: "keyPairId",
        in: "path",
        required: true,
        schema: {
          description: "The identifier of the key pair to turn off.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Requests to turn off a client-side encryption key pair.",
        properties: {},
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.keypairs.enable",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs/{keyPairId}:enable",
    summary: "Turns on a client-side encryption key pair that was turned off.",
    parameters: [
      {
        name: "keyPairId",
        in: "path",
        required: true,
        schema: {
          description: "The identifier of the key pair to turn on.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Requests to turn on a client-side encryption key pair.",
        properties: {},
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.cse.keypairs.obliterate",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/cse/keypairs/{keyPairId}:obliterate",
    summary:
      "Deletes a client-side encryption key pair permanently and immediately.",
    parameters: [
      {
        name: "keyPairId",
        in: "path",
        required: true,
        schema: {
          description: "The identifier of the key pair to obliterate.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The requester's primary email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Request to obliterate a CSE key pair.",
        properties: {},
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.delegates.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/delegates",
    summary: "Lists the delegates for the specified account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.delegates.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/delegates",
    summary:
      "Adds a delegate with its verification status set directly to `accepted`, without sending any verification email.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Settings for a delegate.",
        properties: {
          delegateEmail: {
            description: "The email address of the delegate.",
            type: "string",
          },
          verificationStatus: {
            description:
              "Indicates whether this address has been verified and can act as a delegate for the account.",
            enum: [
              "verificationStatusUnspecified",
              "accepted",
              "pending",
              "rejected",
              "expired",
            ],
            enumDescriptions: [
              "Unspecified verification status.",
              "The address can act a delegate for the account.",
              "A verification request was mailed to the address, and the owner has not yet accepted it.",
              "A verification request was mailed to the address, and the owner rejected it.",
              "A verification request was mailed to the address, and it expired without verification.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.delegates.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/delegates/{delegateEmail}",
    summary: "Gets the specified delegate.",
    parameters: [
      {
        name: "delegateEmail",
        in: "path",
        required: true,
        schema: {
          description:
            "The email address of the user whose delegate relationship is to be retrieved.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.delegates.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/delegates/{delegateEmail}",
    summary:
      "Removes the specified delegate (which can be of any verification status), and revokes any verification that may have been required for using it.",
    parameters: [
      {
        name: "delegateEmail",
        in: "path",
        required: true,
        schema: {
          description:
            "The email address of the user to be removed as a delegate.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.filters.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/filters",
    summary: "Lists the message filters of a Gmail user.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.filters.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/filters",
    summary: "Creates a filter.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Resource definition for Gmail filters.",
        properties: {
          action: {
            description: "A set of actions to perform on a message.",
            properties: {
              addLabelIds: {
                description: "List of labels to add to the message.",
                items: { type: "string" },
                type: "array",
              },
              forward: {
                description:
                  "Email address that the message should be forwarded to.",
                type: "string",
              },
              removeLabelIds: {
                description: "List of labels to remove from the message.",
                items: { type: "string" },
                type: "array",
              },
            },
            type: "object",
          },
          criteria: {
            description: "Message matching criteria.",
            properties: {
              excludeChats: {
                description: "Whether the response should exclude chats.",
                type: "boolean",
              },
              from: {
                description: "The sender's display name or email address.",
                type: "string",
              },
              hasAttachment: {
                description: "Whether the message has any attachment.",
                type: "boolean",
              },
              negatedQuery: {
                description:
                  "Only return messages not matching the specified query.",
                type: "string",
              },
              query: {
                description:
                  "Only return messages matching the specified query.",
                type: "string",
              },
              size: {
                description:
                  "The size of the entire RFC822 message in bytes, including all headers and attachments.",
                format: "int32",
                type: "integer",
              },
              sizeComparison: {
                description:
                  "How the message size in bytes should be in relation to the size field.",
                enum: ["unspecified", "smaller", "larger"],
                enumDescriptions: [
                  "",
                  "Find messages smaller than the given size.",
                  "Find messages larger than the given size.",
                ],
                type: "string",
              },
              subject: {
                description:
                  "Case-insensitive phrase found in the message's subject.",
                type: "string",
              },
              to: {
                description: "The recipient's display name or email address.",
                type: "string",
              },
            },
            type: "object",
          },
          id: {
            description: "The server assigned ID of the filter.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.filters.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/filters/{id}",
    summary: "Gets a filter.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter to be fetched.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.filters.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/filters/{id}",
    summary: "Immediately and permanently deletes the specified filter.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter to be deleted.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.forwardingAddresses.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/forwardingAddresses",
    summary: "Lists the forwarding addresses for the specified account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.forwardingAddresses.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/forwardingAddresses",
    summary: "Creates a forwarding address.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Settings for a forwarding address.",
        properties: {
          forwardingEmail: {
            description: "An email address to which messages can be forwarded.",
            type: "string",
          },
          verificationStatus: {
            description:
              "Indicates whether this address has been verified and is usable for forwarding.",
            enum: ["verificationStatusUnspecified", "accepted", "pending"],
            enumDescriptions: [
              "Unspecified verification status.",
              "The address is ready to use for forwarding.",
              "The address is awaiting verification by the owner.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.forwardingAddresses.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/forwardingAddresses/{forwardingEmail}",
    summary: "Gets the specified forwarding address.",
    parameters: [
      {
        name: "forwardingEmail",
        in: "path",
        required: true,
        schema: {
          description: "The forwarding address to be retrieved.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.forwardingAddresses.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/forwardingAddresses/{forwardingEmail}",
    summary:
      "Deletes the specified forwarding address and revokes any verification that may have been required.",
    parameters: [
      {
        name: "forwardingEmail",
        in: "path",
        required: true,
        schema: {
          description: "The forwarding address to be deleted.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.getImap",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/imap",
    summary: "Gets IMAP settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.updateImap",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/imap",
    summary: "Updates IMAP settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "IMAP settings for an account.",
        properties: {
          autoExpunge: {
            description:
              "If this value is true, Gmail will immediately expunge a message when it is marked as deleted in IMAP.",
            type: "boolean",
          },
          enabled: {
            description: "Whether IMAP is enabled for the account.",
            type: "boolean",
          },
          expungeBehavior: {
            description:
              "The action that will be executed on a message when it is marked as deleted and expunged from the last visible IMAP folder.",
            enum: [
              "expungeBehaviorUnspecified",
              "archive",
              "trash",
              "deleteForever",
            ],
            enumDescriptions: [
              "Unspecified behavior.",
              "Archive messages marked as deleted.",
              "Move messages marked as deleted to the trash.",
              "Immediately and permanently delete messages marked as deleted. The expunged messages cannot be recovered.",
            ],
            type: "string",
          },
          maxFolderSize: {
            description:
              "An optional limit on the number of messages that an IMAP folder may contain.",
            format: "int32",
            type: "integer",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.getLanguage",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/language",
    summary: "Gets language settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.updateLanguage",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/language",
    summary: "Updates language settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Language settings for an account.",
        properties: {
          displayLanguage: {
            description:
              "The language to display Gmail in, formatted as an RFC 3066 Language Tag (for example `en-GB`, `fr` or `ja` for British English, French, or Japanese respectively).",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.getPop",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/pop",
    summary: "Gets POP settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.updatePop",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/pop",
    summary: "Updates POP settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "POP settings for an account.",
        properties: {
          accessWindow: {
            description: "The range of messages which are accessible via POP.",
            enum: [
              "accessWindowUnspecified",
              "disabled",
              "fromNowOn",
              "allMail",
            ],
            enumDescriptions: [
              "Unspecified range.",
              "Indicates that no messages are accessible via POP.",
              "Indicates that unfetched messages received after some past point in time are accessible via POP.",
              "Indicates that all unfetched messages are accessible via POP.",
            ],
            type: "string",
          },
          disposition: {
            description:
              "The action that will be executed on a message after it has been fetched via POP.",
            enum: [
              "dispositionUnspecified",
              "leaveInInbox",
              "archive",
              "trash",
              "markRead",
            ],
            enumDescriptions: [
              "Unspecified disposition.",
              "Leave the message in the `INBOX`.",
              "Archive the message.",
              "Move the message to the `TRASH`.",
              "Leave the message in the `INBOX` and mark it as read.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.sendAs.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/sendAs",
    summary: "Lists the send-as aliases for the specified account.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.create",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/sendAs",
    summary: 'Creates a custom "from" send-as alias.',
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          'Settings associated with a send-as alias, which can be either the primary login address associated with the account or a custom "from" address.',
        properties: {
          displayName: {
            description:
              'A name that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          isDefault: {
            description:
              'Whether this address is selected as the default "From:" address in situations such as composing a new message or sending a vacation auto-reply.',
            type: "boolean",
          },
          isPrimary: {
            description:
              "Whether this address is the primary address used to login to the account.",
            type: "boolean",
          },
          replyToAddress: {
            description:
              'An optional email address that is included in a "Reply-To:" header for mail sent using this alias.',
            type: "string",
          },
          sendAsEmail: {
            description:
              'The email address that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          signature: {
            description:
              "An optional HTML signature that is included in messages composed with this alias in the Gmail web UI.",
            type: "string",
          },
          smtpMsa: {
            description:
              "Configuration for communication with an SMTP service.",
            properties: {
              host: {
                description: "The hostname of the SMTP service.",
                type: "string",
              },
              password: {
                description:
                  "The password that will be used for authentication with the SMTP service.",
                type: "string",
              },
              port: {
                description: "The port of the SMTP service.",
                format: "int32",
                type: "integer",
              },
              securityMode: {
                description:
                  "The protocol that will be used to secure communication with the SMTP service.",
                enum: ["securityModeUnspecified", "none", "ssl", "starttls"],
                enumDescriptions: [
                  "Unspecified security mode.",
                  "Communication with the remote SMTP service is unsecured. Requires port 25.",
                  "Communication with the remote SMTP service is secured using SSL.",
                  "Communication with the remote SMTP service is secured using STARTTLS.",
                ],
                type: "string",
              },
              username: {
                description:
                  "The username that will be used for authentication with the SMTP service.",
                type: "string",
              },
            },
            type: "object",
          },
          treatAsAlias: {
            description:
              "Whether Gmail should treat this address as an alias for the user's primary email address.",
            type: "boolean",
          },
          verificationStatus: {
            description:
              "Indicates whether this address has been verified for use as a send-as alias.",
            enum: ["verificationStatusUnspecified", "accepted", "pending"],
            enumDescriptions: [
              "Unspecified verification status.",
              "The address is ready to use as a send-as alias.",
              "The address is awaiting verification by the owner.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.sendAs.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}",
    summary: "Gets the specified send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description: "The send-as alias to be retrieved.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.update",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}",
    summary: "Updates a send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description: "The send-as alias to be updated.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          'Settings associated with a send-as alias, which can be either the primary login address associated with the account or a custom "from" address.',
        properties: {
          displayName: {
            description:
              'A name that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          isDefault: {
            description:
              'Whether this address is selected as the default "From:" address in situations such as composing a new message or sending a vacation auto-reply.',
            type: "boolean",
          },
          isPrimary: {
            description:
              "Whether this address is the primary address used to login to the account.",
            type: "boolean",
          },
          replyToAddress: {
            description:
              'An optional email address that is included in a "Reply-To:" header for mail sent using this alias.',
            type: "string",
          },
          sendAsEmail: {
            description:
              'The email address that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          signature: {
            description:
              "An optional HTML signature that is included in messages composed with this alias in the Gmail web UI.",
            type: "string",
          },
          smtpMsa: {
            description:
              "Configuration for communication with an SMTP service.",
            properties: {
              host: {
                description: "The hostname of the SMTP service.",
                type: "string",
              },
              password: {
                description:
                  "The password that will be used for authentication with the SMTP service.",
                type: "string",
              },
              port: {
                description: "The port of the SMTP service.",
                format: "int32",
                type: "integer",
              },
              securityMode: {
                description:
                  "The protocol that will be used to secure communication with the SMTP service.",
                enum: ["securityModeUnspecified", "none", "ssl", "starttls"],
                enumDescriptions: [
                  "Unspecified security mode.",
                  "Communication with the remote SMTP service is unsecured. Requires port 25.",
                  "Communication with the remote SMTP service is secured using SSL.",
                  "Communication with the remote SMTP service is secured using STARTTLS.",
                ],
                type: "string",
              },
              username: {
                description:
                  "The username that will be used for authentication with the SMTP service.",
                type: "string",
              },
            },
            type: "object",
          },
          treatAsAlias: {
            description:
              "Whether Gmail should treat this address as an alias for the user's primary email address.",
            type: "boolean",
          },
          verificationStatus: {
            description:
              "Indicates whether this address has been verified for use as a send-as alias.",
            enum: ["verificationStatusUnspecified", "accepted", "pending"],
            enumDescriptions: [
              "Unspecified verification status.",
              "The address is ready to use as a send-as alias.",
              "The address is awaiting verification by the owner.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.sendAs.patch",
    method: "PATCH",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}",
    summary: "Patch the specified send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description: "The send-as alias to be updated.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          'Settings associated with a send-as alias, which can be either the primary login address associated with the account or a custom "from" address.',
        properties: {
          displayName: {
            description:
              'A name that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          isDefault: {
            description:
              'Whether this address is selected as the default "From:" address in situations such as composing a new message or sending a vacation auto-reply.',
            type: "boolean",
          },
          isPrimary: {
            description:
              "Whether this address is the primary address used to login to the account.",
            type: "boolean",
          },
          replyToAddress: {
            description:
              'An optional email address that is included in a "Reply-To:" header for mail sent using this alias.',
            type: "string",
          },
          sendAsEmail: {
            description:
              'The email address that appears in the "From:" header for mail sent using this alias.',
            type: "string",
          },
          signature: {
            description:
              "An optional HTML signature that is included in messages composed with this alias in the Gmail web UI.",
            type: "string",
          },
          smtpMsa: {
            description:
              "Configuration for communication with an SMTP service.",
            properties: {
              host: {
                description: "The hostname of the SMTP service.",
                type: "string",
              },
              password: {
                description:
                  "The password that will be used for authentication with the SMTP service.",
                type: "string",
              },
              port: {
                description: "The port of the SMTP service.",
                format: "int32",
                type: "integer",
              },
              securityMode: {
                description:
                  "The protocol that will be used to secure communication with the SMTP service.",
                enum: ["securityModeUnspecified", "none", "ssl", "starttls"],
                enumDescriptions: [
                  "Unspecified security mode.",
                  "Communication with the remote SMTP service is unsecured. Requires port 25.",
                  "Communication with the remote SMTP service is secured using SSL.",
                  "Communication with the remote SMTP service is secured using STARTTLS.",
                ],
                type: "string",
              },
              username: {
                description:
                  "The username that will be used for authentication with the SMTP service.",
                type: "string",
              },
            },
            type: "object",
          },
          treatAsAlias: {
            description:
              "Whether Gmail should treat this address as an alias for the user's primary email address.",
            type: "boolean",
          },
          verificationStatus: {
            description:
              "Indicates whether this address has been verified for use as a send-as alias.",
            enum: ["verificationStatusUnspecified", "accepted", "pending"],
            enumDescriptions: [
              "Unspecified verification status.",
              "The address is ready to use as a send-as alias.",
              "The address is awaiting verification by the owner.",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.sendAs.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}",
    summary: "Deletes the specified send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description: "The send-as alias to be deleted.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.smimeInfo.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/smimeInfo",
    summary: "Lists S/MIME configs for the specified send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description:
            'The email address that appears in the "From:" header for mail sent using this alias.',
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.smimeInfo.insert",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/smimeInfo",
    summary:
      "Insert (upload) the given S/MIME config for the specified send-as alias.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description:
            'The email address that appears in the "From:" header for mail sent using this alias.',
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "An S/MIME email config.",
        properties: {
          encryptedKeyPassword: {
            description: "Encrypted key password, when key is encrypted.",
            type: "string",
          },
          expiration: {
            description:
              "When the certificate expires (in milliseconds since epoch).",
            format: "int64",
            type: "string",
          },
          id: {
            description: "The immutable ID for the SmimeInfo.",
            type: "string",
          },
          isDefault: {
            description:
              "Whether this SmimeInfo is the default one for this user's send-as address.",
            type: "boolean",
          },
          issuerCn: {
            description: "The S/MIME certificate issuer's common name.",
            type: "string",
          },
          pem: {
            description:
              "PEM formatted X509 concatenated certificate string (standard base64 encoding).",
            type: "string",
          },
          pkcs12: {
            description:
              "PKCS#12 format containing a single private/public key pair and certificate chain.",
            format: "byte",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.settings.sendAs.smimeInfo.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/smimeInfo/{id}",
    summary:
      "Gets the specified S/MIME config for the specified send-as alias.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The immutable ID for the SmimeInfo.",
          type: "string",
        },
      },
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description:
            'The email address that appears in the "From:" header for mail sent using this alias.',
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.smimeInfo.delete",
    method: "DELETE",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/smimeInfo/{id}",
    summary:
      "Deletes the specified S/MIME config for the specified send-as alias.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The immutable ID for the SmimeInfo.",
          type: "string",
        },
      },
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description:
            'The email address that appears in the "From:" header for mail sent using this alias.',
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.smimeInfo.setDefault",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/smimeInfo/{id}/setDefault",
    summary: "Sets the default S/MIME config for the specified send-as alias.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The immutable ID for the SmimeInfo.",
          type: "string",
        },
      },
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description:
            'The email address that appears in the "From:" header for mail sent using this alias.',
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.sendAs.verify",
    method: "POST",
    path: "/gmail/v1/users/{userId}/settings/sendAs/{sendAsEmail}/verify",
    summary:
      "Sends a verification email to the specified send-as alias address.",
    parameters: [
      {
        name: "sendAsEmail",
        in: "path",
        required: true,
        schema: {
          description: "The send-as alias to be verified.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.getVacation",
    method: "GET",
    path: "/gmail/v1/users/{userId}/settings/vacation",
    summary: "Gets vacation responder settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.settings.updateVacation",
    method: "PUT",
    path: "/gmail/v1/users/{userId}/settings/vacation",
    summary: "Updates vacation responder settings.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "User's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Vacation auto-reply settings for an account.",
        properties: {
          enableAutoReply: {
            description:
              "Flag that controls whether Gmail automatically replies to messages.",
            type: "boolean",
          },
          endTime: {
            description:
              "An optional end time for sending auto-replies (epoch ms).",
            format: "int64",
            type: "string",
          },
          responseBodyHtml: {
            description: "Response body in HTML format.",
            type: "string",
          },
          responseBodyPlainText: {
            description: "Response body in plain text format.",
            type: "string",
          },
          responseSubject: {
            description:
              "Optional text to prepend to the subject line in vacation responses.",
            type: "string",
          },
          restrictToContacts: {
            description:
              "Flag that determines whether responses are sent to recipients who are not in the user's list of contacts.",
            type: "boolean",
          },
          restrictToDomain: {
            description:
              "Flag that determines whether responses are sent to recipients who are outside of the user's domain.",
            type: "boolean",
          },
          startTime: {
            description:
              "An optional start time for sending auto-replies (epoch ms).",
            format: "int64",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.stop",
    method: "POST",
    path: "/gmail/v1/users/{userId}/stop",
    summary: "Turn off push notification delivery for the given user mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.threads.list",
    method: "GET",
    path: "/gmail/v1/users/{userId}/threads",
    summary: "Lists the threads in the user's mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "includeSpamTrash",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Include threads from `SPAM` and `TRASH` in the results.",
          type: "boolean",
        },
      },
      {
        name: "labelIds",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return threads with labels that match all of the specified label IDs.",
          items: {
            description:
              "Only return threads with labels that match all of the specified label IDs.",
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "100",
          description: "Maximum number of threads to return.",
          format: "uint32",
          type: "integer",
        },
      },
      {
        name: "pageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "Page token to retrieve a specific page of results in the list.",
          type: "string",
        },
      },
      {
        name: "q",
        in: "query",
        required: false,
        schema: {
          description: "Only return threads matching the specified query.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.threads.get",
    method: "GET",
    path: "/gmail/v1/users/{userId}/threads/{id}",
    summary: "Gets the specified thread.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the thread to retrieve.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "full",
          description: "The format to return the messages in.",
          enum: ["full", "metadata", "minimal"],
          enumDescriptions: [
            "Returns the full email message data with body content parsed in the `payload` field; the `raw` field is not used. Format cannot be used when accessing the api using the gmail.metadata scope.",
            "Returns only email message IDs, labels, and email headers.",
            "Returns only email message IDs and labels; does not return the email headers, body, or payload.",
          ],
          type: "string",
        },
      },
      {
        name: "metadataHeaders",
        in: "query",
        required: false,
        schema: {
          description:
            "When given and format is METADATA, only include headers specified.",
          items: {
            description:
              "When given and format is METADATA, only include headers specified.",
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "gmail.users.threads.modify",
    method: "POST",
    path: "/gmail/v1/users/{userId}/threads/{id}/modify",
    summary: "Modifies the labels applied to the thread.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the thread to modify.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          addLabelIds: {
            description: "A list of IDs of labels to add to this thread.",
            items: { type: "string" },
            type: "array",
          },
          removeLabelIds: {
            description: "A list of IDs of labels to remove from this thread.",
            items: { type: "string" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "gmail.users.threads.trash",
    method: "POST",
    path: "/gmail/v1/users/{userId}/threads/{id}/trash",
    summary: "Moves the specified thread to the trash.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the thread to Trash.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.threads.untrash",
    method: "POST",
    path: "/gmail/v1/users/{userId}/threads/{id}/untrash",
    summary: "Removes the specified thread from the trash.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the thread to remove from Trash.",
          type: "string",
        },
      },
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "gmail.users.watch",
    method: "POST",
    path: "/gmail/v1/users/{userId}/watch",
    summary:
      "Set up or update a push notification watch on the given user mailbox.",
    parameters: [
      {
        name: "userId",
        in: "path",
        required: true,
        schema: {
          default: "me",
          description: "The user's email address.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Set up or update a new push notification watch on this user's mailbox.",
        properties: {
          labelFilterAction: {
            description: "Filtering behavior of `labelIds list` specified.",
            enum: ["include", "exclude"],
            enumDescriptions: [
              "Only get push notifications for message changes relating to labelIds specified.",
              "Get push notifications for all message changes except those relating to labelIds specified.",
            ],
            type: "string",
          },
          labelFilterBehavior: {
            description: "Filtering behavior of `labelIds list` specified.",
            enum: ["include", "exclude"],
            enumDescriptions: [
              "Only get push notifications for message changes relating to labelIds specified.",
              "Get push notifications for all message changes except those relating to labelIds specified.",
            ],
            type: "string",
          },
          labelIds: {
            description: "List of label_ids to restrict notifications about.",
            items: { type: "string" },
            type: "array",
          },
          topicName: {
            description:
              "A fully qualified Google Cloud Pub/Sub API topic name to publish the events to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
];
