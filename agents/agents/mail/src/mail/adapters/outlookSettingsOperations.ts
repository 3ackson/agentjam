import type { ApiOperation } from "@agentjam/lib-harness";

export const OUTLOOK_SETTINGS_OPERATIONS: ApiOperation[] = [
  {
    id: "user_GetMailboxSetting",
    method: "GET",
    path: "/me/mailboxSettings",
    summary: "Get mailboxSettings property value",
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
    id: "user_UpdateMailboxSetting",
    method: "PATCH",
    path: "/me/mailboxSettings",
    summary: "Update property mailboxSettings value.",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: { type: "object" },
        properties: {
          archiveFolder: {
            description: "Folder ID of an archive folder for the user.",
            nullable: true,
            type: "string",
          },
          automaticRepliesSetting: {
            additionalProperties: { type: "object" },
            properties: {
              externalAudience: {
                enum: ["none", "contactsOnly", "all"],
                type: "string",
              },
              externalReplyMessage: {
                description:
                  "The automatic reply to send to the specified external audience, if Status is AlwaysEnabled or Scheduled.",
                nullable: true,
                type: "string",
              },
              internalReplyMessage: {
                description:
                  "The automatic reply to send to the audience internal to the signed-in user's organization, if Status is AlwaysEnabled or Scheduled.",
                nullable: true,
                type: "string",
              },
              scheduledEndDateTime: {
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
              scheduledStartDateTime: {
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
              status: {
                enum: ["disabled", "alwaysEnabled", "scheduled"],
                type: "string",
              },
            },
            type: "object",
          },
          dateFormat: {
            description: "The date format for the user's mailbox.",
            nullable: true,
            type: "string",
          },
          delegateMeetingMessageDeliveryOptions: {
            enum: [
              "sendToDelegateAndInformationToPrincipal",
              "sendToDelegateAndPrincipal",
              "sendToDelegateOnly",
            ],
            type: "string",
          },
          language: {
            additionalProperties: { type: "object" },
            properties: {
              displayName: {
                description:
                  "A name representing the user's locale in natural language, for example, 'English (United States)'.",
                nullable: true,
                type: "string",
              },
              locale: {
                description:
                  "A locale representation for the user, which includes the user's preferred language and country/region.",
                nullable: true,
                type: "string",
              },
            },
            type: "object",
          },
          timeFormat: {
            description: "The time format for the user's mailbox.",
            nullable: true,
            type: "string",
          },
          timeZone: {
            description: "The default time zone for the user's mailbox.",
            nullable: true,
            type: "string",
          },
          userPurpose: {
            enum: [
              "user",
              "linked",
              "shared",
              "room",
              "equipment",
              "others",
              "unknownFutureValue",
            ],
            type: "string",
          },
          workingHours: {
            additionalProperties: { type: "object" },
            properties: {
              daysOfWeek: {
                description: "The days of the week on which the user works.",
                items: {
                  enum: [
                    "sunday",
                    "monday",
                    "tuesday",
                    "wednesday",
                    "thursday",
                    "friday",
                    "saturday",
                  ],
                  type: "string",
                },
                type: "array",
              },
              endTime: {
                description: "The time of the day that the user stops working.",
                format: "time",
                nullable: true,
                pattern:
                  "^([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?$",
                type: "string",
              },
              startTime: {
                description:
                  "The time of the day that the user starts working.",
                format: "time",
                nullable: true,
                pattern:
                  "^([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]([.][0-9]{1,12})?$",
                type: "string",
              },
              timeZone: {
                additionalProperties: { type: "object" },
                properties: {
                  name: {
                    description: "The name of a time zone.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
];
