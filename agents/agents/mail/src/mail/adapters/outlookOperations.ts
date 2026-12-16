import type { ApiOperation } from "@agentjam/lib-harness";

export const OUTLOOK_MAIL_OPERATIONS: ApiOperation[] = [
  {
    id: "user_GetInferenceClassification",
    method: "GET",
    path: "/me/inferenceClassification",
    summary: "Get inferenceClassification from users",
    parameters: [
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_UpdateInferenceClassification",
    method: "PATCH",
    path: "/me/inferenceClassification",
    summary: "Update the navigation property inferenceClassification in users",
    parameters: [],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              overrides: {
                description:
                  "A set of overrides for a user to always classify messages from specific senders in certain ways: focused, or other.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        classifyAs: {
                          enum: ["focused", "other"],
                          type: "string",
                        },
                        senderEmailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.inferenceClassification_ListOverride",
    method: "GET",
    path: "/me/inferenceClassification/overrides",
    summary: "Get overrides from users",
    parameters: [
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.inferenceClassification_CreateOverride",
    method: "POST",
    path: "/me/inferenceClassification/overrides",
    summary: "Create new navigation property to overrides for users",
    parameters: [],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              classifyAs: { enum: ["focused", "other"], type: "string" },
              senderEmailAddress: {
                additionalProperties: { type: "object" },
                properties: {
                  address: {
                    description: "The email address of the person or entity.",
                    nullable: true,
                    type: "string",
                  },
                  name: {
                    description: "The display name of the person or entity.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.inferenceClassification.override_GetCount",
    method: "GET",
    path: "/me/inferenceClassification/overrides/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.inferenceClassification_GetOverride",
    method: "GET",
    path: "/me/inferenceClassification/overrides/{inferenceClassificationOverride-id}",
    summary: "Get overrides from users",
    parameters: [
      {
        name: "inferenceClassificationOverride-id",
        in: "path",
        required: true,
        schema: {
          description:
            "The unique identifier of inferenceClassificationOverride",
          type: "string",
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.inferenceClassification_UpdateOverride",
    method: "PATCH",
    path: "/me/inferenceClassification/overrides/{inferenceClassificationOverride-id}",
    summary: "Update the navigation property overrides in users",
    parameters: [
      {
        name: "inferenceClassificationOverride-id",
        in: "path",
        required: true,
        schema: {
          description:
            "The unique identifier of inferenceClassificationOverride",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              classifyAs: { enum: ["focused", "other"], type: "string" },
              senderEmailAddress: {
                additionalProperties: { type: "object" },
                properties: {
                  address: {
                    description: "The email address of the person or entity.",
                    nullable: true,
                    type: "string",
                  },
                  name: {
                    description: "The display name of the person or entity.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.inferenceClassification_DeleteOverride",
    method: "DELETE",
    path: "/me/inferenceClassification/overrides/{inferenceClassificationOverride-id}",
    summary: "Delete navigation property overrides for users",
    parameters: [
      {
        name: "inferenceClassificationOverride-id",
        in: "path",
        required: true,
        schema: {
          description:
            "The unique identifier of inferenceClassificationOverride",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user_ListMailFolder",
    method: "GET",
    path: "/me/mailFolders",
    summary: "Get mailFolders from users",
    parameters: [
      {
        name: "includeHiddenFolders",
        in: "query",
        required: false,
        schema: { description: "Include Hidden Folders", type: "string" },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_CreateMailFolder",
    method: "POST",
    path: "/me/mailFolders",
    summary: "Create new navigation property to mailFolders for users",
    parameters: [],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              childFolderCount: {
                description:
                  "The number of immediate child mailFolders in the current mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              childFolders: {
                description:
                  "The collection of child folders in the mailFolder.",
                items: {},
                type: "array",
              },
              displayName: {
                description: "The mailFolder's display name.",
                nullable: true,
                type: "string",
              },
              isHidden: {
                description: "Indicates whether the mailFolder is hidden.",
                nullable: true,
                type: "boolean",
              },
              messageRules: {
                description:
                  "The collection of rules that apply to the user's Inbox folder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        actions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            assignCategories: {
                              description:
                                "A list of categories to be assigned to a message.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            copyToFolder: {
                              description:
                                "The ID of a folder that a message is to be copied to.",
                              nullable: true,
                              type: "string",
                            },
                            delete: {
                              description:
                                "Indicates whether a message should be moved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            forwardAsAttachmentTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded as an attachment.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            forwardTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            markAsRead: {
                              description:
                                "Indicates whether a message should be marked as read.",
                              nullable: true,
                              type: "boolean",
                            },
                            markImportance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            moveToFolder: {
                              description:
                                "The ID of the folder that a message will be moved to.",
                              nullable: true,
                              type: "string",
                            },
                            permanentDelete: {
                              description:
                                "Indicates whether a message should be permanently deleted and not saved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            redirectTo: {
                              description:
                                "The email addresses to which a message should be redirected.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            stopProcessingRules: {
                              description:
                                "Indicates whether subsequent rules should be evaluated.",
                              nullable: true,
                              type: "boolean",
                            },
                          },
                          type: "object",
                        },
                        conditions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        displayName: {
                          description: "The display name of the rule.",
                          nullable: true,
                          type: "string",
                        },
                        exceptions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasError: {
                          description:
                            "Indicates whether the rule is in an error condition.",
                          nullable: true,
                          type: "boolean",
                        },
                        isEnabled: {
                          description:
                            "Indicates whether the rule is enabled to be applied to messages.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadOnly: {
                          description:
                            "Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API.",
                          nullable: true,
                          type: "boolean",
                        },
                        sequence: {
                          description:
                            "Indicates the order in which the rule is executed, among other rules.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          nullable: true,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              messages: {
                description: "The collection of messages in the mailFolder.",
                items: {
                  allOf: [
                    {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            categories: {
                              description:
                                "The categories associated with the item",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            changeKey: {
                              description:
                                "Identifies the version of the item.",
                              nullable: true,
                              type: "string",
                            },
                            createdDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        attachments: {
                          description:
                            "The fileAttachment and itemAttachment attachments for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  contentType: {
                                    description: "The MIME type.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  isInline: {
                                    description:
                                      "true if the attachment is an inline attachment; otherwise, false.",
                                    type: "boolean",
                                  },
                                  lastModifiedDateTime: {
                                    description:
                                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                                    format: "date-time",
                                    nullable: true,
                                    pattern:
                                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                                    type: "string",
                                  },
                                  name: {
                                    description: "The attachment's file name.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  size: {
                                    description:
                                      "The length of the attachment in bytes.",
                                    format: "int32",
                                    maximum: 2147483647,
                                    minimum: -2147483648,
                                    type: "number",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        bccRecipients: {
                          description: "The Bcc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        body: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        bodyPreview: {
                          description:
                            "The first 255 characters of the message body.",
                          nullable: true,
                          type: "string",
                        },
                        ccRecipients: {
                          description: "The Cc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        conversationId: {
                          description:
                            "The ID of the conversation the email belongs to.",
                          nullable: true,
                          type: "string",
                        },
                        conversationIndex: {
                          description:
                            "Indicates the position of the message within the conversation.",
                          format: "base64url",
                          nullable: true,
                          type: "string",
                        },
                        extensions: {
                          description:
                            "The collection of open extensions defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        flag: {
                          additionalProperties: { type: "object" },
                          properties: {
                            completedDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            dueDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            flagStatus: {
                              enum: ["notFlagged", "complete", "flagged"],
                              type: "string",
                            },
                            startDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        from: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasAttachments: {
                          description:
                            "Indicates whether the message has attachments.",
                          nullable: true,
                          type: "boolean",
                        },
                        importance: {
                          enum: ["low", "normal", "high"],
                          type: "string",
                        },
                        inferenceClassification: {
                          enum: ["focused", "other"],
                          type: "string",
                        },
                        internetMessageHeaders: {
                          description:
                            "A collection of message headers defined by RFC5322.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              name: {
                                description:
                                  "Represents the key in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                              value: {
                                description: "The value in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                            },
                            type: "object",
                          },
                          type: "array",
                        },
                        internetMessageId: {
                          description:
                            "The message ID in the format specified by RFC2822.",
                          nullable: true,
                          type: "string",
                        },
                        isDeliveryReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        isDraft: {
                          description:
                            "Indicates whether the message is a draft.",
                          nullable: true,
                          type: "boolean",
                        },
                        isRead: {
                          description:
                            "Indicates whether the message has been read.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        multiValueExtendedProperties: {
                          description:
                            "The collection of multi-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description:
                                      "A collection of property values.",
                                    items: { nullable: true, type: "string" },
                                    type: "array",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        parentFolderId: {
                          description:
                            "The unique identifier for the message's parent mailFolder.",
                          nullable: true,
                          type: "string",
                        },
                        receivedDateTime: {
                          description:
                            "The date and time the message was received.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        replyTo: {
                          description:
                            "The email addresses to use when replying.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        sender: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        sentDateTime: {
                          description:
                            "The date and time the message was sent.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        singleValueExtendedProperties: {
                          description:
                            "The collection of single-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description: "A property value.",
                                    nullable: true,
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        subject: {
                          description: "The subject of the message.",
                          nullable: true,
                          type: "string",
                        },
                        toRecipients: {
                          description: "The To: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        uniqueBody: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        webLink: {
                          description:
                            "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the mailFolder's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              totalItemCount: {
                description: "The number of items in the mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              unreadItemCount: {
                description:
                  "The number of items in the mailFolder marked as unread.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.mailFolder_GetCount",
    method: "GET",
    path: "/me/mailFolders/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder_delta",
    method: "GET",
    path: "/me/mailFolders/microsoft.graph.delta()",
    summary: "Invoke function delta",
    parameters: [
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_GetMailFolder",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}",
    summary: "Get mailFolders from users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "includeHiddenFolders",
        in: "query",
        required: false,
        schema: { description: "Include Hidden Folders", type: "string" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_UpdateMailFolder",
    method: "PATCH",
    path: "/me/mailFolders/{mailFolder-id}",
    summary: "Update the navigation property mailFolders in users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              childFolderCount: {
                description:
                  "The number of immediate child mailFolders in the current mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              childFolders: {
                description:
                  "The collection of child folders in the mailFolder.",
                items: {},
                type: "array",
              },
              displayName: {
                description: "The mailFolder's display name.",
                nullable: true,
                type: "string",
              },
              isHidden: {
                description: "Indicates whether the mailFolder is hidden.",
                nullable: true,
                type: "boolean",
              },
              messageRules: {
                description:
                  "The collection of rules that apply to the user's Inbox folder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        actions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            assignCategories: {
                              description:
                                "A list of categories to be assigned to a message.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            copyToFolder: {
                              description:
                                "The ID of a folder that a message is to be copied to.",
                              nullable: true,
                              type: "string",
                            },
                            delete: {
                              description:
                                "Indicates whether a message should be moved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            forwardAsAttachmentTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded as an attachment.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            forwardTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            markAsRead: {
                              description:
                                "Indicates whether a message should be marked as read.",
                              nullable: true,
                              type: "boolean",
                            },
                            markImportance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            moveToFolder: {
                              description:
                                "The ID of the folder that a message will be moved to.",
                              nullable: true,
                              type: "string",
                            },
                            permanentDelete: {
                              description:
                                "Indicates whether a message should be permanently deleted and not saved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            redirectTo: {
                              description:
                                "The email addresses to which a message should be redirected.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            stopProcessingRules: {
                              description:
                                "Indicates whether subsequent rules should be evaluated.",
                              nullable: true,
                              type: "boolean",
                            },
                          },
                          type: "object",
                        },
                        conditions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        displayName: {
                          description: "The display name of the rule.",
                          nullable: true,
                          type: "string",
                        },
                        exceptions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasError: {
                          description:
                            "Indicates whether the rule is in an error condition.",
                          nullable: true,
                          type: "boolean",
                        },
                        isEnabled: {
                          description:
                            "Indicates whether the rule is enabled to be applied to messages.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadOnly: {
                          description:
                            "Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API.",
                          nullable: true,
                          type: "boolean",
                        },
                        sequence: {
                          description:
                            "Indicates the order in which the rule is executed, among other rules.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          nullable: true,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              messages: {
                description: "The collection of messages in the mailFolder.",
                items: {
                  allOf: [
                    {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            categories: {
                              description:
                                "The categories associated with the item",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            changeKey: {
                              description:
                                "Identifies the version of the item.",
                              nullable: true,
                              type: "string",
                            },
                            createdDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        attachments: {
                          description:
                            "The fileAttachment and itemAttachment attachments for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  contentType: {
                                    description: "The MIME type.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  isInline: {
                                    description:
                                      "true if the attachment is an inline attachment; otherwise, false.",
                                    type: "boolean",
                                  },
                                  lastModifiedDateTime: {
                                    description:
                                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                                    format: "date-time",
                                    nullable: true,
                                    pattern:
                                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                                    type: "string",
                                  },
                                  name: {
                                    description: "The attachment's file name.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  size: {
                                    description:
                                      "The length of the attachment in bytes.",
                                    format: "int32",
                                    maximum: 2147483647,
                                    minimum: -2147483648,
                                    type: "number",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        bccRecipients: {
                          description: "The Bcc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        body: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        bodyPreview: {
                          description:
                            "The first 255 characters of the message body.",
                          nullable: true,
                          type: "string",
                        },
                        ccRecipients: {
                          description: "The Cc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        conversationId: {
                          description:
                            "The ID of the conversation the email belongs to.",
                          nullable: true,
                          type: "string",
                        },
                        conversationIndex: {
                          description:
                            "Indicates the position of the message within the conversation.",
                          format: "base64url",
                          nullable: true,
                          type: "string",
                        },
                        extensions: {
                          description:
                            "The collection of open extensions defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        flag: {
                          additionalProperties: { type: "object" },
                          properties: {
                            completedDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            dueDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            flagStatus: {
                              enum: ["notFlagged", "complete", "flagged"],
                              type: "string",
                            },
                            startDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        from: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasAttachments: {
                          description:
                            "Indicates whether the message has attachments.",
                          nullable: true,
                          type: "boolean",
                        },
                        importance: {
                          enum: ["low", "normal", "high"],
                          type: "string",
                        },
                        inferenceClassification: {
                          enum: ["focused", "other"],
                          type: "string",
                        },
                        internetMessageHeaders: {
                          description:
                            "A collection of message headers defined by RFC5322.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              name: {
                                description:
                                  "Represents the key in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                              value: {
                                description: "The value in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                            },
                            type: "object",
                          },
                          type: "array",
                        },
                        internetMessageId: {
                          description:
                            "The message ID in the format specified by RFC2822.",
                          nullable: true,
                          type: "string",
                        },
                        isDeliveryReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        isDraft: {
                          description:
                            "Indicates whether the message is a draft.",
                          nullable: true,
                          type: "boolean",
                        },
                        isRead: {
                          description:
                            "Indicates whether the message has been read.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        multiValueExtendedProperties: {
                          description:
                            "The collection of multi-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description:
                                      "A collection of property values.",
                                    items: { nullable: true, type: "string" },
                                    type: "array",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        parentFolderId: {
                          description:
                            "The unique identifier for the message's parent mailFolder.",
                          nullable: true,
                          type: "string",
                        },
                        receivedDateTime: {
                          description:
                            "The date and time the message was received.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        replyTo: {
                          description:
                            "The email addresses to use when replying.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        sender: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        sentDateTime: {
                          description:
                            "The date and time the message was sent.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        singleValueExtendedProperties: {
                          description:
                            "The collection of single-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description: "A property value.",
                                    nullable: true,
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        subject: {
                          description: "The subject of the message.",
                          nullable: true,
                          type: "string",
                        },
                        toRecipients: {
                          description: "The To: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        uniqueBody: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        webLink: {
                          description:
                            "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the mailFolder's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              totalItemCount: {
                description: "The number of items in the mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              unreadItemCount: {
                description:
                  "The number of items in the mailFolder marked as unread.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user_DeleteMailFolder",
    method: "DELETE",
    path: "/me/mailFolders/{mailFolder-id}",
    summary: "Delete navigation property mailFolders for users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder_ListChildFolder",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/childFolders",
    summary: "Get childFolders from users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "includeHiddenFolders",
        in: "query",
        required: false,
        schema: { description: "Include Hidden Folders", type: "string" },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_CreateChildFolder",
    method: "POST",
    path: "/me/mailFolders/{mailFolder-id}/childFolders",
    summary: "Create new navigation property to childFolders for users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              childFolderCount: {
                description:
                  "The number of immediate child mailFolders in the current mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              childFolders: {
                description:
                  "The collection of child folders in the mailFolder.",
                items: {},
                type: "array",
              },
              displayName: {
                description: "The mailFolder's display name.",
                nullable: true,
                type: "string",
              },
              isHidden: {
                description: "Indicates whether the mailFolder is hidden.",
                nullable: true,
                type: "boolean",
              },
              messageRules: {
                description:
                  "The collection of rules that apply to the user's Inbox folder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        actions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            assignCategories: {
                              description:
                                "A list of categories to be assigned to a message.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            copyToFolder: {
                              description:
                                "The ID of a folder that a message is to be copied to.",
                              nullable: true,
                              type: "string",
                            },
                            delete: {
                              description:
                                "Indicates whether a message should be moved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            forwardAsAttachmentTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded as an attachment.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            forwardTo: {
                              description:
                                "The email addresses of the recipients to which a message should be forwarded.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            markAsRead: {
                              description:
                                "Indicates whether a message should be marked as read.",
                              nullable: true,
                              type: "boolean",
                            },
                            markImportance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            moveToFolder: {
                              description:
                                "The ID of the folder that a message will be moved to.",
                              nullable: true,
                              type: "string",
                            },
                            permanentDelete: {
                              description:
                                "Indicates whether a message should be permanently deleted and not saved to the Deleted Items folder.",
                              nullable: true,
                              type: "boolean",
                            },
                            redirectTo: {
                              description:
                                "The email addresses to which a message should be redirected.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            stopProcessingRules: {
                              description:
                                "Indicates whether subsequent rules should be evaluated.",
                              nullable: true,
                              type: "boolean",
                            },
                          },
                          type: "object",
                        },
                        conditions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        displayName: {
                          description: "The display name of the rule.",
                          nullable: true,
                          type: "string",
                        },
                        exceptions: {
                          additionalProperties: { type: "object" },
                          properties: {
                            bodyContains: {
                              description:
                                "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            bodyOrSubjectContains: {
                              description:
                                "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            categories: {
                              description:
                                "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            fromAddresses: {
                              description:
                                "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            hasAttachments: {
                              description:
                                "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            headerContains: {
                              description:
                                "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            importance: {
                              enum: ["low", "normal", "high"],
                              type: "string",
                            },
                            isApprovalRequest: {
                              description:
                                "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticForward: {
                              description:
                                "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isAutomaticReply: {
                              description:
                                "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isEncrypted: {
                              description:
                                "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingRequest: {
                              description:
                                "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isMeetingResponse: {
                              description:
                                "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isNonDeliveryReport: {
                              description:
                                "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isPermissionControlled: {
                              description:
                                "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isReadReceipt: {
                              description:
                                "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isSigned: {
                              description:
                                "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            isVoicemail: {
                              description:
                                "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            messageActionFlag: {
                              enum: [
                                "any",
                                "call",
                                "doNotForward",
                                "followUp",
                                "fyi",
                                "forward",
                                "noResponseNecessary",
                                "read",
                                "reply",
                                "replyToAll",
                                "review",
                              ],
                              type: "string",
                            },
                            notSentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            recipientContains: {
                              description:
                                "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            senderContains: {
                              description:
                                "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            sensitivity: {
                              enum: [
                                "normal",
                                "personal",
                                "private",
                                "confidential",
                              ],
                              type: "string",
                            },
                            sentCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentOnlyToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToAddresses: {
                              description:
                                "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                              items: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  emailAddress: {
                                    additionalProperties: { type: "object" },
                                    properties: {
                                      address: {
                                        description:
                                          "The email address of the person or entity.",
                                        nullable: true,
                                        type: "string",
                                      },
                                      name: {
                                        description:
                                          "The display name of the person or entity.",
                                        nullable: true,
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
                            sentToMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            sentToOrCcMe: {
                              description:
                                "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                              nullable: true,
                              type: "boolean",
                            },
                            subjectContains: {
                              description:
                                "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            withinSizeRange: {
                              additionalProperties: { type: "object" },
                              properties: {
                                maximumSize: {
                                  description:
                                    "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                                minimumSize: {
                                  description:
                                    "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                                  format: "int32",
                                  maximum: 2147483647,
                                  minimum: -2147483648,
                                  nullable: true,
                                  type: "number",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasError: {
                          description:
                            "Indicates whether the rule is in an error condition.",
                          nullable: true,
                          type: "boolean",
                        },
                        isEnabled: {
                          description:
                            "Indicates whether the rule is enabled to be applied to messages.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadOnly: {
                          description:
                            "Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API.",
                          nullable: true,
                          type: "boolean",
                        },
                        sequence: {
                          description:
                            "Indicates the order in which the rule is executed, among other rules.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          nullable: true,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              messages: {
                description: "The collection of messages in the mailFolder.",
                items: {
                  allOf: [
                    {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            categories: {
                              description:
                                "The categories associated with the item",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                            changeKey: {
                              description:
                                "Identifies the version of the item.",
                              nullable: true,
                              type: "string",
                            },
                            createdDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        attachments: {
                          description:
                            "The fileAttachment and itemAttachment attachments for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  contentType: {
                                    description: "The MIME type.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  isInline: {
                                    description:
                                      "true if the attachment is an inline attachment; otherwise, false.",
                                    type: "boolean",
                                  },
                                  lastModifiedDateTime: {
                                    description:
                                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                                    format: "date-time",
                                    nullable: true,
                                    pattern:
                                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                                    type: "string",
                                  },
                                  name: {
                                    description: "The attachment's file name.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  size: {
                                    description:
                                      "The length of the attachment in bytes.",
                                    format: "int32",
                                    maximum: 2147483647,
                                    minimum: -2147483648,
                                    type: "number",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        bccRecipients: {
                          description: "The Bcc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        body: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        bodyPreview: {
                          description:
                            "The first 255 characters of the message body.",
                          nullable: true,
                          type: "string",
                        },
                        ccRecipients: {
                          description: "The Cc: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        conversationId: {
                          description:
                            "The ID of the conversation the email belongs to.",
                          nullable: true,
                          type: "string",
                        },
                        conversationIndex: {
                          description:
                            "Indicates the position of the message within the conversation.",
                          format: "base64url",
                          nullable: true,
                          type: "string",
                        },
                        extensions: {
                          description:
                            "The collection of open extensions defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        flag: {
                          additionalProperties: { type: "object" },
                          properties: {
                            completedDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            dueDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                            flagStatus: {
                              enum: ["notFlagged", "complete", "flagged"],
                              type: "string",
                            },
                            startDateTime: {
                              additionalProperties: { type: "object" },
                              properties: {
                                dateTime: {
                                  description:
                                    "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                                  type: "string",
                                },
                                timeZone: {
                                  description:
                                    "Represents a time zone, for example, 'Pacific Standard Time'.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        from: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        hasAttachments: {
                          description:
                            "Indicates whether the message has attachments.",
                          nullable: true,
                          type: "boolean",
                        },
                        importance: {
                          enum: ["low", "normal", "high"],
                          type: "string",
                        },
                        inferenceClassification: {
                          enum: ["focused", "other"],
                          type: "string",
                        },
                        internetMessageHeaders: {
                          description:
                            "A collection of message headers defined by RFC5322.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              name: {
                                description:
                                  "Represents the key in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                              value: {
                                description: "The value in a key-value pair.",
                                nullable: true,
                                type: "string",
                              },
                            },
                            type: "object",
                          },
                          type: "array",
                        },
                        internetMessageId: {
                          description:
                            "The message ID in the format specified by RFC2822.",
                          nullable: true,
                          type: "string",
                        },
                        isDeliveryReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        isDraft: {
                          description:
                            "Indicates whether the message is a draft.",
                          nullable: true,
                          type: "boolean",
                        },
                        isRead: {
                          description:
                            "Indicates whether the message has been read.",
                          nullable: true,
                          type: "boolean",
                        },
                        isReadReceiptRequested: {
                          description:
                            "Indicates whether a read receipt is requested for the message.",
                          nullable: true,
                          type: "boolean",
                        },
                        multiValueExtendedProperties: {
                          description:
                            "The collection of multi-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description:
                                      "A collection of property values.",
                                    items: { nullable: true, type: "string" },
                                    type: "array",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        parentFolderId: {
                          description:
                            "The unique identifier for the message's parent mailFolder.",
                          nullable: true,
                          type: "string",
                        },
                        receivedDateTime: {
                          description:
                            "The date and time the message was received.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        replyTo: {
                          description:
                            "The email addresses to use when replying.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        sender: {
                          additionalProperties: { type: "object" },
                          properties: {
                            emailAddress: {
                              additionalProperties: { type: "object" },
                              properties: {
                                address: {
                                  description:
                                    "The email address of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "The display name of the person or entity.",
                                  nullable: true,
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          },
                          type: "object",
                        },
                        sentDateTime: {
                          description:
                            "The date and time the message was sent.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        singleValueExtendedProperties: {
                          description:
                            "The collection of single-value extended properties defined for the message.",
                          items: {
                            allOf: [
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  id: {
                                    description:
                                      "The unique identifier for an entity.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                              {
                                additionalProperties: { type: "object" },
                                properties: {
                                  value: {
                                    description: "A property value.",
                                    nullable: true,
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        subject: {
                          description: "The subject of the message.",
                          nullable: true,
                          type: "string",
                        },
                        toRecipients: {
                          description: "The To: recipients for the message.",
                          items: {
                            additionalProperties: { type: "object" },
                            properties: {
                              emailAddress: {
                                additionalProperties: { type: "object" },
                                properties: {
                                  address: {
                                    description:
                                      "The email address of the person or entity.",
                                    nullable: true,
                                    type: "string",
                                  },
                                  name: {
                                    description:
                                      "The display name of the person or entity.",
                                    nullable: true,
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
                        uniqueBody: {
                          additionalProperties: { type: "object" },
                          properties: {
                            content: {
                              description: "The content of the item.",
                              nullable: true,
                              type: "string",
                            },
                            contentType: {
                              enum: ["text", "html"],
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        webLink: {
                          description:
                            "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the mailFolder's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the mailFolder.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              totalItemCount: {
                description: "The number of items in the mailFolder.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
              unreadItemCount: {
                description:
                  "The number of items in the mailFolder marked as unread.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.mailFolder.childFolder_GetCount",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/childFolders/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder.childFolder_delta",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/childFolders/microsoft.graph.delta()",
    summary: "Invoke function delta",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_ListMessageRule",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messageRules",
    summary: "Get messageRules from users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_CreateMessageRule",
    method: "POST",
    path: "/me/mailFolders/{mailFolder-id}/messageRules",
    summary: "Create new navigation property to messageRules for users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              actions: {
                additionalProperties: { type: "object" },
                properties: {
                  assignCategories: {
                    description:
                      "A list of categories to be assigned to a message.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  copyToFolder: {
                    description:
                      "The ID of a folder that a message is to be copied to.",
                    nullable: true,
                    type: "string",
                  },
                  delete: {
                    description:
                      "Indicates whether a message should be moved to the Deleted Items folder.",
                    nullable: true,
                    type: "boolean",
                  },
                  forwardAsAttachmentTo: {
                    description:
                      "The email addresses of the recipients to which a message should be forwarded as an attachment.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  forwardTo: {
                    description:
                      "The email addresses of the recipients to which a message should be forwarded.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  markAsRead: {
                    description:
                      "Indicates whether a message should be marked as read.",
                    nullable: true,
                    type: "boolean",
                  },
                  markImportance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  moveToFolder: {
                    description:
                      "The ID of the folder that a message will be moved to.",
                    nullable: true,
                    type: "string",
                  },
                  permanentDelete: {
                    description:
                      "Indicates whether a message should be permanently deleted and not saved to the Deleted Items folder.",
                    nullable: true,
                    type: "boolean",
                  },
                  redirectTo: {
                    description:
                      "The email addresses to which a message should be redirected.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  stopProcessingRules: {
                    description:
                      "Indicates whether subsequent rules should be evaluated.",
                    nullable: true,
                    type: "boolean",
                  },
                },
                type: "object",
              },
              conditions: {
                additionalProperties: { type: "object" },
                properties: {
                  bodyContains: {
                    description:
                      "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  bodyOrSubjectContains: {
                    description:
                      "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  categories: {
                    description:
                      "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  fromAddresses: {
                    description:
                      "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  hasAttachments: {
                    description:
                      "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  headerContains: {
                    description:
                      "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  isApprovalRequest: {
                    description:
                      "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticForward: {
                    description:
                      "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticReply: {
                    description:
                      "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isEncrypted: {
                    description:
                      "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingRequest: {
                    description:
                      "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingResponse: {
                    description:
                      "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isNonDeliveryReport: {
                    description:
                      "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isPermissionControlled: {
                    description:
                      "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceipt: {
                    description:
                      "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isSigned: {
                    description:
                      "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isVoicemail: {
                    description:
                      "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  messageActionFlag: {
                    enum: [
                      "any",
                      "call",
                      "doNotForward",
                      "followUp",
                      "fyi",
                      "forward",
                      "noResponseNecessary",
                      "read",
                      "reply",
                      "replyToAll",
                      "review",
                    ],
                    type: "string",
                  },
                  notSentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  recipientContains: {
                    description:
                      "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  senderContains: {
                    description:
                      "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  sensitivity: {
                    enum: ["normal", "personal", "private", "confidential"],
                    type: "string",
                  },
                  sentCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentOnlyToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToAddresses: {
                    description:
                      "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToOrCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  subjectContains: {
                    description:
                      "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  withinSizeRange: {
                    additionalProperties: { type: "object" },
                    properties: {
                      maximumSize: {
                        description:
                          "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                      minimumSize: {
                        description:
                          "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              displayName: {
                description: "The display name of the rule.",
                nullable: true,
                type: "string",
              },
              exceptions: {
                additionalProperties: { type: "object" },
                properties: {
                  bodyContains: {
                    description:
                      "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  bodyOrSubjectContains: {
                    description:
                      "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  categories: {
                    description:
                      "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  fromAddresses: {
                    description:
                      "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  hasAttachments: {
                    description:
                      "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  headerContains: {
                    description:
                      "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  isApprovalRequest: {
                    description:
                      "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticForward: {
                    description:
                      "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticReply: {
                    description:
                      "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isEncrypted: {
                    description:
                      "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingRequest: {
                    description:
                      "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingResponse: {
                    description:
                      "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isNonDeliveryReport: {
                    description:
                      "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isPermissionControlled: {
                    description:
                      "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceipt: {
                    description:
                      "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isSigned: {
                    description:
                      "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isVoicemail: {
                    description:
                      "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  messageActionFlag: {
                    enum: [
                      "any",
                      "call",
                      "doNotForward",
                      "followUp",
                      "fyi",
                      "forward",
                      "noResponseNecessary",
                      "read",
                      "reply",
                      "replyToAll",
                      "review",
                    ],
                    type: "string",
                  },
                  notSentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  recipientContains: {
                    description:
                      "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  senderContains: {
                    description:
                      "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  sensitivity: {
                    enum: ["normal", "personal", "private", "confidential"],
                    type: "string",
                  },
                  sentCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentOnlyToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToAddresses: {
                    description:
                      "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToOrCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  subjectContains: {
                    description:
                      "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  withinSizeRange: {
                    additionalProperties: { type: "object" },
                    properties: {
                      maximumSize: {
                        description:
                          "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                      minimumSize: {
                        description:
                          "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              hasError: {
                description:
                  "Indicates whether the rule is in an error condition.",
                nullable: true,
                type: "boolean",
              },
              isEnabled: {
                description:
                  "Indicates whether the rule is enabled to be applied to messages.",
                nullable: true,
                type: "boolean",
              },
              isReadOnly: {
                description:
                  "Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API.",
                nullable: true,
                type: "boolean",
              },
              sequence: {
                description:
                  "Indicates the order in which the rule is executed, among other rules.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.mailFolder.messageRule_GetCount",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messageRules/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder_GetMessageRule",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messageRules/{messageRule-id}",
    summary: "Get messageRules from users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "messageRule-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of messageRule",
          type: "string",
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_UpdateMessageRule",
    method: "PATCH",
    path: "/me/mailFolders/{mailFolder-id}/messageRules/{messageRule-id}",
    summary: "Update the navigation property messageRules in users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "messageRule-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of messageRule",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              actions: {
                additionalProperties: { type: "object" },
                properties: {
                  assignCategories: {
                    description:
                      "A list of categories to be assigned to a message.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  copyToFolder: {
                    description:
                      "The ID of a folder that a message is to be copied to.",
                    nullable: true,
                    type: "string",
                  },
                  delete: {
                    description:
                      "Indicates whether a message should be moved to the Deleted Items folder.",
                    nullable: true,
                    type: "boolean",
                  },
                  forwardAsAttachmentTo: {
                    description:
                      "The email addresses of the recipients to which a message should be forwarded as an attachment.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  forwardTo: {
                    description:
                      "The email addresses of the recipients to which a message should be forwarded.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  markAsRead: {
                    description:
                      "Indicates whether a message should be marked as read.",
                    nullable: true,
                    type: "boolean",
                  },
                  markImportance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  moveToFolder: {
                    description:
                      "The ID of the folder that a message will be moved to.",
                    nullable: true,
                    type: "string",
                  },
                  permanentDelete: {
                    description:
                      "Indicates whether a message should be permanently deleted and not saved to the Deleted Items folder.",
                    nullable: true,
                    type: "boolean",
                  },
                  redirectTo: {
                    description:
                      "The email addresses to which a message should be redirected.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  stopProcessingRules: {
                    description:
                      "Indicates whether subsequent rules should be evaluated.",
                    nullable: true,
                    type: "boolean",
                  },
                },
                type: "object",
              },
              conditions: {
                additionalProperties: { type: "object" },
                properties: {
                  bodyContains: {
                    description:
                      "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  bodyOrSubjectContains: {
                    description:
                      "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  categories: {
                    description:
                      "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  fromAddresses: {
                    description:
                      "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  hasAttachments: {
                    description:
                      "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  headerContains: {
                    description:
                      "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  isApprovalRequest: {
                    description:
                      "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticForward: {
                    description:
                      "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticReply: {
                    description:
                      "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isEncrypted: {
                    description:
                      "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingRequest: {
                    description:
                      "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingResponse: {
                    description:
                      "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isNonDeliveryReport: {
                    description:
                      "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isPermissionControlled: {
                    description:
                      "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceipt: {
                    description:
                      "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isSigned: {
                    description:
                      "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isVoicemail: {
                    description:
                      "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  messageActionFlag: {
                    enum: [
                      "any",
                      "call",
                      "doNotForward",
                      "followUp",
                      "fyi",
                      "forward",
                      "noResponseNecessary",
                      "read",
                      "reply",
                      "replyToAll",
                      "review",
                    ],
                    type: "string",
                  },
                  notSentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  recipientContains: {
                    description:
                      "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  senderContains: {
                    description:
                      "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  sensitivity: {
                    enum: ["normal", "personal", "private", "confidential"],
                    type: "string",
                  },
                  sentCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentOnlyToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToAddresses: {
                    description:
                      "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToOrCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  subjectContains: {
                    description:
                      "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  withinSizeRange: {
                    additionalProperties: { type: "object" },
                    properties: {
                      maximumSize: {
                        description:
                          "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                      minimumSize: {
                        description:
                          "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              displayName: {
                description: "The display name of the rule.",
                nullable: true,
                type: "string",
              },
              exceptions: {
                additionalProperties: { type: "object" },
                properties: {
                  bodyContains: {
                    description:
                      "Represents the strings that should appear in the body of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  bodyOrSubjectContains: {
                    description:
                      "Represents the strings that should appear in the body or subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  categories: {
                    description:
                      "Represents the categories that an incoming message should be labeled with in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  fromAddresses: {
                    description:
                      "Represents the specific sender email addresses of an incoming message in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  hasAttachments: {
                    description:
                      "Indicates whether an incoming message must have attachments in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  headerContains: {
                    description:
                      "Represents the strings that appear in the headers of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  isApprovalRequest: {
                    description:
                      "Indicates whether an incoming message must be an approval request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticForward: {
                    description:
                      "Indicates whether an incoming message must be automatically forwarded in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isAutomaticReply: {
                    description:
                      "Indicates whether an incoming message must be an auto reply in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isEncrypted: {
                    description:
                      "Indicates whether an incoming message must be encrypted in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingRequest: {
                    description:
                      "Indicates whether an incoming message must be a meeting request in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isMeetingResponse: {
                    description:
                      "Indicates whether an incoming message must be a meeting response in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isNonDeliveryReport: {
                    description:
                      "Indicates whether an incoming message must be a non-delivery report in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isPermissionControlled: {
                    description:
                      "Indicates whether an incoming message must be permission controlled (RMS-protected) in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceipt: {
                    description:
                      "Indicates whether an incoming message must be a read receipt in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isSigned: {
                    description:
                      "Indicates whether an incoming message must be S/MIME-signed in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  isVoicemail: {
                    description:
                      "Indicates whether an incoming message must be a voice mail in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  messageActionFlag: {
                    enum: [
                      "any",
                      "call",
                      "doNotForward",
                      "followUp",
                      "fyi",
                      "forward",
                      "noResponseNecessary",
                      "read",
                      "reply",
                      "replyToAll",
                      "review",
                    ],
                    type: "string",
                  },
                  notSentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must not be a recipient of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  recipientContains: {
                    description:
                      "Represents the strings that appear in either the toRecipients or ccRecipients properties of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  senderContains: {
                    description:
                      "Represents the strings that appear in the from property of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  sensitivity: {
                    enum: ["normal", "personal", "private", "confidential"],
                    type: "string",
                  },
                  sentCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentOnlyToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be the only recipient in an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToAddresses: {
                    description:
                      "Represents the email addresses that an incoming message must have been sent to in order for the condition or exception to apply.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sentToMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in the toRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  sentToOrCcMe: {
                    description:
                      "Indicates whether the owner of the mailbox must be in either a toRecipients or ccRecipients property of an incoming message in order for the condition or exception to apply.",
                    nullable: true,
                    type: "boolean",
                  },
                  subjectContains: {
                    description:
                      "Represents the strings that appear in the subject of an incoming message in order for the condition or exception to apply.",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  withinSizeRange: {
                    additionalProperties: { type: "object" },
                    properties: {
                      maximumSize: {
                        description:
                          "The maximum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                      minimumSize: {
                        description:
                          "The minimum size (in kilobytes) that an incoming message must have in order for a condition or exception to apply.",
                        format: "int32",
                        maximum: 2147483647,
                        minimum: -2147483648,
                        nullable: true,
                        type: "number",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              hasError: {
                description:
                  "Indicates whether the rule is in an error condition.",
                nullable: true,
                type: "boolean",
              },
              isEnabled: {
                description:
                  "Indicates whether the rule is enabled to be applied to messages.",
                nullable: true,
                type: "boolean",
              },
              isReadOnly: {
                description:
                  "Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API.",
                nullable: true,
                type: "boolean",
              },
              sequence: {
                description:
                  "Indicates the order in which the rule is executed, among other rules.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                nullable: true,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.mailFolder_DeleteMessageRule",
    method: "DELETE",
    path: "/me/mailFolders/{mailFolder-id}/messageRules/{messageRule-id}",
    summary: "Delete navigation property messageRules for users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "messageRule-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of messageRule",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder_ListMessage",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messages",
    summary: "Get messages from users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_CreateMessage",
    method: "POST",
    path: "/me/mailFolders/{mailFolder-id}/messages",
    summary: "Create new navigation property to messages for users",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            allOf: [
              {
                additionalProperties: { type: "object" },
                properties: {
                  id: {
                    description: "The unique identifier for an entity.",
                    type: "string",
                  },
                },
                type: "object",
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  categories: {
                    description: "The categories associated with the item",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  changeKey: {
                    description: "Identifies the version of the item.",
                    nullable: true,
                    type: "string",
                  },
                  createdDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  lastModifiedDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              attachments: {
                description:
                  "The fileAttachment and itemAttachment attachments for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        contentType: {
                          description: "The MIME type.",
                          nullable: true,
                          type: "string",
                        },
                        isInline: {
                          description:
                            "true if the attachment is an inline attachment; otherwise, false.",
                          type: "boolean",
                        },
                        lastModifiedDateTime: {
                          description:
                            "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        name: {
                          description: "The attachment's file name.",
                          nullable: true,
                          type: "string",
                        },
                        size: {
                          description: "The length of the attachment in bytes.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              bccRecipients: {
                description: "The Bcc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              body: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              bodyPreview: {
                description: "The first 255 characters of the message body.",
                nullable: true,
                type: "string",
              },
              ccRecipients: {
                description: "The Cc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              conversationId: {
                description: "The ID of the conversation the email belongs to.",
                nullable: true,
                type: "string",
              },
              conversationIndex: {
                description:
                  "Indicates the position of the message within the conversation.",
                format: "base64url",
                nullable: true,
                type: "string",
              },
              extensions: {
                description:
                  "The collection of open extensions defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              flag: {
                additionalProperties: { type: "object" },
                properties: {
                  completedDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  dueDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  flagStatus: {
                    enum: ["notFlagged", "complete", "flagged"],
                    type: "string",
                  },
                  startDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              from: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              hasAttachments: {
                description: "Indicates whether the message has attachments.",
                nullable: true,
                type: "boolean",
              },
              importance: { enum: ["low", "normal", "high"], type: "string" },
              inferenceClassification: {
                enum: ["focused", "other"],
                type: "string",
              },
              internetMessageHeaders: {
                description:
                  "A collection of message headers defined by RFC5322.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    name: {
                      description: "Represents the key in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                    value: {
                      description: "The value in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              internetMessageId: {
                description:
                  "The message ID in the format specified by RFC2822.",
                nullable: true,
                type: "string",
              },
              isDeliveryReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              isDraft: {
                description: "Indicates whether the message is a draft.",
                nullable: true,
                type: "boolean",
              },
              isRead: {
                description: "Indicates whether the message has been read.",
                nullable: true,
                type: "boolean",
              },
              isReadReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the message's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              receivedDateTime: {
                description: "The date and time the message was received.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              replyTo: {
                description: "The email addresses to use when replying.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              sender: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              sentDateTime: {
                description: "The date and time the message was sent.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              subject: {
                description: "The subject of the message.",
                nullable: true,
                type: "string",
              },
              toRecipients: {
                description: "The To: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              uniqueBody: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              webLink: {
                description:
                  "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                nullable: true,
                type: "string",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.mailFolder.message_GetCount",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messages/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.mailFolder.message_delta",
    method: "GET",
    path: "/me/mailFolders/{mailFolder-id}/messages/microsoft.graph.delta()",
    summary: "Invoke function delta",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
      {
        name: "changeType",
        in: "query",
        required: false,
        schema: {
          description:
            "A custom query option to filter the delta response based on the type of change.",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.mailFolder_copy",
    method: "POST",
    path: "/me/mailFolders/{mailFolder-id}/microsoft.graph.copy",
    summary: "Invoke action copy",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: { DestinationId: { type: "string" } },
        type: "object",
      },
    },
  },
  {
    id: "user.mailFolder_move",
    method: "POST",
    path: "/me/mailFolders/{mailFolder-id}/microsoft.graph.move",
    summary: "Invoke action move",
    parameters: [
      {
        name: "mailFolder-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of mailFolder",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: { DestinationId: { type: "string" } },
        type: "object",
      },
    },
  },
  {
    id: "user_ListMessage",
    method: "GET",
    path: "/me/messages",
    summary: "Get messages from users",
    parameters: [
      {
        name: "includeHiddenMessages",
        in: "query",
        required: false,
        schema: { description: "Include Hidden Messages", type: "string" },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_CreateMessage",
    method: "POST",
    path: "/me/messages",
    summary: "Create new navigation property to messages for users",
    parameters: [],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            allOf: [
              {
                additionalProperties: { type: "object" },
                properties: {
                  id: {
                    description: "The unique identifier for an entity.",
                    type: "string",
                  },
                },
                type: "object",
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  categories: {
                    description: "The categories associated with the item",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  changeKey: {
                    description: "Identifies the version of the item.",
                    nullable: true,
                    type: "string",
                  },
                  createdDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  lastModifiedDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              attachments: {
                description:
                  "The fileAttachment and itemAttachment attachments for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        contentType: {
                          description: "The MIME type.",
                          nullable: true,
                          type: "string",
                        },
                        isInline: {
                          description:
                            "true if the attachment is an inline attachment; otherwise, false.",
                          type: "boolean",
                        },
                        lastModifiedDateTime: {
                          description:
                            "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        name: {
                          description: "The attachment's file name.",
                          nullable: true,
                          type: "string",
                        },
                        size: {
                          description: "The length of the attachment in bytes.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              bccRecipients: {
                description: "The Bcc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              body: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              bodyPreview: {
                description: "The first 255 characters of the message body.",
                nullable: true,
                type: "string",
              },
              ccRecipients: {
                description: "The Cc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              conversationId: {
                description: "The ID of the conversation the email belongs to.",
                nullable: true,
                type: "string",
              },
              conversationIndex: {
                description:
                  "Indicates the position of the message within the conversation.",
                format: "base64url",
                nullable: true,
                type: "string",
              },
              extensions: {
                description:
                  "The collection of open extensions defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              flag: {
                additionalProperties: { type: "object" },
                properties: {
                  completedDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  dueDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  flagStatus: {
                    enum: ["notFlagged", "complete", "flagged"],
                    type: "string",
                  },
                  startDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              from: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              hasAttachments: {
                description: "Indicates whether the message has attachments.",
                nullable: true,
                type: "boolean",
              },
              importance: { enum: ["low", "normal", "high"], type: "string" },
              inferenceClassification: {
                enum: ["focused", "other"],
                type: "string",
              },
              internetMessageHeaders: {
                description:
                  "A collection of message headers defined by RFC5322.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    name: {
                      description: "Represents the key in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                    value: {
                      description: "The value in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              internetMessageId: {
                description:
                  "The message ID in the format specified by RFC2822.",
                nullable: true,
                type: "string",
              },
              isDeliveryReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              isDraft: {
                description: "Indicates whether the message is a draft.",
                nullable: true,
                type: "boolean",
              },
              isRead: {
                description: "Indicates whether the message has been read.",
                nullable: true,
                type: "boolean",
              },
              isReadReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the message's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              receivedDateTime: {
                description: "The date and time the message was received.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              replyTo: {
                description: "The email addresses to use when replying.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              sender: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              sentDateTime: {
                description: "The date and time the message was sent.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              subject: {
                description: "The subject of the message.",
                nullable: true,
                type: "string",
              },
              toRecipients: {
                description: "The To: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              uniqueBody: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              webLink: {
                description:
                  "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                nullable: true,
                type: "string",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.message_GetCount",
    method: "GET",
    path: "/me/messages/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message_delta",
    method: "GET",
    path: "/me/messages/microsoft.graph.delta()",
    summary: "Invoke function delta",
    parameters: [
      {
        name: "changeType",
        in: "query",
        required: false,
        schema: {
          description:
            "A custom query option to filter the delta response based on the type of change.",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_GetMessage",
    method: "GET",
    path: "/me/messages/{message-id}",
    summary: "Get messages from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "includeHiddenMessages",
        in: "query",
        required: false,
        schema: { description: "Include Hidden Messages", type: "string" },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user_UpdateMessage",
    method: "PATCH",
    path: "/me/messages/{message-id}",
    summary: "Update the navigation property messages in users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            allOf: [
              {
                additionalProperties: { type: "object" },
                properties: {
                  id: {
                    description: "The unique identifier for an entity.",
                    type: "string",
                  },
                },
                type: "object",
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  categories: {
                    description: "The categories associated with the item",
                    items: { nullable: true, type: "string" },
                    type: "array",
                  },
                  changeKey: {
                    description: "Identifies the version of the item.",
                    nullable: true,
                    type: "string",
                  },
                  createdDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  lastModifiedDateTime: {
                    description:
                      "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              attachments: {
                description:
                  "The fileAttachment and itemAttachment attachments for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        contentType: {
                          description: "The MIME type.",
                          nullable: true,
                          type: "string",
                        },
                        isInline: {
                          description:
                            "true if the attachment is an inline attachment; otherwise, false.",
                          type: "boolean",
                        },
                        lastModifiedDateTime: {
                          description:
                            "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                          format: "date-time",
                          nullable: true,
                          pattern:
                            "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                          type: "string",
                        },
                        name: {
                          description: "The attachment's file name.",
                          nullable: true,
                          type: "string",
                        },
                        size: {
                          description: "The length of the attachment in bytes.",
                          format: "int32",
                          maximum: 2147483647,
                          minimum: -2147483648,
                          type: "number",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              bccRecipients: {
                description: "The Bcc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              body: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              bodyPreview: {
                description: "The first 255 characters of the message body.",
                nullable: true,
                type: "string",
              },
              ccRecipients: {
                description: "The Cc: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              conversationId: {
                description: "The ID of the conversation the email belongs to.",
                nullable: true,
                type: "string",
              },
              conversationIndex: {
                description:
                  "Indicates the position of the message within the conversation.",
                format: "base64url",
                nullable: true,
                type: "string",
              },
              extensions: {
                description:
                  "The collection of open extensions defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              flag: {
                additionalProperties: { type: "object" },
                properties: {
                  completedDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  dueDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  flagStatus: {
                    enum: ["notFlagged", "complete", "flagged"],
                    type: "string",
                  },
                  startDateTime: {
                    additionalProperties: { type: "object" },
                    properties: {
                      dateTime: {
                        description:
                          "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                        type: "string",
                      },
                      timeZone: {
                        description:
                          "Represents a time zone, for example, 'Pacific Standard Time'.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              from: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              hasAttachments: {
                description: "Indicates whether the message has attachments.",
                nullable: true,
                type: "boolean",
              },
              importance: { enum: ["low", "normal", "high"], type: "string" },
              inferenceClassification: {
                enum: ["focused", "other"],
                type: "string",
              },
              internetMessageHeaders: {
                description:
                  "A collection of message headers defined by RFC5322.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    name: {
                      description: "Represents the key in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                    value: {
                      description: "The value in a key-value pair.",
                      nullable: true,
                      type: "string",
                    },
                  },
                  type: "object",
                },
                type: "array",
              },
              internetMessageId: {
                description:
                  "The message ID in the format specified by RFC2822.",
                nullable: true,
                type: "string",
              },
              isDeliveryReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              isDraft: {
                description: "Indicates whether the message is a draft.",
                nullable: true,
                type: "boolean",
              },
              isRead: {
                description: "Indicates whether the message has been read.",
                nullable: true,
                type: "boolean",
              },
              isReadReceiptRequested: {
                description:
                  "Indicates whether a read receipt is requested for the message.",
                nullable: true,
                type: "boolean",
              },
              multiValueExtendedProperties: {
                description:
                  "The collection of multi-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A collection of property values.",
                          items: { nullable: true, type: "string" },
                          type: "array",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              parentFolderId: {
                description:
                  "The unique identifier for the message's parent mailFolder.",
                nullable: true,
                type: "string",
              },
              receivedDateTime: {
                description: "The date and time the message was received.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              replyTo: {
                description: "The email addresses to use when replying.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              sender: {
                additionalProperties: { type: "object" },
                properties: {
                  emailAddress: {
                    additionalProperties: { type: "object" },
                    properties: {
                      address: {
                        description:
                          "The email address of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                      name: {
                        description:
                          "The display name of the person or entity.",
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              sentDateTime: {
                description: "The date and time the message was sent.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              singleValueExtendedProperties: {
                description:
                  "The collection of single-value extended properties defined for the message.",
                items: {
                  allOf: [
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        id: {
                          description: "The unique identifier for an entity.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    {
                      additionalProperties: { type: "object" },
                      properties: {
                        value: {
                          description: "A property value.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              subject: {
                description: "The subject of the message.",
                nullable: true,
                type: "string",
              },
              toRecipients: {
                description: "The To: recipients for the message.",
                items: {
                  additionalProperties: { type: "object" },
                  properties: {
                    emailAddress: {
                      additionalProperties: { type: "object" },
                      properties: {
                        address: {
                          description:
                            "The email address of the person or entity.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description:
                            "The display name of the person or entity.",
                          nullable: true,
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
              uniqueBody: {
                additionalProperties: { type: "object" },
                properties: {
                  content: {
                    description: "The content of the item.",
                    nullable: true,
                    type: "string",
                  },
                  contentType: { enum: ["text", "html"], type: "string" },
                },
                type: "object",
              },
              webLink: {
                description:
                  "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                nullable: true,
                type: "string",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user_DeleteMessage",
    method: "DELETE",
    path: "/me/messages/{message-id}",
    summary: "Delete navigation property messages for users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user_GetMessagesContent",
    method: "GET",
    path: "/me/messages/{message-id}/$value",
    summary:
      "Get media content for the navigation property messages from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user_DeleteMessagesContent",
    method: "DELETE",
    path: "/me/messages/{message-id}/$value",
    summary:
      "Delete media content for the navigation property messages in users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message_ListAttachment",
    method: "GET",
    path: "/me/messages/{message-id}/attachments",
    summary: "Get attachments from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.message_CreateAttachment",
    method: "POST",
    path: "/me/messages/{message-id}/attachments",
    summary: "Create new navigation property to attachments for users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          {
            additionalProperties: { type: "object" },
            properties: {
              contentType: {
                description: "The MIME type.",
                nullable: true,
                type: "string",
              },
              isInline: {
                description:
                  "true if the attachment is an inline attachment; otherwise, false.",
                type: "boolean",
              },
              lastModifiedDateTime: {
                description:
                  "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                format: "date-time",
                nullable: true,
                pattern:
                  "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                type: "string",
              },
              name: {
                description: "The attachment's file name.",
                nullable: true,
                type: "string",
              },
              size: {
                description: "The length of the attachment in bytes.",
                format: "int32",
                maximum: 2147483647,
                minimum: -2147483648,
                type: "number",
              },
            },
            type: "object",
          },
        ],
      },
    },
  },
  {
    id: "user.message.attachment_GetCount",
    method: "GET",
    path: "/me/messages/{message-id}/attachments/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message.attachment_createUploadSession",
    method: "POST",
    path: "/me/messages/{message-id}/attachments/microsoft.graph.createUploadSession",
    summary: "Invoke action createUploadSession",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          AttachmentItem: {
            additionalProperties: { type: "object" },
            properties: {
              attachmentType: {
                enum: ["file", "item", "reference"],
                type: "string",
              },
              contentId: {
                description:
                  "The CID or Content-Id of the attachment for referencing for the in-line attachments using the <img src='cid:contentId'> tag in HTML messages.",
                nullable: true,
                type: "string",
              },
              contentType: {
                description: "The nature of the data in the attachment.",
                nullable: true,
                type: "string",
              },
              isInline: {
                description:
                  "true if the attachment is an inline attachment; otherwise, false.",
                nullable: true,
                type: "boolean",
              },
              name: {
                description: "The display name of the attachment.",
                nullable: true,
                type: "string",
              },
              size: {
                description: "The length of the attachment in bytes.",
                format: "int64",
                nullable: true,
                type: "number",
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
    id: "user.message_GetAttachment",
    method: "GET",
    path: "/me/messages/{message-id}/attachments/{attachment-id}",
    summary: "Get attachments from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "attachment-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of attachment",
          type: "string",
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.message_DeleteAttachment",
    method: "DELETE",
    path: "/me/messages/{message-id}/attachments/{attachment-id}",
    summary: "Delete navigation property attachments for users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "attachment-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of attachment",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message_ListExtension",
    method: "GET",
    path: "/me/messages/{message-id}/extensions",
    summary: "Get extensions from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "$top",
        in: "query",
        required: false,
        schema: {
          description: "Show only the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$skip",
        in: "query",
        required: false,
        schema: {
          description: "Skip the first n items",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
      {
        name: "$count",
        in: "query",
        required: false,
        schema: { description: "Include count of items", type: "boolean" },
      },
      {
        name: "$orderby",
        in: "query",
        required: false,
        schema: {
          description: "Order items by property values",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.message_CreateExtension",
    method: "POST",
    path: "/me/messages/{message-id}/extensions",
    summary: "Create new navigation property to extensions for users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          { additionalProperties: { type: "object" }, type: "object" },
        ],
      },
    },
  },
  {
    id: "user.message.extension_GetCount",
    method: "GET",
    path: "/me/messages/{message-id}/extensions/$count",
    summary: "Get the number of the resource",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "$search",
        in: "query",
        required: false,
        schema: {
          description: "Search items by search phrases",
          type: "string",
        },
      },
      {
        name: "$filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter items by property values",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message_GetExtension",
    method: "GET",
    path: "/me/messages/{message-id}/extensions/{extension-id}",
    summary: "Get extensions from users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "extension-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of extension",
          type: "string",
        },
      },
      {
        name: "$select",
        in: "query",
        required: false,
        schema: {
          description: "Select properties to be returned",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "$expand",
        in: "query",
        required: false,
        schema: {
          description: "Expand related entities",
          items: { type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "user.message_UpdateExtension",
    method: "PATCH",
    path: "/me/messages/{message-id}/extensions/{extension-id}",
    summary: "Update the navigation property extensions in users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "extension-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of extension",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        allOf: [
          {
            additionalProperties: { type: "object" },
            properties: {
              id: {
                description: "The unique identifier for an entity.",
                type: "string",
              },
            },
            type: "object",
          },
          { additionalProperties: { type: "object" }, type: "object" },
        ],
      },
    },
  },
  {
    id: "user.message_DeleteExtension",
    method: "DELETE",
    path: "/me/messages/{message-id}/extensions/{extension-id}",
    summary: "Delete navigation property extensions for users",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
      {
        name: "extension-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of extension",
          type: "string",
        },
      },
    ],
  },
  {
    id: "user.message_copy",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.copy",
    summary: "Invoke action copy",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: { DestinationId: { type: "string" } },
        type: "object",
      },
    },
  },
  {
    id: "user.message_createForward",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.createForward",
    summary: "Invoke action createForward",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
          ToRecipients: {
            items: {
              additionalProperties: { type: "object" },
              properties: {
                emailAddress: {
                  additionalProperties: { type: "object" },
                  properties: {
                    address: {
                      description: "The email address of the person or entity.",
                      nullable: true,
                      type: "string",
                    },
                    name: {
                      description: "The display name of the person or entity.",
                      nullable: true,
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
    id: "user.message_createReply",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.createReply",
    summary: "Invoke action createReply",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "user.message_createReplyAll",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.createReplyAll",
    summary: "Invoke action createReplyAll",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "user.message_forward",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.forward",
    summary: "Invoke action forward",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
          ToRecipients: {
            items: {
              additionalProperties: { type: "object" },
              properties: {
                emailAddress: {
                  additionalProperties: { type: "object" },
                  properties: {
                    address: {
                      description: "The email address of the person or entity.",
                      nullable: true,
                      type: "string",
                    },
                    name: {
                      description: "The display name of the person or entity.",
                      nullable: true,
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
    id: "user.message_move",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.move",
    summary: "Invoke action move",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: { DestinationId: { type: "string" } },
        type: "object",
      },
    },
  },
  {
    id: "user.message_reply",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.reply",
    summary: "Invoke action reply",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "user.message_replyAll",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.replyAll",
    summary: "Invoke action replyAll",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          Comment: { nullable: true, type: "string" },
          Message: {
            allOf: [
              {
                allOf: [
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      id: {
                        description: "The unique identifier for an entity.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  {
                    additionalProperties: { type: "object" },
                    properties: {
                      categories: {
                        description: "The categories associated with the item",
                        items: { nullable: true, type: "string" },
                        type: "array",
                      },
                      changeKey: {
                        description: "Identifies the version of the item.",
                        nullable: true,
                        type: "string",
                      },
                      createdDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                      lastModifiedDateTime: {
                        description:
                          "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                        format: "date-time",
                        nullable: true,
                        pattern:
                          "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
              },
              {
                additionalProperties: { type: "object" },
                properties: {
                  attachments: {
                    description:
                      "The fileAttachment and itemAttachment attachments for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            contentType: {
                              description: "The MIME type.",
                              nullable: true,
                              type: "string",
                            },
                            isInline: {
                              description:
                                "true if the attachment is an inline attachment; otherwise, false.",
                              type: "boolean",
                            },
                            lastModifiedDateTime: {
                              description:
                                "The Timestamp type represents date and time information using ISO 8601 format and is always in UTC time.",
                              format: "date-time",
                              nullable: true,
                              pattern:
                                "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                              type: "string",
                            },
                            name: {
                              description: "The attachment's file name.",
                              nullable: true,
                              type: "string",
                            },
                            size: {
                              description:
                                "The length of the attachment in bytes.",
                              format: "int32",
                              maximum: 2147483647,
                              minimum: -2147483648,
                              type: "number",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  bccRecipients: {
                    description: "The Bcc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  body: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  bodyPreview: {
                    description:
                      "The first 255 characters of the message body.",
                    nullable: true,
                    type: "string",
                  },
                  ccRecipients: {
                    description: "The Cc: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  conversationId: {
                    description:
                      "The ID of the conversation the email belongs to.",
                    nullable: true,
                    type: "string",
                  },
                  conversationIndex: {
                    description:
                      "Indicates the position of the message within the conversation.",
                    format: "base64url",
                    nullable: true,
                    type: "string",
                  },
                  extensions: {
                    description:
                      "The collection of open extensions defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  flag: {
                    additionalProperties: { type: "object" },
                    properties: {
                      completedDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      dueDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      flagStatus: {
                        enum: ["notFlagged", "complete", "flagged"],
                        type: "string",
                      },
                      startDateTime: {
                        additionalProperties: { type: "object" },
                        properties: {
                          dateTime: {
                            description:
                              "A single point of time in a combined date and time representation ({date}T{time}; for example, 2017-08-29T04:00:00.0000000).",
                            type: "string",
                          },
                          timeZone: {
                            description:
                              "Represents a time zone, for example, 'Pacific Standard Time'.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  from: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  hasAttachments: {
                    description:
                      "Indicates whether the message has attachments.",
                    nullable: true,
                    type: "boolean",
                  },
                  importance: {
                    enum: ["low", "normal", "high"],
                    type: "string",
                  },
                  inferenceClassification: {
                    enum: ["focused", "other"],
                    type: "string",
                  },
                  internetMessageHeaders: {
                    description:
                      "A collection of message headers defined by RFC5322.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        name: {
                          description:
                            "Represents the key in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                        value: {
                          description: "The value in a key-value pair.",
                          nullable: true,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  internetMessageId: {
                    description:
                      "The message ID in the format specified by RFC2822.",
                    nullable: true,
                    type: "string",
                  },
                  isDeliveryReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  isDraft: {
                    description: "Indicates whether the message is a draft.",
                    nullable: true,
                    type: "boolean",
                  },
                  isRead: {
                    description: "Indicates whether the message has been read.",
                    nullable: true,
                    type: "boolean",
                  },
                  isReadReceiptRequested: {
                    description:
                      "Indicates whether a read receipt is requested for the message.",
                    nullable: true,
                    type: "boolean",
                  },
                  multiValueExtendedProperties: {
                    description:
                      "The collection of multi-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A collection of property values.",
                              items: { nullable: true, type: "string" },
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  parentFolderId: {
                    description:
                      "The unique identifier for the message's parent mailFolder.",
                    nullable: true,
                    type: "string",
                  },
                  receivedDateTime: {
                    description: "The date and time the message was received.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  replyTo: {
                    description: "The email addresses to use when replying.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  sender: {
                    additionalProperties: { type: "object" },
                    properties: {
                      emailAddress: {
                        additionalProperties: { type: "object" },
                        properties: {
                          address: {
                            description:
                              "The email address of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                          name: {
                            description:
                              "The display name of the person or entity.",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  sentDateTime: {
                    description: "The date and time the message was sent.",
                    format: "date-time",
                    nullable: true,
                    pattern:
                      "^[0-9]{4,}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?(Z|[+-][0-9][0-9]:[0-9][0-9])$",
                    type: "string",
                  },
                  singleValueExtendedProperties: {
                    description:
                      "The collection of single-value extended properties defined for the message.",
                    items: {
                      allOf: [
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            id: {
                              description:
                                "The unique identifier for an entity.",
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          additionalProperties: { type: "object" },
                          properties: {
                            value: {
                              description: "A property value.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  subject: {
                    description: "The subject of the message.",
                    nullable: true,
                    type: "string",
                  },
                  toRecipients: {
                    description: "The To: recipients for the message.",
                    items: {
                      additionalProperties: { type: "object" },
                      properties: {
                        emailAddress: {
                          additionalProperties: { type: "object" },
                          properties: {
                            address: {
                              description:
                                "The email address of the person or entity.",
                              nullable: true,
                              type: "string",
                            },
                            name: {
                              description:
                                "The display name of the person or entity.",
                              nullable: true,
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
                  uniqueBody: {
                    additionalProperties: { type: "object" },
                    properties: {
                      content: {
                        description: "The content of the item.",
                        nullable: true,
                        type: "string",
                      },
                      contentType: { enum: ["text", "html"], type: "string" },
                    },
                    type: "object",
                  },
                  webLink: {
                    description:
                      "The URL to open the message in Outlook on the web.You can append an ispopout argument to the end of the URL to change how the message is displayed.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "user.message_send",
    method: "POST",
    path: "/me/messages/{message-id}/microsoft.graph.send",
    summary: "Invoke action send",
    parameters: [
      {
        name: "message-id",
        in: "path",
        required: true,
        schema: {
          description: "The unique identifier of message",
          type: "string",
        },
      },
    ],
  },
];
