import type { ApiOperation } from "@agentjam/lib-harness";

export const JIRA_OPERATIONS: ApiOperation[] = [
  {
    id: "getAttachmentMeta",
    method: "GET",
    path: "/rest/api/3/attachment/meta",
    summary: "Get Jira attachment settings",
    parameters: [],
  },
  {
    id: "getAttachment",
    method: "GET",
    path: "/rest/api/3/attachment/{id}",
    summary: "Get attachment metadata",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the attachment.", type: "string" },
      },
    ],
  },
  {
    id: "removeAttachment",
    method: "DELETE",
    path: "/rest/api/3/attachment/{id}",
    summary: "Delete attachment",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the attachment.", type: "string" },
      },
    ],
  },
  {
    id: "expandAttachmentForHumans",
    method: "GET",
    path: "/rest/api/3/attachment/{id}/expand/human",
    summary: "Get all metadata for an expanded attachment",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the attachment.", type: "string" },
      },
    ],
  },
  {
    id: "expandAttachmentForMachines",
    method: "GET",
    path: "/rest/api/3/attachment/{id}/expand/raw",
    summary: "Get contents metadata for an expanded attachment",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the attachment.", type: "string" },
      },
    ],
  },
  {
    id: "getBulkChangelogs",
    method: "POST",
    path: "/rest/api/3/changelog/bulkfetch",
    summary: "Bulk fetch changelogs",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Request bean for bulk changelog retrieval",
        properties: {
          fieldIds: {
            description: "List of field IDs to filter changelogs",
            items: {
              description: "List of field IDs to filter changelogs",
              type: "string",
            },
            maxItems: 10,
            minItems: 0,
            type: "array",
            uniqueItems: true,
          },
          issueIdsOrKeys: {
            description: "List of issue IDs/keys to fetch changelogs for",
            items: {
              description: "List of issue IDs/keys to fetch changelogs for",
              type: "string",
            },
            maxItems: 1000,
            minItems: 1,
            type: "array",
          },
          maxResults: {
            default: 1000,
            description: "The maximum number of items to return per page",
            format: "int32",
            maximum: 10000,
            minimum: 1,
            type: "integer",
          },
          nextPageToken: {
            description: "The cursor for pagination",
            type: "string",
          },
        },
        required: ["issueIdsOrKeys"],
        type: "object",
      },
    },
  },
  {
    id: "getCommentsByIds",
    method: "POST",
    path: "/rest/api/3/comment/list",
    summary: "Get comments by IDs",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about comments in the response.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          ids: {
            description: "The list of comment IDs.",
            items: { format: "int64", type: "integer" },
            type: "array",
            uniqueItems: true,
          },
        },
        required: ["ids"],
        type: "object",
      },
    },
  },
  {
    id: "findComponentsForProjects",
    method: "GET",
    path: "/rest/api/3/component",
    summary: "Find components for projects",
    parameters: [
      {
        name: "projectIdsOrKeys",
        in: "query",
        required: false,
        schema: {
          description: "The project IDs and/or project keys (case sensitive).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "[Order](#ordering) the results by a field:",
          enum: [
            "description",
            "-description",
            "+description",
            "name",
            "-name",
            "+name",
          ],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter the results using a literal string.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "createComponent",
    method: "POST",
    path: "/rest/api/3/component",
    summary: "Create component",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a project component.",
        properties: {
          assigneeType: {
            description:
              "The nominal user type used to determine the assignee for issues created with this component.",
            enum: [
              "PROJECT_DEFAULT",
              "COMPONENT_LEAD",
              "PROJECT_LEAD",
              "UNASSIGNED",
            ],
            type: "string",
          },
          description: {
            description: "The description for the component.",
            type: "string",
          },
          leadAccountId: {
            description: "The accountId of the component's lead user.",
            maxLength: 128,
            type: "string",
          },
          leadUserName: {
            description:
              "This property is no longer available and will be removed from the documentation soon.",
            type: "string",
          },
          name: {
            description: "The unique name for the component in the project.",
            type: "string",
          },
          project: {
            description: "The key of the project the component is assigned to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getComponent",
    method: "GET",
    path: "/rest/api/3/component/{id}",
    summary: "Get component",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the component.", type: "string" },
      },
    ],
  },
  {
    id: "updateComponent",
    method: "PUT",
    path: "/rest/api/3/component/{id}",
    summary: "Update component",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the component.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a project component.",
        properties: {
          assigneeType: {
            description:
              "The nominal user type used to determine the assignee for issues created with this component.",
            enum: [
              "PROJECT_DEFAULT",
              "COMPONENT_LEAD",
              "PROJECT_LEAD",
              "UNASSIGNED",
            ],
            type: "string",
          },
          description: {
            description: "The description for the component.",
            type: "string",
          },
          leadAccountId: {
            description: "The accountId of the component's lead user.",
            maxLength: 128,
            type: "string",
          },
          leadUserName: {
            description:
              "This property is no longer available and will be removed from the documentation soon.",
            type: "string",
          },
          name: {
            description: "The unique name for the component in the project.",
            type: "string",
          },
          project: {
            description: "The key of the project the component is assigned to.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteComponent",
    method: "DELETE",
    path: "/rest/api/3/component/{id}",
    summary: "Delete component",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the component.", type: "string" },
      },
      {
        name: "moveIssuesTo",
        in: "query",
        required: false,
        schema: {
          description:
            "The ID of the component to replace the deleted component.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getComponentRelatedIssues",
    method: "GET",
    path: "/rest/api/3/component/{id}/relatedIssueCounts",
    summary: "Get component issues count",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the component.", type: "string" },
      },
    ],
  },
  {
    id: "getEvents",
    method: "GET",
    path: "/rest/api/3/events",
    summary: "Get events",
    parameters: [],
  },
  {
    id: "getFields",
    method: "GET",
    path: "/rest/api/3/field",
    summary: "Get fields",
    parameters: [],
  },
  {
    id: "getFieldsPaginated",
    method: "GET",
    path: "/rest/api/3/field/search",
    summary: "Get fields paginated",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "The type of fields to search.",
          items: { default: "", enum: ["custom", "system"], type: "string" },
          type: "array",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description:
            "The IDs of the custom fields to return or, where `query` is specified, filter.",
          items: { default: "", type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "String used to perform a case-insensitive partial match with field names or descriptions.",
          type: "string",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "[Order](#ordering) the results by:",
          enum: [
            "contextsCount",
            "-contextsCount",
            "+contextsCount",
            "lastUsed",
            "-lastUsed",
            "+lastUsed",
            "name",
            "-name",
            "+name",
            "screensCount",
            "-screensCount",
            "+screensCount",
            "projectsCount",
            "-projectsCount",
            "+projectsCount",
          ],
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
      {
        name: "projectIds",
        in: "query",
        required: false,
        schema: {
          description: "The IDs of the projects to filter the fields by.",
          items: { format: "int64", type: "integer" },
          type: "array",
          uniqueItems: true,
        },
      },
    ],
  },
  {
    id: "getFieldProjectAssociations",
    method: "GET",
    path: "/rest/api/3/field/{fieldId}/association/project",
    summary: "Get field project associations",
    parameters: [
      {
        name: "fieldId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the field, for example `customfield_10000`.",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "createFilter",
    method: "POST",
    path: "/rest/api/3/filter",
    summary: "Create filter",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
      {
        name: "overrideSharePermissions",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "EXPERIMENTAL: Whether share permissions are overridden to enable filters with any share permissions to be created.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a filter.",
        properties: {
          description: {
            description: "A description of the filter.",
            type: "string",
          },
          editPermissions: {
            description: "The groups and projects that can edit the filter.",
            items: {
              additionalProperties: false,
              description: "Details of a share permission for the filter.",
              properties: {
                group: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The group that the filter is shared with.",
                },
                project: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a project.",
                      properties: {
                        email: {
                          description:
                            "An email address associated with the project.",
                          type: "string",
                        },
                        favourite: {
                          description:
                            "Whether the project is selected as a favorite.",
                          type: "boolean",
                        },
                        id: {
                          description: "The ID of the project.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The project that the filter is shared with.",
                },
                role: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about the roles in a project.",
                      properties: {
                        currentUserRole: {
                          description:
                            "Whether the calling user is part of this role.",
                          type: "boolean",
                        },
                        name: {
                          description: "The name of the project role.",
                          type: "string",
                        },
                        translatedName: {
                          description:
                            "The translated name of the project role.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The project role that the filter is shared with.",
                },
                type: {
                  description: "The type of share permission:",
                  enum: [
                    "user",
                    "group",
                    "project",
                    "projectRole",
                    "global",
                    "loggedin",
                    "authenticated",
                    "project-unknown",
                  ],
                  type: "string",
                },
                user: {
                  allOf: [
                    {
                      additionalProperties: false,
                      properties: {
                        accountId: {
                          description:
                            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
                          maxLength: 128,
                          type: "string",
                        },
                        active: {
                          description: "Whether the user is active.",
                          type: "boolean",
                        },
                        avatarUrls: {
                          allOf: [
                            {
                              additionalProperties: false,
                              properties: {
                                "16x16": {
                                  description:
                                    "The URL of the user's 16x16 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "24x24": {
                                  description:
                                    "The URL of the user's 24x24 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "32x32": {
                                  description:
                                    "The URL of the user's 32x32 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "48x48": {
                                  description:
                                    "The URL of the user's 48x48 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description: "The avatars of the user.",
                        },
                        displayName: {
                          description: "The display name of the user.",
                          type: "string",
                        },
                        key: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        name: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        self: {
                          description: "The URL of the user.",
                          format: "uri",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The user account ID that the filter is shared with.",
                },
              },
              required: ["type"],
              type: "object",
            },
            type: "array",
          },
          favourite: {
            description: "Whether the filter is selected as a favorite.",
            type: "boolean",
          },
          jql: { description: "The JQL query for the filter.", type: "string" },
          name: { description: "The name of the filter.", type: "string" },
          sharePermissions: {
            description:
              "The groups and projects that the filter is shared with.",
            items: {
              additionalProperties: false,
              description: "Details of a share permission for the filter.",
              properties: {
                group: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The group that the filter is shared with.",
                },
                project: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a project.",
                      properties: {
                        email: {
                          description:
                            "An email address associated with the project.",
                          type: "string",
                        },
                        favourite: {
                          description:
                            "Whether the project is selected as a favorite.",
                          type: "boolean",
                        },
                        id: {
                          description: "The ID of the project.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The project that the filter is shared with.",
                },
                role: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about the roles in a project.",
                      properties: {
                        currentUserRole: {
                          description:
                            "Whether the calling user is part of this role.",
                          type: "boolean",
                        },
                        name: {
                          description: "The name of the project role.",
                          type: "string",
                        },
                        translatedName: {
                          description:
                            "The translated name of the project role.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The project role that the filter is shared with.",
                },
                type: {
                  description: "The type of share permission:",
                  enum: [
                    "user",
                    "group",
                    "project",
                    "projectRole",
                    "global",
                    "loggedin",
                    "authenticated",
                    "project-unknown",
                  ],
                  type: "string",
                },
                user: {
                  allOf: [
                    {
                      additionalProperties: false,
                      properties: {
                        accountId: {
                          description:
                            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
                          maxLength: 128,
                          type: "string",
                        },
                        active: {
                          description: "Whether the user is active.",
                          type: "boolean",
                        },
                        avatarUrls: {
                          allOf: [
                            {
                              additionalProperties: false,
                              properties: {
                                "16x16": {
                                  description:
                                    "The URL of the user's 16x16 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "24x24": {
                                  description:
                                    "The URL of the user's 24x24 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "32x32": {
                                  description:
                                    "The URL of the user's 32x32 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "48x48": {
                                  description:
                                    "The URL of the user's 48x48 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description: "The avatars of the user.",
                        },
                        displayName: {
                          description: "The display name of the user.",
                          type: "string",
                        },
                        key: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        name: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        self: {
                          description: "The URL of the user.",
                          format: "uri",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The user account ID that the filter is shared with.",
                },
              },
              required: ["type"],
              type: "object",
            },
            type: "array",
          },
        },
        required: ["name"],
        type: "object",
      },
    },
  },
  {
    id: "getFavouriteFilters",
    method: "GET",
    path: "/rest/api/3/filter/favourite",
    summary: "Get favorite filters",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getMyFilters",
    method: "GET",
    path: "/rest/api/3/filter/my",
    summary: "Get my filters",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
      {
        name: "includeFavourites",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Include the user's favorite filters in the response.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getFiltersPaginated",
    method: "GET",
    path: "/rest/api/3/filter/search",
    summary: "Search for filters",
    parameters: [
      {
        name: "filterName",
        in: "query",
        required: false,
        schema: {
          description:
            "String used to perform a case-insensitive partial match with `name`.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "User account ID used to return filters with the matching `owner.accountId`.",
          maxLength: 128,
          minLength: 0,
          type: "string",
        },
      },
      {
        name: "owner",
        in: "query",
        required: false,
        schema: {
          description:
            "This parameter is deprecated because of privacy changes.",
          type: "string",
        },
      },
      {
        name: "groupname",
        in: "query",
        required: false,
        schema: {
          description:
            "As a group's name can change, use of `groupId` is recommended to identify a group.",
          type: "string",
        },
      },
      {
        name: "groupId",
        in: "query",
        required: false,
        schema: {
          description:
            "Group ID used to returns filters that are shared with a group that matches `sharePermissions.group.groupId`.",
          type: "string",
        },
      },
      {
        name: "projectId",
        in: "query",
        required: false,
        schema: {
          description:
            "Project ID used to returns filters that are shared with a project that matches `sharePermissions.project.id`.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The list of filter IDs.",
          items: { format: "int64", type: "integer" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          default: "name",
          description: "[Order](#ordering) the results by a field:",
          enum: [
            "description",
            "-description",
            "+description",
            "favourite_count",
            "-favourite_count",
            "+favourite_count",
            "id",
            "-id",
            "+id",
            "is_favourite",
            "-is_favourite",
            "+is_favourite",
            "name",
            "-name",
            "+name",
            "owner",
            "-owner",
            "+owner",
            "is_shared",
            "-is_shared",
            "+is_shared",
          ],
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
      {
        name: "overrideSharePermissions",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "EXPERIMENTAL: Whether share permissions are overridden to enable filters with any share permissions to be returned.",
          type: "boolean",
        },
      },
      {
        name: "isSubstringMatch",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "When `true` this will perform a case-insensitive substring match for the provided `filterName`.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getFilter",
    method: "GET",
    path: "/rest/api/3/filter/{id}",
    summary: "Get filter",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter to return.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
      {
        name: "overrideSharePermissions",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "EXPERIMENTAL: Whether share permissions are overridden to enable filters with any share permissions to be returned.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "updateFilter",
    method: "PUT",
    path: "/rest/api/3/filter/{id}",
    summary: "Update filter",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter to update.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
      {
        name: "overrideSharePermissions",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "EXPERIMENTAL: Whether share permissions are overridden to enable the addition of any share permissions to filters.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a filter.",
        properties: {
          description: {
            description: "A description of the filter.",
            type: "string",
          },
          editPermissions: {
            description: "The groups and projects that can edit the filter.",
            items: {
              additionalProperties: false,
              description: "Details of a share permission for the filter.",
              properties: {
                group: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The group that the filter is shared with.",
                },
                project: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a project.",
                      properties: {
                        email: {
                          description:
                            "An email address associated with the project.",
                          type: "string",
                        },
                        favourite: {
                          description:
                            "Whether the project is selected as a favorite.",
                          type: "boolean",
                        },
                        id: {
                          description: "The ID of the project.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The project that the filter is shared with.",
                },
                role: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about the roles in a project.",
                      properties: {
                        currentUserRole: {
                          description:
                            "Whether the calling user is part of this role.",
                          type: "boolean",
                        },
                        name: {
                          description: "The name of the project role.",
                          type: "string",
                        },
                        translatedName: {
                          description:
                            "The translated name of the project role.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The project role that the filter is shared with.",
                },
                type: {
                  description: "The type of share permission:",
                  enum: [
                    "user",
                    "group",
                    "project",
                    "projectRole",
                    "global",
                    "loggedin",
                    "authenticated",
                    "project-unknown",
                  ],
                  type: "string",
                },
                user: {
                  allOf: [
                    {
                      additionalProperties: false,
                      properties: {
                        accountId: {
                          description:
                            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
                          maxLength: 128,
                          type: "string",
                        },
                        active: {
                          description: "Whether the user is active.",
                          type: "boolean",
                        },
                        avatarUrls: {
                          allOf: [
                            {
                              additionalProperties: false,
                              properties: {
                                "16x16": {
                                  description:
                                    "The URL of the user's 16x16 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "24x24": {
                                  description:
                                    "The URL of the user's 24x24 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "32x32": {
                                  description:
                                    "The URL of the user's 32x32 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "48x48": {
                                  description:
                                    "The URL of the user's 48x48 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description: "The avatars of the user.",
                        },
                        displayName: {
                          description: "The display name of the user.",
                          type: "string",
                        },
                        key: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        name: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        self: {
                          description: "The URL of the user.",
                          format: "uri",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The user account ID that the filter is shared with.",
                },
              },
              required: ["type"],
              type: "object",
            },
            type: "array",
          },
          favourite: {
            description: "Whether the filter is selected as a favorite.",
            type: "boolean",
          },
          jql: { description: "The JQL query for the filter.", type: "string" },
          name: { description: "The name of the filter.", type: "string" },
          sharePermissions: {
            description:
              "The groups and projects that the filter is shared with.",
            items: {
              additionalProperties: false,
              description: "Details of a share permission for the filter.",
              properties: {
                group: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The group that the filter is shared with.",
                },
                project: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about a project.",
                      properties: {
                        email: {
                          description:
                            "An email address associated with the project.",
                          type: "string",
                        },
                        favourite: {
                          description:
                            "Whether the project is selected as a favorite.",
                          type: "boolean",
                        },
                        id: {
                          description: "The ID of the project.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "The project that the filter is shared with.",
                },
                role: {
                  allOf: [
                    {
                      additionalProperties: false,
                      description: "Details about the roles in a project.",
                      properties: {
                        currentUserRole: {
                          description:
                            "Whether the calling user is part of this role.",
                          type: "boolean",
                        },
                        name: {
                          description: "The name of the project role.",
                          type: "string",
                        },
                        translatedName: {
                          description:
                            "The translated name of the project role.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The project role that the filter is shared with.",
                },
                type: {
                  description: "The type of share permission:",
                  enum: [
                    "user",
                    "group",
                    "project",
                    "projectRole",
                    "global",
                    "loggedin",
                    "authenticated",
                    "project-unknown",
                  ],
                  type: "string",
                },
                user: {
                  allOf: [
                    {
                      additionalProperties: false,
                      properties: {
                        accountId: {
                          description:
                            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
                          maxLength: 128,
                          type: "string",
                        },
                        active: {
                          description: "Whether the user is active.",
                          type: "boolean",
                        },
                        avatarUrls: {
                          allOf: [
                            {
                              additionalProperties: false,
                              properties: {
                                "16x16": {
                                  description:
                                    "The URL of the user's 16x16 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "24x24": {
                                  description:
                                    "The URL of the user's 24x24 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "32x32": {
                                  description:
                                    "The URL of the user's 32x32 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                                "48x48": {
                                  description:
                                    "The URL of the user's 48x48 pixel avatar.",
                                  format: "uri",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description: "The avatars of the user.",
                        },
                        displayName: {
                          description: "The display name of the user.",
                          type: "string",
                        },
                        key: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        name: {
                          description:
                            "This property is deprecated in favor of `accountId` because of privacy changes.",
                          type: "string",
                        },
                        self: {
                          description: "The URL of the user.",
                          format: "uri",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description:
                    "The user account ID that the filter is shared with.",
                },
              },
              required: ["type"],
              type: "object",
            },
            type: "array",
          },
        },
        required: ["name"],
        type: "object",
      },
    },
  },
  {
    id: "deleteFilter",
    method: "DELETE",
    path: "/rest/api/3/filter/{id}",
    summary: "Delete filter",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter to delete.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getColumns",
    method: "GET",
    path: "/rest/api/3/filter/{id}/columns",
    summary: "Get columns",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "setFavouriteForFilter",
    method: "PUT",
    path: "/rest/api/3/filter/{id}/favourite",
    summary: "Add filter as favorite",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "deleteFavouriteForFilter",
    method: "DELETE",
    path: "/rest/api/3/filter/{id}/favourite",
    summary: "Remove filter as favorite",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the filter.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about filter in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "createIssue",
    method: "POST",
    path: "/rest/api/3/issue",
    summary: "Create issue",
    parameters: [
      {
        name: "updateHistory",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the project in which the issue is created is added to the user's **Recently viewed** project list, as shown under **Projects** in Jira.",
          type: "boolean",
        },
      },
      {
        name: "preferFieldAssociatedErrors",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "EXPERIMENTAL.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of an issue update request.",
        properties: {
          fields: {
            additionalProperties: {},
            description:
              "List of issue screen fields to update, specifying the sub-field to update and its value for each field.",
            type: "object",
          },
          historyMetadata: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of issue history metadata.",
                properties: {
                  activityDescription: {
                    description:
                      "The activity described in the history record.",
                    type: "string",
                  },
                  activityDescriptionKey: {
                    description:
                      "The key of the activity described in the history record.",
                    type: "string",
                  },
                  actor: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the user whose action created the history record.",
                  },
                  cause: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the cause that triggered the creation the history record.",
                  },
                  description: {
                    description: "The description of the history record.",
                    type: "string",
                  },
                  descriptionKey: {
                    description: "The description key of the history record.",
                    type: "string",
                  },
                  emailDescription: {
                    description:
                      "The description of the email address associated the history record.",
                    type: "string",
                  },
                  emailDescriptionKey: {
                    description:
                      "The description key of the email address associated the history record.",
                    type: "string",
                  },
                  extraData: {
                    additionalProperties: { type: "string" },
                    description:
                      "Additional arbitrary information about the history record.",
                    type: "object",
                  },
                  generator: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the system that generated the history record.",
                  },
                  type: {
                    description: "The type of the history record.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "Additional issue history details.",
          },
          properties: {
            description: "Details of issue properties to be add or update.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          transition: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of an issue transition.",
                properties: {
                  id: {
                    description: "The ID of the issue transition.",
                    type: "string",
                  },
                  looped: { type: "boolean" },
                },
                type: "object",
              },
            ],
            description: "Details of a transition.",
          },
          update: {
            additionalProperties: {
              items: {
                additionalProperties: false,
                description: "Details of an operation to perform on a field.",
                properties: {
                  add: { description: "The value to add to the field." },
                  copy: {
                    description: "The field value to copy from another issue.",
                  },
                  edit: { description: "The value to edit in the field." },
                  remove: {
                    description: "The value to removed from the field.",
                  },
                  set: { description: "The value to set in the field." },
                },
                type: "object",
              },
              type: "array",
            },
            description:
              "A Map containing the field field name and a list of operations to perform on the issue screen field.",
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "createIssues",
    method: "POST",
    path: "/rest/api/3/issue/bulk",
    summary: "Bulk create issue",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        properties: {
          issueUpdates: {
            items: {
              additionalProperties: true,
              description: "Details of an issue update request.",
              properties: {
                fields: {
                  additionalProperties: {},
                  description:
                    "List of issue screen fields to update, specifying the sub-field to update and its value for each field.",
                  type: "object",
                },
                historyMetadata: {
                  allOf: [
                    {
                      additionalProperties: true,
                      description: "Details of issue history metadata.",
                      properties: {
                        activityDescription: {
                          description:
                            "The activity described in the history record.",
                          type: "string",
                        },
                        activityDescriptionKey: {
                          description:
                            "The key of the activity described in the history record.",
                          type: "string",
                        },
                        actor: {
                          allOf: [
                            {
                              additionalProperties: true,
                              description:
                                "Details of user or system associated with a issue history metadata item.",
                              properties: {
                                avatarUrl: {
                                  description:
                                    "The URL to an avatar for the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayName: {
                                  description:
                                    "The display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayNameKey: {
                                  description:
                                    "The key of the display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                id: {
                                  description:
                                    "The ID of the user or system associated with a history record.",
                                  type: "string",
                                },
                                type: {
                                  description:
                                    "The type of the user or system associated with a history record.",
                                  type: "string",
                                },
                                url: {
                                  description:
                                    "The URL of the user or system associated with a history record.",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description:
                            "Details of the user whose action created the history record.",
                        },
                        cause: {
                          allOf: [
                            {
                              additionalProperties: true,
                              description:
                                "Details of user or system associated with a issue history metadata item.",
                              properties: {
                                avatarUrl: {
                                  description:
                                    "The URL to an avatar for the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayName: {
                                  description:
                                    "The display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayNameKey: {
                                  description:
                                    "The key of the display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                id: {
                                  description:
                                    "The ID of the user or system associated with a history record.",
                                  type: "string",
                                },
                                type: {
                                  description:
                                    "The type of the user or system associated with a history record.",
                                  type: "string",
                                },
                                url: {
                                  description:
                                    "The URL of the user or system associated with a history record.",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description:
                            "Details of the cause that triggered the creation the history record.",
                        },
                        description: {
                          description: "The description of the history record.",
                          type: "string",
                        },
                        descriptionKey: {
                          description:
                            "The description key of the history record.",
                          type: "string",
                        },
                        emailDescription: {
                          description:
                            "The description of the email address associated the history record.",
                          type: "string",
                        },
                        emailDescriptionKey: {
                          description:
                            "The description key of the email address associated the history record.",
                          type: "string",
                        },
                        extraData: {
                          additionalProperties: { type: "string" },
                          description:
                            "Additional arbitrary information about the history record.",
                          type: "object",
                        },
                        generator: {
                          allOf: [
                            {
                              additionalProperties: true,
                              description:
                                "Details of user or system associated with a issue history metadata item.",
                              properties: {
                                avatarUrl: {
                                  description:
                                    "The URL to an avatar for the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayName: {
                                  description:
                                    "The display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                displayNameKey: {
                                  description:
                                    "The key of the display name of the user or system associated with a history record.",
                                  type: "string",
                                },
                                id: {
                                  description:
                                    "The ID of the user or system associated with a history record.",
                                  type: "string",
                                },
                                type: {
                                  description:
                                    "The type of the user or system associated with a history record.",
                                  type: "string",
                                },
                                url: {
                                  description:
                                    "The URL of the user or system associated with a history record.",
                                  type: "string",
                                },
                              },
                              type: "object",
                            },
                          ],
                          description:
                            "Details of the system that generated the history record.",
                        },
                        type: {
                          description: "The type of the history record.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "Additional issue history details.",
                },
                properties: {
                  description:
                    "Details of issue properties to be add or update.",
                  items: {
                    additionalProperties: false,
                    description:
                      "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
                    properties: {
                      key: {
                        description: "The key of the property.",
                        type: "string",
                      },
                      value: { description: "The value of the property." },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                transition: {
                  allOf: [
                    {
                      additionalProperties: true,
                      description: "Details of an issue transition.",
                      properties: {
                        id: {
                          description: "The ID of the issue transition.",
                          type: "string",
                        },
                        looped: { type: "boolean" },
                      },
                      type: "object",
                    },
                  ],
                  description: "Details of a transition.",
                },
                update: {
                  additionalProperties: {
                    items: {
                      additionalProperties: false,
                      description:
                        "Details of an operation to perform on a field.",
                      properties: {
                        add: { description: "The value to add to the field." },
                        copy: {
                          description:
                            "The field value to copy from another issue.",
                        },
                        edit: {
                          description: "The value to edit in the field.",
                        },
                        remove: {
                          description: "The value to removed from the field.",
                        },
                        set: { description: "The value to set in the field." },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  description:
                    "A Map containing the field field name and a list of operations to perform on the issue screen field.",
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
    id: "bulkFetchIssues",
    method: "POST",
    path: "/rest/api/3/issue/bulkfetch",
    summary: "Bulk fetch issues",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          expand: {
            description:
              "Use [expand](#expansion) to include additional information about issues in the response.",
            items: { type: "string" },
            type: "array",
          },
          fields: {
            description:
              "A list of fields to return for each issue, use it to retrieve a subset of fields.",
            items: { type: "string" },
            type: "array",
          },
          fieldsByKeys: {
            description: "Reference fields by their key (rather than ID).",
            type: "boolean",
          },
          issueIdsOrKeys: {
            description: "An array of issue IDs or issue keys to fetch.",
            items: { type: "string" },
            type: "array",
          },
          properties: {
            description:
              "A list of issue property keys of issue properties to be included in the results.",
            items: { type: "string" },
            type: "array",
          },
        },
        required: ["issueIdsOrKeys"],
        type: "object",
      },
    },
  },
  {
    id: "getCreateIssueMeta",
    method: "GET",
    path: "/rest/api/3/issue/createmeta",
    summary: "Get create issue metadata",
    parameters: [
      {
        name: "projectIds",
        in: "query",
        required: false,
        schema: {
          description: "List of project IDs.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "projectKeys",
        in: "query",
        required: false,
        schema: {
          description: "List of project keys.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "issuetypeIds",
        in: "query",
        required: false,
        schema: {
          description: "List of issue type IDs.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "issuetypeNames",
        in: "query",
        required: false,
        schema: {
          description: "List of issue type names.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about issue metadata in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getCreateIssueMetaIssueTypes",
    method: "GET",
    path: "/rest/api/3/issue/createmeta/{projectIdOrKey}/issuetypes",
    summary: "Get create metadata issue types for a project",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The ID or key of the project.",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          maximum: 200,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getCreateIssueMetaIssueTypeId",
    method: "GET",
    path: "/rest/api/3/issue/createmeta/{projectIdOrKey}/issuetypes/{issueTypeId}",
    summary: "Get create field metadata for a project and issue type id",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The ID or key of the project.",
          type: "string",
        },
      },
      {
        name: "issueTypeId",
        in: "path",
        required: true,
        schema: { description: "The issuetype ID.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          maximum: 200,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getIssuePickerResource",
    method: "GET",
    path: "/rest/api/3/issue/picker",
    summary: "Get issue picker suggestions",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A string to match against text fields in the issue such as title, description, or comments.",
          type: "string",
        },
      },
      {
        name: "currentJQL",
        in: "query",
        required: false,
        schema: {
          description:
            "A JQL query defining a list of issues to search for the query term.",
          type: "string",
        },
      },
      {
        name: "currentIssueKey",
        in: "query",
        required: false,
        schema: {
          description: "The key of an issue to exclude from search results.",
          type: "string",
        },
      },
      {
        name: "currentProjectId",
        in: "query",
        required: false,
        schema: {
          description:
            "The ID of a project that suggested issues must belong to.",
          type: "string",
        },
      },
      {
        name: "showSubTasks",
        in: "query",
        required: false,
        schema: {
          description:
            "Indicate whether to include subtasks in the suggestions list.",
          type: "boolean",
        },
      },
      {
        name: "showSubTaskParent",
        in: "query",
        required: false,
        schema: {
          description:
            "When `currentIssueKey` is a subtask, whether to include the parent issue in the suggestions if it matches the query.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getIsWatchingIssueBulk",
    method: "POST",
    path: "/rest/api/3/issue/watching",
    summary: "Get is watching issue bulk",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "A list of issue IDs.",
        properties: {
          issueIds: {
            description: "The list of issue IDs.",
            items: { type: "string" },
            type: "array",
          },
        },
        required: ["issueIds"],
        type: "object",
      },
    },
  },
  {
    id: "getIssue",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}",
    summary: "Get issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "fields",
        in: "query",
        required: false,
        schema: {
          description: "A list of fields to return for the issue.",
          items: { default: "*all", type: "string" },
          type: "array",
        },
      },
      {
        name: "fieldsByKeys",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether fields in `fields` are referenced by keys rather than IDs.",
          type: "boolean",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about the issues in the response.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description: "A list of issue properties to return for the issue.",
          items: { default: "null", type: "string" },
          type: "array",
        },
      },
      {
        name: "updateHistory",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the project in which the issue is created is added to the user's **Recently viewed** project list, as shown under **Projects** in Jira.",
          type: "boolean",
        },
      },
      {
        name: "failFast",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether to fail the request quickly in case of an error while loading fields for an issue.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "editIssue",
    method: "PUT",
    path: "/rest/api/3/issue/{issueIdOrKey}",
    summary: "Edit issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "notifyUsers",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Whether a notification email about the issue update is sent to all watchers.",
          type: "boolean",
        },
      },
      {
        name: "overrideScreenSecurity",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether screen security is overridden to enable hidden fields to be edited.",
          type: "boolean",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether screen security is overridden to enable uneditable fields to be edited.",
          type: "boolean",
        },
      },
      {
        name: "returnIssue",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the response should contain the issue with fields edited in this request.",
          type: "boolean",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "The Get issue API expand parameter to use in the response if the `returnIssue` parameter is `true`.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of an issue update request.",
        properties: {
          fields: {
            additionalProperties: {},
            description:
              "List of issue screen fields to update, specifying the sub-field to update and its value for each field.",
            type: "object",
          },
          historyMetadata: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of issue history metadata.",
                properties: {
                  activityDescription: {
                    description:
                      "The activity described in the history record.",
                    type: "string",
                  },
                  activityDescriptionKey: {
                    description:
                      "The key of the activity described in the history record.",
                    type: "string",
                  },
                  actor: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the user whose action created the history record.",
                  },
                  cause: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the cause that triggered the creation the history record.",
                  },
                  description: {
                    description: "The description of the history record.",
                    type: "string",
                  },
                  descriptionKey: {
                    description: "The description key of the history record.",
                    type: "string",
                  },
                  emailDescription: {
                    description:
                      "The description of the email address associated the history record.",
                    type: "string",
                  },
                  emailDescriptionKey: {
                    description:
                      "The description key of the email address associated the history record.",
                    type: "string",
                  },
                  extraData: {
                    additionalProperties: { type: "string" },
                    description:
                      "Additional arbitrary information about the history record.",
                    type: "object",
                  },
                  generator: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the system that generated the history record.",
                  },
                  type: {
                    description: "The type of the history record.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "Additional issue history details.",
          },
          properties: {
            description: "Details of issue properties to be add or update.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          transition: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of an issue transition.",
                properties: {
                  id: {
                    description: "The ID of the issue transition.",
                    type: "string",
                  },
                  looped: { type: "boolean" },
                },
                type: "object",
              },
            ],
            description: "Details of a transition.",
          },
          update: {
            additionalProperties: {
              items: {
                additionalProperties: false,
                description: "Details of an operation to perform on a field.",
                properties: {
                  add: { description: "The value to add to the field." },
                  copy: {
                    description: "The field value to copy from another issue.",
                  },
                  edit: { description: "The value to edit in the field." },
                  remove: {
                    description: "The value to removed from the field.",
                  },
                  set: { description: "The value to set in the field." },
                },
                type: "object",
              },
              type: "array",
            },
            description:
              "A Map containing the field field name and a list of operations to perform on the issue screen field.",
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteIssue",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}",
    summary: "Delete issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "deleteSubtasks",
        in: "query",
        required: false,
        schema: {
          default: "false",
          description:
            "Whether the issue's subtasks are deleted when the issue is deleted.",
          enum: ["true", "false"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "assignIssue",
    method: "PUT",
    path: "/rest/api/3/issue/{issueIdOrKey}/assignee",
    summary: "Assign issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The ID or key of the issue to be assigned.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description:
          "A user with details as permitted by the user's Atlassian Account privacy settings.",
        properties: {
          accountId: {
            description:
              "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
            maxLength: 128,
            type: "string",
          },
          key: {
            description:
              "This property is no longer available and will be removed from the documentation soon.",
            type: "string",
          },
          name: {
            description:
              "This property is no longer available and will be removed from the documentation soon.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getChangeLogs",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/changelog",
    summary: "Get changelogs",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getChangeLogsByIds",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/changelog/list",
    summary: "Get changelogs by IDs",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "A list of changelog IDs.",
        properties: {
          changelogIds: {
            description: "The list of changelog IDs.",
            items: { format: "int64", type: "integer" },
            type: "array",
            uniqueItems: true,
          },
        },
        required: ["changelogIds"],
        type: "object",
      },
    },
  },
  {
    id: "getComments",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/comment",
    summary: "Get comments",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "[Order](#ordering) the results by a field.",
          enum: ["created", "-created", "+created"],
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about comments in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "addComment",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/comment",
    summary: "Add comment",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about comments in the response.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "A comment.",
        properties: {
          body: {
            description:
              "The comment text in [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/).",
          },
          properties: {
            description: "A list of comment properties.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          visibility: {
            allOf: [
              {
                additionalProperties: true,
                description: "The group or role to which this item is visible.",
                properties: {
                  identifier: {
                    description:
                      "The ID of the group or the name of the role that visibility of this item is restricted to.",
                    nullable: true,
                    type: "string",
                  },
                  type: {
                    description:
                      "Whether visibility of this item is restricted to a group or role.",
                    enum: ["group", "role"],
                    type: "string",
                  },
                  value: {
                    description:
                      "The name of the group or role that visibility of this item is restricted to.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "The group or role to which this comment is visible.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getComment",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/comment/{id}",
    summary: "Get comment",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the comment.", type: "string" },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about comments in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateComment",
    method: "PUT",
    path: "/rest/api/3/issue/{issueIdOrKey}/comment/{id}",
    summary: "Update comment",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the comment.", type: "string" },
      },
      {
        name: "notifyUsers",
        in: "query",
        required: false,
        schema: {
          default: true,
          description: "Whether users are notified when a comment is updated.",
          type: "boolean",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether screen security is overridden to enable uneditable fields to be edited.",
          type: "boolean",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about comments in the response.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "A comment.",
        properties: {
          body: {
            description:
              "The comment text in [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/).",
          },
          properties: {
            description: "A list of comment properties.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          visibility: {
            allOf: [
              {
                additionalProperties: true,
                description: "The group or role to which this item is visible.",
                properties: {
                  identifier: {
                    description:
                      "The ID of the group or the name of the role that visibility of this item is restricted to.",
                    nullable: true,
                    type: "string",
                  },
                  type: {
                    description:
                      "Whether visibility of this item is restricted to a group or role.",
                    enum: ["group", "role"],
                    type: "string",
                  },
                  value: {
                    description:
                      "The name of the group or role that visibility of this item is restricted to.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "The group or role to which this comment is visible.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteComment",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}/comment/{id}",
    summary: "Delete comment",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the comment.", type: "string" },
      },
    ],
  },
  {
    id: "getEditIssueMeta",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/editmeta",
    summary: "Get edit issue metadata",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "overrideScreenSecurity",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether hidden fields are returned.",
          type: "boolean",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether non-editable fields are returned.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "notify",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/notify",
    summary: "Send notification for issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: {
          description:
            "ID or key of the issue that the notification is sent for.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details about a notification.",
        properties: {
          htmlBody: {
            description:
              "The HTML body of the email notification for the issue.",
            type: "string",
          },
          restrict: {
            allOf: [
              {
                additionalProperties: false,
                description:
                  "Details of the group membership or permissions needed to receive the notification.",
                properties: {
                  groupIds: {
                    description:
                      "List of groupId memberships required to receive the notification.",
                    items: { type: "string" },
                    type: "array",
                  },
                  groups: {
                    description:
                      "List of group memberships required to receive the notification.",
                    items: {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  permissions: {
                    description:
                      "List of permissions required to receive the notification.",
                    items: {
                      additionalProperties: true,
                      description: "Details of the permission.",
                      properties: {
                        id: {
                          description: "The ID of the permission.",
                          type: "string",
                        },
                        key: {
                          description: "The key of the permission.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Restricts the notifications to users with the specified permissions.",
          },
          subject: {
            description: "The subject of the email notification for the issue.",
            type: "string",
          },
          textBody: {
            description:
              "The plain text body of the email notification for the issue.",
            type: "string",
          },
          to: {
            allOf: [
              {
                additionalProperties: true,
                description:
                  "Details of the users and groups to receive the notification.",
                properties: {
                  assignee: {
                    description:
                      "Whether the notification should be sent to the issue's assignees.",
                    type: "boolean",
                  },
                  groupIds: {
                    description:
                      "List of groupIds to receive the notification.",
                    items: { type: "string" },
                    type: "array",
                  },
                  groups: {
                    description: "List of groups to receive the notification.",
                    items: {
                      additionalProperties: false,
                      description: "Details about a group.",
                      properties: {
                        groupId: {
                          description:
                            "The ID of the group, which uniquely identifies the group across all Atlassian products.",
                          nullable: true,
                          type: "string",
                        },
                        name: {
                          description: "The name of group.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  reporter: {
                    description:
                      "Whether the notification should be sent to the issue's reporter.",
                    type: "boolean",
                  },
                  users: {
                    description: "List of users to receive the notification.",
                    items: {
                      additionalProperties: false,
                      description:
                        "User details permitted by the user's Atlassian Account privacy settings.",
                      properties: {
                        accountId: {
                          description:
                            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
                          maxLength: 128,
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  voters: {
                    description:
                      "Whether the notification should be sent to the issue's voters.",
                    type: "boolean",
                  },
                  watchers: {
                    description:
                      "Whether the notification should be sent to the issue's watchers.",
                    type: "boolean",
                  },
                },
                type: "object",
              },
            ],
            description:
              "The recipients of the email notification for the issue.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getRemoteIssueLinks",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink",
    summary: "Get remote issue links",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "globalId",
        in: "query",
        required: false,
        schema: {
          description: "The global ID of the remote issue link.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrUpdateRemoteIssueLink",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink",
    summary: "Create or update remote issue link",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of a remote issue link.",
        properties: {
          application: {
            allOf: [
              {
                additionalProperties: true,
                description: "The application the linked item is in.",
                properties: {
                  name: {
                    description: "The name of the application.",
                    type: "string",
                  },
                  type: {
                    description:
                      "The name-spaced type of the application, used by registered rendering apps.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Details of the remote application the linked item is in.",
          },
          globalId: {
            description:
              "An identifier for the remote item in the remote system.",
            type: "string",
          },
          object: {
            allOf: [
              {
                additionalProperties: true,
                description: "The linked item.",
                properties: {
                  icon: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description: "An icon.",
                        properties: {
                          link: {
                            description:
                              "The URL of the tooltip, used only for a status icon.",
                            type: "string",
                          },
                          title: {
                            description: "The title of the icon.",
                            type: "string",
                          },
                          url16x16: {
                            description:
                              "The URL of an icon that displays at 16x16 pixel in Jira.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Details of the icon for the item.",
                  },
                  status: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description: "The status of the item.",
                        properties: {
                          icon: {
                            allOf: [
                              {
                                additionalProperties: true,
                                description: "An icon.",
                                properties: {
                                  link: {
                                    description:
                                      "The URL of the tooltip, used only for a status icon.",
                                    type: "string",
                                  },
                                  title: {
                                    description: "The title of the icon.",
                                    type: "string",
                                  },
                                  url16x16: {
                                    description:
                                      "The URL of an icon that displays at 16x16 pixel in Jira.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                            ],
                            description:
                              "Details of the icon representing the status.",
                          },
                          resolved: {
                            description: "Whether the item is resolved.",
                            type: "boolean",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "The status of the item.",
                  },
                  summary: {
                    description: "The summary details of the item.",
                    type: "string",
                  },
                  title: {
                    description: "The title of the item.",
                    type: "string",
                  },
                  url: { description: "The URL of the item.", type: "string" },
                },
                required: ["title", "url"],
                type: "object",
              },
            ],
            description: "Details of the item linked to.",
          },
          relationship: {
            description:
              "Description of the relationship between the issue and the linked item.",
            type: "string",
          },
        },
        required: ["object"],
        type: "object",
      },
    },
  },
  {
    id: "deleteRemoteIssueLinkByGlobalId",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink",
    summary: "Delete remote issue link by global ID",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "globalId",
        in: "query",
        required: true,
        schema: {
          description: "The global ID of a remote issue link.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getRemoteIssueLinkById",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink/{linkId}",
    summary: "Get remote issue link by ID",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "linkId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the remote issue link.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateRemoteIssueLink",
    method: "PUT",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink/{linkId}",
    summary: "Update remote issue link by ID",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "linkId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the remote issue link.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of a remote issue link.",
        properties: {
          application: {
            allOf: [
              {
                additionalProperties: true,
                description: "The application the linked item is in.",
                properties: {
                  name: {
                    description: "The name of the application.",
                    type: "string",
                  },
                  type: {
                    description:
                      "The name-spaced type of the application, used by registered rendering apps.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Details of the remote application the linked item is in.",
          },
          globalId: {
            description:
              "An identifier for the remote item in the remote system.",
            type: "string",
          },
          object: {
            allOf: [
              {
                additionalProperties: true,
                description: "The linked item.",
                properties: {
                  icon: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description: "An icon.",
                        properties: {
                          link: {
                            description:
                              "The URL of the tooltip, used only for a status icon.",
                            type: "string",
                          },
                          title: {
                            description: "The title of the icon.",
                            type: "string",
                          },
                          url16x16: {
                            description:
                              "The URL of an icon that displays at 16x16 pixel in Jira.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Details of the icon for the item.",
                  },
                  status: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description: "The status of the item.",
                        properties: {
                          icon: {
                            allOf: [
                              {
                                additionalProperties: true,
                                description: "An icon.",
                                properties: {
                                  link: {
                                    description:
                                      "The URL of the tooltip, used only for a status icon.",
                                    type: "string",
                                  },
                                  title: {
                                    description: "The title of the icon.",
                                    type: "string",
                                  },
                                  url16x16: {
                                    description:
                                      "The URL of an icon that displays at 16x16 pixel in Jira.",
                                    type: "string",
                                  },
                                },
                                type: "object",
                              },
                            ],
                            description:
                              "Details of the icon representing the status.",
                          },
                          resolved: {
                            description: "Whether the item is resolved.",
                            type: "boolean",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "The status of the item.",
                  },
                  summary: {
                    description: "The summary details of the item.",
                    type: "string",
                  },
                  title: {
                    description: "The title of the item.",
                    type: "string",
                  },
                  url: { description: "The URL of the item.", type: "string" },
                },
                required: ["title", "url"],
                type: "object",
              },
            ],
            description: "Details of the item linked to.",
          },
          relationship: {
            description:
              "Description of the relationship between the issue and the linked item.",
            type: "string",
          },
        },
        required: ["object"],
        type: "object",
      },
    },
  },
  {
    id: "deleteRemoteIssueLinkById",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}/remotelink/{linkId}",
    summary: "Delete remote issue link by ID",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "linkId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of a remote issue link.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getTransitions",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/transitions",
    summary: "Get transitions",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about transitions in the response.",
          type: "string",
        },
      },
      {
        name: "transitionId",
        in: "query",
        required: false,
        schema: { description: "The ID of the transition.", type: "string" },
      },
      {
        name: "skipRemoteOnlyCondition",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether transitions with the condition *Hide From User Condition* are included in the response.",
          type: "boolean",
        },
      },
      {
        name: "includeUnavailableTransitions",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether details of transitions that fail a condition are included in the response",
          type: "boolean",
        },
      },
      {
        name: "sortByOpsBarAndStatus",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the transitions are sorted by ops-bar sequence value first then category order (Todo, In Progress, Done) or only by ops-bar sequence value.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "doTransition",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/transitions",
    summary: "Transition issue",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "preferFieldAssociatedErrors",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "EXPERIMENTAL.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of an issue update request.",
        properties: {
          fields: {
            additionalProperties: {},
            description:
              "List of issue screen fields to update, specifying the sub-field to update and its value for each field.",
            type: "object",
          },
          historyMetadata: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of issue history metadata.",
                properties: {
                  activityDescription: {
                    description:
                      "The activity described in the history record.",
                    type: "string",
                  },
                  activityDescriptionKey: {
                    description:
                      "The key of the activity described in the history record.",
                    type: "string",
                  },
                  actor: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the user whose action created the history record.",
                  },
                  cause: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the cause that triggered the creation the history record.",
                  },
                  description: {
                    description: "The description of the history record.",
                    type: "string",
                  },
                  descriptionKey: {
                    description: "The description key of the history record.",
                    type: "string",
                  },
                  emailDescription: {
                    description:
                      "The description of the email address associated the history record.",
                    type: "string",
                  },
                  emailDescriptionKey: {
                    description:
                      "The description key of the email address associated the history record.",
                    type: "string",
                  },
                  extraData: {
                    additionalProperties: { type: "string" },
                    description:
                      "Additional arbitrary information about the history record.",
                    type: "object",
                  },
                  generator: {
                    allOf: [
                      {
                        additionalProperties: true,
                        description:
                          "Details of user or system associated with a issue history metadata item.",
                        properties: {
                          avatarUrl: {
                            description:
                              "The URL to an avatar for the user or system associated with a history record.",
                            type: "string",
                          },
                          displayName: {
                            description:
                              "The display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          displayNameKey: {
                            description:
                              "The key of the display name of the user or system associated with a history record.",
                            type: "string",
                          },
                          id: {
                            description:
                              "The ID of the user or system associated with a history record.",
                            type: "string",
                          },
                          type: {
                            description:
                              "The type of the user or system associated with a history record.",
                            type: "string",
                          },
                          url: {
                            description:
                              "The URL of the user or system associated with a history record.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Details of the system that generated the history record.",
                  },
                  type: {
                    description: "The type of the history record.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "Additional issue history details.",
          },
          properties: {
            description: "Details of issue properties to be add or update.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          transition: {
            allOf: [
              {
                additionalProperties: true,
                description: "Details of an issue transition.",
                properties: {
                  id: {
                    description: "The ID of the issue transition.",
                    type: "string",
                  },
                  looped: { type: "boolean" },
                },
                type: "object",
              },
            ],
            description: "Details of a transition.",
          },
          update: {
            additionalProperties: {
              items: {
                additionalProperties: false,
                description: "Details of an operation to perform on a field.",
                properties: {
                  add: { description: "The value to add to the field." },
                  copy: {
                    description: "The field value to copy from another issue.",
                  },
                  edit: { description: "The value to edit in the field." },
                  remove: {
                    description: "The value to removed from the field.",
                  },
                  set: { description: "The value to set in the field." },
                },
                type: "object",
              },
              type: "array",
            },
            description:
              "A Map containing the field field name and a list of operations to perform on the issue screen field.",
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getIssueWatchers",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/watchers",
    summary: "Get issue watchers",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
    ],
  },
  {
    id: "addWatcher",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/watchers",
    summary: "Add watcher",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
    ],
    body: { required: true, schema: { type: "string" } },
  },
  {
    id: "removeWatcher",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}/watchers",
    summary: "Delete watcher",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "The account ID of the user, which uniquely identifies the user across all Atlassian products.",
          maxLength: 128,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getIssueWorklog",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/worklog",
    summary: "Get issue worklogs",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 5000,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "startedAfter",
        in: "query",
        required: false,
        schema: {
          description:
            "The worklog start date and time, as a UNIX timestamp in milliseconds, after which worklogs are returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "startedBefore",
        in: "query",
        required: false,
        schema: {
          description:
            "The worklog start date and time, as a UNIX timestamp in milliseconds, before which worklogs are returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about worklogs in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "addWorklog",
    method: "POST",
    path: "/rest/api/3/issue/{issueIdOrKey}/worklog",
    summary: "Add worklog",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key the issue.", type: "string" },
      },
      {
        name: "notifyUsers",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Whether users watching the issue are notified by email.",
          type: "boolean",
        },
      },
      {
        name: "adjustEstimate",
        in: "query",
        required: false,
        schema: {
          default: "auto",
          description:
            "Defines how to update the issue's time estimate, the options are:",
          enum: ["new", "leave", "manual", "auto"],
          type: "string",
        },
      },
      {
        name: "newEstimate",
        in: "query",
        required: false,
        schema: {
          description:
            "The value to set as the issue's remaining time estimate, as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
          type: "string",
        },
      },
      {
        name: "reduceBy",
        in: "query",
        required: false,
        schema: {
          description:
            "The amount to reduce the issue's remaining estimate by, as days (\\#d), hours (\\#h), or minutes (\\#m).",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about work logs in the response.",
          type: "string",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the worklog entry should be added to the issue even if the issue is not editable, because jira.issue.editable set to false or missing.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of a worklog.",
        properties: {
          comment: {
            description:
              "A comment about the worklog in [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/).",
          },
          properties: {
            description: "Details of properties for the worklog.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          started: {
            description:
              "The datetime on which the worklog effort was started.",
            format: "date-time",
            type: "string",
          },
          timeSpent: {
            description:
              "The time spent working on the issue as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
            type: "string",
          },
          timeSpentSeconds: {
            description: "The time in seconds spent working on the issue.",
            format: "int64",
            type: "integer",
          },
          visibility: {
            allOf: [
              {
                additionalProperties: true,
                description: "The group or role to which this item is visible.",
                properties: {
                  identifier: {
                    description:
                      "The ID of the group or the name of the role that visibility of this item is restricted to.",
                    nullable: true,
                    type: "string",
                  },
                  type: {
                    description:
                      "Whether visibility of this item is restricted to a group or role.",
                    enum: ["group", "role"],
                    type: "string",
                  },
                  value: {
                    description:
                      "The name of the group or role that visibility of this item is restricted to.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Details about any restrictions in the visibility of the worklog.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getWorklog",
    method: "GET",
    path: "/rest/api/3/issue/{issueIdOrKey}/worklog/{id}",
    summary: "Get worklog",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the worklog.", type: "string" },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about work logs in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateWorklog",
    method: "PUT",
    path: "/rest/api/3/issue/{issueIdOrKey}/worklog/{id}",
    summary: "Update worklog",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the worklog.", type: "string" },
      },
      {
        name: "notifyUsers",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Whether users watching the issue are notified by email.",
          type: "boolean",
        },
      },
      {
        name: "adjustEstimate",
        in: "query",
        required: false,
        schema: {
          default: "auto",
          description:
            "Defines how to update the issue's time estimate, the options are:",
          enum: ["new", "leave", "manual", "auto"],
          type: "string",
        },
      },
      {
        name: "newEstimate",
        in: "query",
        required: false,
        schema: {
          description:
            "The value to set as the issue's remaining time estimate, as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about worklogs in the response.",
          type: "string",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the worklog should be added to the issue even if the issue is not editable.",
          type: "boolean",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: true,
        description: "Details of a worklog.",
        properties: {
          comment: {
            description:
              "A comment about the worklog in [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/).",
          },
          properties: {
            description: "Details of properties for the worklog.",
            items: {
              additionalProperties: false,
              description:
                "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
              properties: {
                key: {
                  description: "The key of the property.",
                  type: "string",
                },
                value: { description: "The value of the property." },
              },
              type: "object",
            },
            type: "array",
          },
          started: {
            description:
              "The datetime on which the worklog effort was started.",
            format: "date-time",
            type: "string",
          },
          timeSpent: {
            description:
              "The time spent working on the issue as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
            type: "string",
          },
          timeSpentSeconds: {
            description: "The time in seconds spent working on the issue.",
            format: "int64",
            type: "integer",
          },
          visibility: {
            allOf: [
              {
                additionalProperties: true,
                description: "The group or role to which this item is visible.",
                properties: {
                  identifier: {
                    description:
                      "The ID of the group or the name of the role that visibility of this item is restricted to.",
                    nullable: true,
                    type: "string",
                  },
                  type: {
                    description:
                      "Whether visibility of this item is restricted to a group or role.",
                    enum: ["group", "role"],
                    type: "string",
                  },
                  value: {
                    description:
                      "The name of the group or role that visibility of this item is restricted to.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Details about any restrictions in the visibility of the worklog.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteWorklog",
    method: "DELETE",
    path: "/rest/api/3/issue/{issueIdOrKey}/worklog/{id}",
    summary: "Delete worklog",
    parameters: [
      {
        name: "issueIdOrKey",
        in: "path",
        required: true,
        schema: { description: "The ID or key of the issue.", type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the worklog.", type: "string" },
      },
      {
        name: "notifyUsers",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Whether users watching the issue are notified by email.",
          type: "boolean",
        },
      },
      {
        name: "adjustEstimate",
        in: "query",
        required: false,
        schema: {
          default: "auto",
          description:
            "Defines how to update the issue's time estimate, the options are:",
          enum: ["new", "leave", "manual", "auto"],
          type: "string",
        },
      },
      {
        name: "newEstimate",
        in: "query",
        required: false,
        schema: {
          description:
            "The value to set as the issue's remaining time estimate, as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
          type: "string",
        },
      },
      {
        name: "increaseBy",
        in: "query",
        required: false,
        schema: {
          description:
            "The amount to increase the issue's remaining estimate by, as days (\\#d), hours (\\#h), or minutes (\\#m or \\#).",
          type: "string",
        },
      },
      {
        name: "overrideEditableFlag",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether the work log entry should be added to the issue even if the issue is not editable, because jira.issue.editable set to false or missing.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "linkIssues",
    method: "POST",
    path: "/rest/api/3/issueLink",
    summary: "Create issue link",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          comment: {
            additionalProperties: true,
            description: "A comment.",
            properties: {
              body: {
                description:
                  "The comment text in [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/).",
              },
              properties: {
                description: "A list of comment properties.",
                items: {
                  additionalProperties: false,
                  description:
                    "An entity property, for more information see [Entity properties](https://developer.atlassian.com/cloud/jira/platform/jira-entity-properties/).",
                  properties: {
                    key: {
                      description: "The key of the property.",
                      type: "string",
                    },
                    value: { description: "The value of the property." },
                  },
                  type: "object",
                },
                type: "array",
              },
              visibility: {
                allOf: [
                  {
                    additionalProperties: true,
                    description:
                      "The group or role to which this item is visible.",
                    properties: {
                      identifier: {
                        description:
                          "The ID of the group or the name of the role that visibility of this item is restricted to.",
                        nullable: true,
                        type: "string",
                      },
                      type: {
                        description:
                          "Whether visibility of this item is restricted to a group or role.",
                        enum: ["group", "role"],
                        type: "string",
                      },
                      value: {
                        description:
                          "The name of the group or role that visibility of this item is restricted to.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                ],
                description:
                  "The group or role to which this comment is visible.",
              },
            },
            type: "object",
          },
          inwardIssue: {
            additionalProperties: false,
            description: "The ID or key of a linked issue.",
            properties: {
              id: { description: "The ID of an issue.", type: "string" },
              key: { description: "The key of an issue.", type: "string" },
            },
            type: "object",
          },
          outwardIssue: {
            additionalProperties: false,
            description: "The ID or key of a linked issue.",
            properties: {
              id: { description: "The ID of an issue.", type: "string" },
              key: { description: "The key of an issue.", type: "string" },
            },
            type: "object",
          },
          type: {
            additionalProperties: false,
            description: "This object is used as follows:",
            properties: {
              id: {
                description:
                  "The ID of the issue link type and is used as follows:",
                type: "string",
              },
              inward: {
                description:
                  "The description of the issue link type inward link and is used as follows:",
                type: "string",
              },
              name: {
                description:
                  "The name of the issue link type and is used as follows:",
                type: "string",
              },
              outward: {
                description:
                  "The description of the issue link type outward link and is used as follows:",
                type: "string",
              },
            },
            type: "object",
          },
        },
        required: ["inwardIssue", "outwardIssue", "type"],
        type: "object",
      },
    },
  },
  {
    id: "getIssueLink",
    method: "GET",
    path: "/rest/api/3/issueLink/{linkId}",
    summary: "Get issue link",
    parameters: [
      {
        name: "linkId",
        in: "path",
        required: true,
        schema: { description: "The ID of the issue link.", type: "string" },
      },
    ],
  },
  {
    id: "deleteIssueLink",
    method: "DELETE",
    path: "/rest/api/3/issueLink/{linkId}",
    summary: "Delete issue link",
    parameters: [
      {
        name: "linkId",
        in: "path",
        required: true,
        schema: { description: "The ID of the issue link.", type: "string" },
      },
    ],
  },
  {
    id: "getIssueLinkTypes",
    method: "GET",
    path: "/rest/api/3/issueLinkType",
    summary: "Get issue link types",
    parameters: [],
  },
  {
    id: "getIssueLinkType",
    method: "GET",
    path: "/rest/api/3/issueLinkType/{issueLinkTypeId}",
    summary: "Get issue link type",
    parameters: [
      {
        name: "issueLinkTypeId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue link type.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getIssueAllTypes",
    method: "GET",
    path: "/rest/api/3/issuetype",
    summary: "Get all issue types for user",
    parameters: [],
  },
  {
    id: "getIssueTypesForProject",
    method: "GET",
    path: "/rest/api/3/issuetype/project",
    summary: "Get issue types for project",
    parameters: [
      {
        name: "projectId",
        in: "query",
        required: true,
        schema: {
          description: "The ID of the project.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "level",
        in: "query",
        required: false,
        schema: {
          description: "The level of the issue type to filter by.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getIssueType",
    method: "GET",
    path: "/rest/api/3/issuetype/{id}",
    summary: "Get issue type",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the issue type.", type: "string" },
      },
    ],
  },
  {
    id: "getAlternativeIssueTypes",
    method: "GET",
    path: "/rest/api/3/issuetype/{id}/alternatives",
    summary: "Get alternative issue types",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the issue type.", type: "string" },
      },
    ],
  },
  {
    id: "getAutoComplete",
    method: "GET",
    path: "/rest/api/3/jql/autocompletedata",
    summary: "Get field reference data (GET)",
    parameters: [],
  },
  {
    id: "getAutoCompletePost",
    method: "POST",
    path: "/rest/api/3/jql/autocompletedata",
    summary: "Get field reference data (POST)",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description:
          "Details of how to filter and list search auto complete information.",
        properties: {
          includeCollapsedFields: {
            default: false,
            description:
              "Include collapsed fields for fields that have non-unique names.",
            type: "boolean",
          },
          projectIds: {
            description:
              "List of project IDs used to filter the visible field details returned.",
            items: { format: "int64", type: "integer" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getFieldAutoCompleteForQueryString",
    method: "GET",
    path: "/rest/api/3/jql/autocompletedata/suggestions",
    summary: "Get field auto complete suggestions",
    parameters: [
      {
        name: "fieldName",
        in: "query",
        required: false,
        schema: { description: "The name of the field.", type: "string" },
      },
      {
        name: "fieldValue",
        in: "query",
        required: false,
        schema: {
          description: "The partial field item name entered by the user.",
          type: "string",
        },
      },
      {
        name: "predicateName",
        in: "query",
        required: false,
        schema: {
          description:
            "The name of the [ CHANGED operator predicate](https://confluence.atlassian.com/x/hQORLQ#Advancedsearching-operatorsreference-CHANGEDCHANGED) for which the suggestions are generated.",
          type: "string",
        },
      },
      {
        name: "predicateValue",
        in: "query",
        required: false,
        schema: {
          description: "The partial predicate item name entered by the user.",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          description: "EXPERIMENTAL.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "matchIssues",
    method: "POST",
    path: "/rest/api/3/jql/match",
    summary: "Check issues against JQL",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "List of issues and JQL queries.",
        properties: {
          issueIds: {
            description: "A list of up to 50 issue IDs.",
            items: {
              description: "A list of up to 50 issue IDs.",
              format: "int64",
              type: "integer",
            },
            type: "array",
            uniqueItems: true,
          },
          jqls: {
            description: "A list of up to 10 JQL queries.",
            items: {
              description: "A list of up to 10 JQL queries.",
              type: "string",
            },
            type: "array",
          },
        },
        required: ["issueIds", "jqls"],
        type: "object",
      },
    },
  },
  {
    id: "parseJqlQueries",
    method: "POST",
    path: "/rest/api/3/jql/parse",
    summary: "Parse JQL query",
    parameters: [
      {
        name: "validation",
        in: "query",
        required: true,
        schema: {
          default: "strict",
          description:
            "How to validate the JQL query and treat the validation results.",
          enum: ["strict", "warn", "none"],
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "A list of JQL queries to parse.",
        properties: {
          queries: {
            description: "A list of queries to parse.",
            items: { minLength: 1, type: "string" },
            minLength: 1,
            type: "array",
          },
        },
        required: ["queries"],
        type: "object",
      },
    },
  },
  {
    id: "getAllLabels",
    method: "GET",
    path: "/rest/api/3/label",
    summary: "Get all labels",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 1000,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Case-insensitive prefix used to filter labels before pagination.",
          type: "string",
        },
      },
      {
        name: "scope",
        in: "query",
        required: false,
        schema: {
          description: "RECENT\\_PROJECTS or ALL\\_BROWSEABLE\\_PROJECTS.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getCurrentUser",
    method: "GET",
    path: "/rest/api/3/myself",
    summary: "Get current user",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about user in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getPriorities",
    method: "GET",
    path: "/rest/api/3/priority",
    summary: "Get priorities",
    parameters: [],
  },
  {
    id: "searchPriorities",
    method: "GET",
    path: "/rest/api/3/priority/search",
    summary: "Search priorities",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: "0",
          description:
            "The index of the first item to return in a page of results (page offset).",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "50",
          description: "The maximum number of items to return per page.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The list of priority IDs.",
          items: { default: "", type: "string" },
          type: "array",
        },
      },
      {
        name: "projectId",
        in: "query",
        required: false,
        schema: {
          description: "The list of projects IDs.",
          items: { default: "", type: "string" },
          type: "array",
        },
      },
      {
        name: "priorityName",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "The name of priority to search for.",
          type: "string",
        },
      },
      {
        name: "onlyDefault",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether only the default priority is returned.",
          type: "boolean",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use `schemes` to return the associated priority schemes for each priority.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getPriority",
    method: "GET",
    path: "/rest/api/3/priority/{id}",
    summary: "Get priority",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue priority.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getAllProjects",
    method: "GET",
    path: "/rest/api/3/project",
    summary: "Get all projects",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
      {
        name: "recent",
        in: "query",
        required: false,
        schema: {
          description: "Returns the user's most recently accessed projects.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of project properties to return for the project.",
          items: { default: "", type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getRecent",
    method: "GET",
    path: "/rest/api/3/project/recent",
    summary: "Get recent projects",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description: "EXPERIMENTAL.",
          items: { additionalProperties: false, type: "object" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "searchProjects",
    method: "GET",
    path: "/rest/api/3/project/search",
    summary: "Get projects paginated",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          maximum: 100,
          type: "integer",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          default: "key",
          description: "[Order](#ordering) the results by a field.",
          enum: [
            "category",
            "-category",
            "+category",
            "key",
            "-key",
            "+key",
            "name",
            "-name",
            "+name",
            "owner",
            "-owner",
            "+owner",
            "issueCount",
            "-issueCount",
            "+issueCount",
            "lastIssueUpdatedDate",
            "-lastIssueUpdatedDate",
            "+lastIssueUpdatedDate",
            "archivedDate",
            "+archivedDate",
            "-archivedDate",
            "deletedDate",
            "+deletedDate",
            "-deletedDate",
          ],
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The project IDs to filter the results by.",
          items: { format: "int64", type: "integer" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "keys",
        in: "query",
        required: false,
        schema: {
          description: "The project keys to filter the results by.",
          items: { default: "", type: "string" },
          type: "array",
          uniqueItems: true,
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter the results using a literal string.",
          type: "string",
        },
      },
      {
        name: "typeKey",
        in: "query",
        required: false,
        schema: {
          description:
            "Orders results by the [project type](https://confluence.atlassian.com/x/GwiiLQ#Jiraapplicationsoverview-Productfeaturesandprojecttypes).",
          type: "string",
        },
      },
      {
        name: "categoryId",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the project's category.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "action",
        in: "query",
        required: false,
        schema: {
          default: "view",
          description: "Filter results by projects for which the user can:",
          enum: ["view", "browse", "edit", "create"],
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description: "EXPERIMENTAL.",
          items: {
            default: "live",
            enum: ["live", "archived", "deleted"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of project properties to return for the project.",
          items: { additionalProperties: false, type: "object" },
          type: "array",
        },
      },
      {
        name: "propertyQuery",
        in: "query",
        required: false,
        schema: {
          description: "A query string used to search properties.",
          type: "string",
        },
      },
      {
        name: "nullsLast",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "EXPERIMENTAL.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getProject",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}",
    summary: "Get project",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of project properties to return for the project.",
          items: { default: "", type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getProjectComponentsPaginated",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}/component",
    summary: "Get project components paginated",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "[Order](#ordering) the results by a field:",
          enum: [
            "description",
            "-description",
            "+description",
            "issueCount",
            "-issueCount",
            "+issueCount",
            "lead",
            "-lead",
            "+lead",
            "name",
            "-name",
            "+name",
          ],
          type: "string",
        },
      },
      {
        name: "componentSource",
        in: "query",
        required: false,
        schema: {
          default: "jira",
          description: "The source of the components to return.",
          enum: ["jira", "compass", "auto"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter the results using a literal string.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectComponents",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}/components",
    summary: "Get project components",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "componentSource",
        in: "query",
        required: false,
        schema: {
          default: "jira",
          description: "The source of the components to return.",
          enum: ["jira", "compass", "auto"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "getAllStatuses",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}/statuses",
    summary: "Get all statuses for project",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectVersionsPaginated",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}/version",
    summary: "Get project versions paginated",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "[Order](#ordering) the results by a field:",
          enum: [
            "description",
            "-description",
            "+description",
            "name",
            "-name",
            "+name",
            "releaseDate",
            "-releaseDate",
            "+releaseDate",
            "sequence",
            "-sequence",
            "+sequence",
            "startDate",
            "-startDate",
            "+startDate",
          ],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter the results using a literal string.",
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of status values used to filter the results by version status.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectVersions",
    method: "GET",
    path: "/rest/api/3/project/{projectIdOrKey}/versions",
    summary: "Get project versions",
    parameters: [
      {
        name: "projectIdOrKey",
        in: "path",
        required: true,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getHierarchy",
    method: "GET",
    path: "/rest/api/3/project/{projectId}/hierarchy",
    summary: "Get project issue type hierarchy",
    parameters: [
      {
        name: "projectId",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the project.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getProjectFields",
    method: "GET",
    path: "/rest/api/3/projects/fields",
    summary: "Get fields for projects",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "projectId",
        in: "query",
        required: true,
        schema: {
          description: "The IDs of projects to return fields for.",
          items: {
            description: "The IDs of projects to return fields for.",
            format: "int64",
            type: "integer",
          },
          type: "array",
        },
      },
      {
        name: "workTypeId",
        in: "query",
        required: true,
        schema: {
          description:
            "The IDs of work types (issue types) to return fields for.",
          items: {
            description:
              "The IDs of work types (issue types) to return fields for.",
            format: "int64",
            type: "integer",
          },
          type: "array",
        },
      },
      {
        name: "fieldId",
        in: "query",
        required: false,
        schema: {
          description: "The IDs of fields to return.",
          items: {
            description: "The IDs of fields to return.",
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getResolutions",
    method: "GET",
    path: "/rest/api/3/resolution",
    summary: "Get resolutions",
    parameters: [],
  },
  {
    id: "searchResolutions",
    method: "GET",
    path: "/rest/api/3/resolution/search",
    summary: "Search resolutions",
    parameters: [
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: "0",
          description:
            "The index of the first item to return in a page of results (page offset).",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: "50",
          description: "The maximum number of items to return per page.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The list of resolutions IDs to be filtered out",
          items: { default: "", type: "string" },
          type: "array",
        },
      },
      {
        name: "onlyDefault",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "When set to true, return default only, when IDs provided, if none of them is default, return empty page.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getResolution",
    method: "GET",
    path: "/rest/api/3/resolution/{id}",
    summary: "Get resolution",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue resolution value.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "countIssues",
    method: "POST",
    path: "/rest/api/3/search/approximate-count",
    summary: "Count issues using JQL",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          jql: {
            description:
              "A [JQL](https://confluence.atlassian.com/x/egORLQ) expression.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "searchAndReconsileIssuesUsingJql",
    method: "GET",
    path: "/rest/api/3/search/jql",
    summary: "Search for issues using JQL enhanced search (GET)",
    parameters: [
      {
        name: "jql",
        in: "query",
        required: false,
        schema: {
          description:
            "A [JQL](https://confluence.atlassian.com/x/egORLQ) expression.",
          type: "string",
        },
      },
      {
        name: "nextPageToken",
        in: "query",
        required: false,
        schema: {
          description:
            "The token for a page to fetch that is not the first page.",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "fields",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of fields to return for each issue, use it to retrieve a subset of fields.",
          items: { default: "id", type: "string" },
          type: "array",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about issues in the response.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of up to 5 issue properties to include in the results.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "fieldsByKeys",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Reference fields by their key (rather than ID).",
          type: "boolean",
        },
      },
      {
        name: "failFast",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Fail this request early if we can't retrieve all field data.",
          type: "boolean",
        },
      },
      {
        name: "reconcileIssues",
        in: "query",
        required: false,
        schema: {
          description:
            "Strong consistency issue ids to be reconciled with search results.",
          items: { format: "int64", type: "integer" },
          type: "array",
        },
      },
      {
        name: "includeArchivedProjects",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether to also return issues that belong to [archived projects](https://support.atlassian.com/jira-cloud-administration/docs/archive-a-project/).",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "searchAndReconsileIssuesUsingJqlPost",
    method: "POST",
    path: "/rest/api/3/search/jql",
    summary: "Search for issues using JQL enhanced search (POST)",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          expand: {
            description:
              "Use [expand](#expansion) to include additional information about issues in the response.",
            type: "string",
          },
          fields: {
            description: "A list of fields to return for each issue.",
            items: { type: "string" },
            type: "array",
          },
          fieldsByKeys: {
            description: "Reference fields by their key (rather than ID).",
            type: "boolean",
          },
          includeArchivedProjects: {
            description:
              "Whether to also return issues that belong to archived projects.",
            type: "boolean",
          },
          jql: {
            description:
              "A [JQL](https://confluence.atlassian.com/x/egORLQ) expression.",
            type: "string",
          },
          maxResults: {
            default: 50,
            description: "The maximum number of items to return per page.",
            format: "int32",
            type: "integer",
          },
          nextPageToken: {
            description:
              "The token for a page to fetch that is not the first page.",
            type: "string",
          },
          properties: {
            description:
              "A list of up to 5 issue properties to include in the results.",
            items: { type: "string" },
            type: "array",
          },
          reconcileIssues: {
            description:
              "Strong consistency issue ids to be reconciled with search results.",
            items: { format: "int64", type: "integer" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getServerInfo",
    method: "GET",
    path: "/rest/api/3/serverInfo",
    summary: "Get Jira instance info",
    parameters: [],
  },
  {
    id: "getStatusesById",
    method: "GET",
    path: "/rest/api/3/statuses",
    summary: "Bulk get statuses",
    parameters: [
      {
        name: "id",
        in: "query",
        required: true,
        schema: {
          description: "The list of status IDs.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getStatusesByName",
    method: "GET",
    path: "/rest/api/3/statuses/byNames",
    summary: "Bulk get statuses by name",
    parameters: [
      {
        name: "name",
        in: "query",
        required: true,
        schema: {
          description: "The list of status names.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "projectId",
        in: "query",
        required: false,
        schema: {
          description:
            "The project the status is part of or null for global statuses.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "search",
    method: "GET",
    path: "/rest/api/3/statuses/search",
    summary: "Search statuses paginated",
    parameters: [
      {
        name: "projectId",
        in: "query",
        required: false,
        schema: {
          description:
            "The project the status is part of or null for global statuses.",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 200,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "searchString",
        in: "query",
        required: false,
        schema: {
          description:
            "Term to match status names against or null to search for all statuses in the search scope.",
          maxLength: 255,
          type: "string",
        },
      },
      {
        name: "statusCategory",
        in: "query",
        required: false,
        schema: {
          description: "Category of the status to filter by.",
          type: "string",
        },
      },
      {
        name: "includeGlobalStatuses",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to include global statuses (scope = null, not tied to any project) in the response.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getProjectIssueTypeUsagesForStatus",
    method: "GET",
    path: "/rest/api/3/statuses/{statusId}/project/{projectId}/issueTypeUsages",
    summary: "Get issue type usages by status and project",
    parameters: [
      {
        name: "statusId",
        in: "path",
        required: true,
        schema: {
          description: "The statusId to fetch issue type usages for",
          type: "string",
        },
      },
      {
        name: "projectId",
        in: "path",
        required: true,
        schema: {
          description: "The projectId to fetch issue type usages for",
          type: "string",
        },
      },
      {
        name: "nextPageToken",
        in: "query",
        required: false,
        schema: { description: "The cursor for pagination", type: "string" },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of results to return.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getProjectUsagesForStatus",
    method: "GET",
    path: "/rest/api/3/statuses/{statusId}/projectUsages",
    summary: "Get project usages by status",
    parameters: [
      {
        name: "statusId",
        in: "path",
        required: true,
        schema: {
          description: "The statusId to fetch project usages for",
          type: "string",
        },
      },
      {
        name: "nextPageToken",
        in: "query",
        required: false,
        schema: { description: "The cursor for pagination", type: "string" },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of results to return.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getWorkflowUsagesForStatus",
    method: "GET",
    path: "/rest/api/3/statuses/{statusId}/workflowUsages",
    summary: "Get workflow usages by status",
    parameters: [
      {
        name: "statusId",
        in: "path",
        required: true,
        schema: {
          description: "The statusId to fetch workflow usages for",
          type: "string",
        },
      },
      {
        name: "nextPageToken",
        in: "query",
        required: false,
        schema: { description: "The cursor for pagination", type: "string" },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of results to return.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "findBulkAssignableUsers",
    method: "GET",
    path: "/rest/api/3/user/assignable/multiProjectSearch",
    summary: "Find users assignable to projects",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched against user attributes, such as `displayName` and `emailAddress`, to find relevant users.",
          type: "string",
        },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched exactly against user `accountId`.",
          maxLength: 128,
          type: "string",
        },
      },
      {
        name: "projectKeys",
        in: "query",
        required: true,
        schema: {
          description: "A list of project keys (case sensitive).",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "findAssignableUsers",
    method: "GET",
    path: "/rest/api/3/user/assignable/search",
    summary: "Find users assignable to issues",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched against user attributes, such as `displayName`, and `emailAddress`, to find relevant users.",
          type: "string",
        },
      },
      {
        name: "sessionId",
        in: "query",
        required: false,
        schema: {
          description: "The sessionId of this request.",
          type: "string",
        },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched exactly against user `accountId`.",
          maxLength: 128,
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The project ID or project key (case sensitive).",
          type: "string",
        },
      },
      {
        name: "issueKey",
        in: "query",
        required: false,
        schema: { description: "The key of the issue.", type: "string" },
      },
      {
        name: "issueId",
        in: "query",
        required: false,
        schema: { description: "The ID of the issue.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "actionDescriptorId",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the transition.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "recommend",
        in: "query",
        required: false,
        schema: { default: false, type: "boolean" },
      },
      {
        name: "accountType",
        in: "query",
        required: false,
        schema: { items: { type: "string" }, type: "array" },
      },
      {
        name: "appType",
        in: "query",
        required: false,
        schema: { items: { type: "string" }, type: "array" },
      },
    ],
  },
  {
    id: "findUsersWithAllPermissions",
    method: "GET",
    path: "/rest/api/3/user/permission/search",
    summary: "Find users with permissions",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched against user attributes, such as `displayName` and `emailAddress`, to find relevant users.",
          type: "string",
        },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched exactly against user `accountId`.",
          maxLength: 128,
          type: "string",
        },
      },
      {
        name: "permissions",
        in: "query",
        required: true,
        schema: {
          description: "A comma separated list of permissions.",
          type: "string",
        },
      },
      {
        name: "issueKey",
        in: "query",
        required: false,
        schema: { description: "The issue key for the issue.", type: "string" },
      },
      {
        name: "projectKey",
        in: "query",
        required: false,
        schema: {
          description: "The project key for the project (case sensitive).",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "findUsersForPicker",
    method: "GET",
    path: "/rest/api/3/user/picker",
    summary: "Find users for picker",
    parameters: [
      {
        name: "query",
        in: "query",
        required: true,
        schema: {
          description:
            "A query string that is matched against user attributes, such as `displayName`, and `emailAddress`, to find relevant users.",
          type: "string",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "showAvatar",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Include the URI to the user's avatar.",
          type: "boolean",
        },
      },
      {
        name: "exclude",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "excludeAccountIds",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of account IDs to exclude from the search results.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "avatarSize",
        in: "query",
        required: false,
        schema: { type: "string" },
      },
      {
        name: "excludeConnectUsers",
        in: "query",
        required: false,
        schema: { default: false, type: "boolean" },
      },
    ],
  },
  {
    id: "findUsers",
    method: "GET",
    path: "/rest/api/3/user/search",
    summary: "Find users",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched against user attributes ( `displayName`, and `emailAddress`) to find relevant users.",
          type: "string",
        },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: { type: "string" },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched exactly against a user `accountId`.",
          maxLength: 128,
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of filtered results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "property",
        in: "query",
        required: false,
        schema: {
          description: "A query string used to search properties.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "findUsersByQuery",
    method: "GET",
    path: "/rest/api/3/user/search/query",
    summary: "Find users by query",
    parameters: [
      {
        name: "query",
        in: "query",
        required: true,
        schema: { description: "The search query.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "findUserKeysByQuery",
    method: "GET",
    path: "/rest/api/3/user/search/query/key",
    summary: "Find user keys by query",
    parameters: [
      {
        name: "query",
        in: "query",
        required: true,
        schema: { description: "The search query.", type: "string" },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "maxResult",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "findUsersWithBrowsePermission",
    method: "GET",
    path: "/rest/api/3/user/viewissue/search",
    summary: "Find users with browse permission",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched against user attributes, such as `displayName` and `emailAddress`, to find relevant users.",
          type: "string",
        },
      },
      {
        name: "username",
        in: "query",
        required: false,
        schema: {
          description: "This parameter is no longer available.",
          type: "string",
        },
      },
      {
        name: "accountId",
        in: "query",
        required: false,
        schema: {
          description:
            "A query string that is matched exactly against user `accountId`.",
          maxLength: 128,
          type: "string",
        },
      },
      {
        name: "issueKey",
        in: "query",
        required: false,
        schema: { description: "The issue key for the issue.", type: "string" },
      },
      {
        name: "projectKey",
        in: "query",
        required: false,
        schema: {
          description: "The project key for the project (case sensitive).",
          type: "string",
        },
      },
      {
        name: "startAt",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The index of the first item to return in a page of results (page offset).",
          format: "int32",
          type: "integer",
        },
      },
      {
        name: "maxResults",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "The maximum number of items to return per page.",
          format: "int32",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "createVersion",
    method: "POST",
    path: "/rest/api/3/version",
    summary: "Create version",
    parameters: [],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a project version.",
        properties: {
          archived: {
            description: "Indicates that the version is archived.",
            type: "boolean",
          },
          description: {
            description: "The description of the version.",
            type: "string",
          },
          driver: {
            description: "The Atlassian account ID of the version driver.",
            type: "string",
          },
          expand: {
            description:
              "Use [expand](em>#expansion) to include additional information about version in the response.",
            type: "string",
          },
          moveUnfixedIssuesTo: {
            description:
              "The URL of the self link to the version to which all unfixed issues are moved when a version is released.",
            format: "uri",
            type: "string",
          },
          name: {
            description: "The unique name of the version.",
            type: "string",
          },
          project: { description: "Deprecated.", type: "string" },
          projectId: {
            description:
              "The ID of the project to which this version is attached.",
            format: "int64",
            type: "integer",
          },
          releaseDate: {
            description: "The release date of the version.",
            format: "date",
            type: "string",
          },
          released: {
            description: "Indicates that the version is released.",
            type: "boolean",
          },
          startDate: {
            description: "The start date of the version.",
            format: "date",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "getVersion",
    method: "GET",
    path: "/rest/api/3/version/{id}",
    summary: "Get version",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Use [expand](#expansion) to include additional information about version in the response.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateVersion",
    method: "PUT",
    path: "/rest/api/3/version/{id}",
    summary: "Update version",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        description: "Details about a project version.",
        properties: {
          archived: {
            description: "Indicates that the version is archived.",
            type: "boolean",
          },
          description: {
            description: "The description of the version.",
            type: "string",
          },
          driver: {
            description: "The Atlassian account ID of the version driver.",
            type: "string",
          },
          expand: {
            description:
              "Use [expand](em>#expansion) to include additional information about version in the response.",
            type: "string",
          },
          moveUnfixedIssuesTo: {
            description:
              "The URL of the self link to the version to which all unfixed issues are moved when a version is released.",
            format: "uri",
            type: "string",
          },
          name: {
            description: "The unique name of the version.",
            type: "string",
          },
          project: { description: "Deprecated.", type: "string" },
          projectId: {
            description:
              "The ID of the project to which this version is attached.",
            format: "int64",
            type: "integer",
          },
          releaseDate: {
            description: "The release date of the version.",
            format: "date",
            type: "string",
          },
          released: {
            description: "Indicates that the version is released.",
            type: "boolean",
          },
          startDate: {
            description: "The start date of the version.",
            format: "date",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteVersion",
    method: "DELETE",
    path: "/rest/api/3/version/{id}",
    summary: "Delete version",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
      {
        name: "moveFixIssuesTo",
        in: "query",
        required: false,
        schema: {
          description:
            "The ID of the version to update `fixVersion` to when the field contains the deleted version.",
          type: "string",
        },
      },
      {
        name: "moveAffectedIssuesTo",
        in: "query",
        required: false,
        schema: {
          description:
            "The ID of the version to update `affectedVersion` to when the field contains the deleted version.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getVersionRelatedIssues",
    method: "GET",
    path: "/rest/api/3/version/{id}/relatedIssueCounts",
    summary: "Get version's related issues count",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
    ],
  },
  {
    id: "getRelatedWork",
    method: "GET",
    path: "/rest/api/3/version/{id}/relatedwork",
    summary: "Get related work",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
    ],
  },
  {
    id: "getVersionUnresolvedIssues",
    method: "GET",
    path: "/rest/api/3/version/{id}/unresolvedIssueCount",
    summary: "Get version's unresolved issues count",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { description: "The ID of the version.", type: "string" },
      },
    ],
  },
  {
    id: "getIdsOfWorklogsDeletedSince",
    method: "GET",
    path: "/rest/api/3/worklog/deleted",
    summary: "Get IDs of deleted worklogs",
    parameters: [
      {
        name: "since",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The date and time, as a UNIX timestamp in milliseconds, after which deleted worklogs are returned.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getWorklogsForIds",
    method: "POST",
    path: "/rest/api/3/worklog/list",
    summary: "Get worklogs",
    parameters: [
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about worklogs in the response.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        additionalProperties: false,
        properties: {
          ids: {
            description: "A list of worklog IDs.",
            items: { format: "int64", type: "integer" },
            type: "array",
            uniqueItems: true,
          },
        },
        required: ["ids"],
        type: "object",
      },
    },
  },
  {
    id: "getIdsOfWorklogsModifiedSince",
    method: "GET",
    path: "/rest/api/3/worklog/updated",
    summary: "Get IDs of updated worklogs",
    parameters: [
      {
        name: "since",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "The date and time, as a UNIX timestamp in milliseconds, after which updated worklogs are returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Use [expand](#expansion) to include additional information about worklogs in the response.",
          type: "string",
        },
      },
    ],
  },
];
