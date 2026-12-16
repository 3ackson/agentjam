import type { ApiOperation } from "@agentjam/lib-harness";

export const SENTRY_OPERATIONS: ApiOperation[] = [
  {
    id: "retrieveApiIndex",
    method: "GET",
    path: "/",
    summary: "Retrieve the Current Credentials",
    parameters: [],
  },
  {
    id: "listOrganizations",
    method: "GET",
    path: "/organizations/",
    summary: "List Your Organizations",
    parameters: [
      {
        name: "owner",
        in: "query",
        required: false,
        schema: {
          description:
            "Specify `true` to restrict results to organizations in which you are an owner.",
          type: "boolean",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort results by, in descending order.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getOrganization",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/",
    summary: "Retrieve an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "detailed",
        in: "query",
        required: false,
        schema: {
          description:
            'Specify `"0"` to return organization details that do not include projects or teams.',
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationAIConversations",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/agents/conversations/",
    summary: "List an Organization's AI Conversations",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Sentry search syntax matched against spans.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort conversations by.",
          enum: [
            "-conversation.age",
            "-conversation.conversationId",
            "-conversation.errors",
            "-conversation.generationDuration",
            "-conversation.inputTokens",
            "-conversation.llmCalls",
            "-conversation.outputTokens",
            "-conversation.timeSpan",
            "-conversation.toolCalls",
            "-conversation.toolErrors",
            "-conversation.totalCost",
            "-conversation.totalTokens",
            "conversation.age",
            "conversation.conversationId",
            "conversation.errors",
            "conversation.generationDuration",
            "conversation.inputTokens",
            "conversation.llmCalls",
            "conversation.outputTokens",
            "conversation.timeSpan",
            "conversation.toolCalls",
            "conversation.toolErrors",
            "conversation.totalCost",
            "conversation.totalTokens",
          ],
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Number of conversations to return per page.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "retrieveOrganizationAIConversation",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/agents/conversations/{conversation_id}/",
    summary: "Retrieve an Organization's AI Conversation",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "conversation_id",
        in: "path",
        required: true,
        schema: {
          description: "Conversation ID recorded in `gen_ai.conversation.id`.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Number of spans to return per page.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "fetchOrganizationAvailableActions",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/available-actions/",
    summary: "List Available Alert Actions",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "Filter by action type.",
          items: {
            enum: [
              "discord",
              "email",
              "github",
              "github_enterprise",
              "jira",
              "jira_server",
              "msteams",
              "opsgenie",
              "pagerduty",
              "seer_investigation",
              "sentry_app",
              "slack",
              "slack_staging",
              "vsts",
              "webhook",
            ],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationDashboards",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/dashboards/",
    summary: "List an Organization's Custom Dashboards",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "filter",
        in: "query",
        required: false,
        schema: {
          description: "Filter the dashboards returned.",
          items: {
            enum: [
              "excludeFavorites",
              "excludePrebuilt",
              "onlyFavorites",
              "onlyPrebuilt",
              "owned",
              "shared",
              "showHidden",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: { description: "Filter dashboards by title.", type: "string" },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The property to sort results by.",
          type: "string",
        },
      },
      {
        name: "pin",
        in: "query",
        required: false,
        schema: {
          description: "Pin favorited dashboards to the top of the results.",
          enum: ["favorites"],
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationDashboard",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/dashboards/",
    summary: "Create a New Dashboard for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Allows parameters to be defined in snake case, but passed as camel case.",
        properties: {
          end: {
            description: "The saved end time for this dashboard.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The saved environment filter for this dashboard.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          filters: {
            additionalProperties: {},
            description: "The saved filters for this dashboard.",
            type: "object",
          },
          id: { description: "A dashboard's unique id.", type: "string" },
          is_favorited: {
            default: false,
            description:
              "Favorite the dashboard automatically for the request user",
            type: "boolean",
          },
          period: {
            description: "The saved time range period for this dashboard.",
            nullable: true,
            type: "string",
          },
          permissions: {
            allOf: [
              {
                description:
                  "Allows parameters to be defined in snake case, but passed as camel case.",
                properties: {
                  is_editable_by_everyone: {
                    description:
                      "Whether the dashboard is editable by everyone.",
                    type: "boolean",
                  },
                  teams_with_edit_access: {
                    description:
                      "List of team IDs that have edit access to a dashboard.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                required: ["is_editable_by_everyone"],
                type: "object",
              },
            ],
            description:
              "Permissions that restrict users from editing dashboards",
            nullable: true,
          },
          projects: {
            description: "The saved projects filter for this dashboard.",
            items: { type: "integer" },
            type: "array",
          },
          query_priority: {
            description: "The query priority",
            enum: ["normal", "faster", null],
            nullable: true,
            type: "string",
          },
          start: {
            description: "The saved start time for this dashboard.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          title: {
            description: "The user defined title for this dashboard.",
            maxLength: 255,
            type: "string",
          },
          utc: {
            description:
              "Setting that lets you display saved time range for this dashboard in UTC.",
            type: "boolean",
          },
          widgets: {
            description: "A json list of widgets saved in this dashboard.",
            items: {
              description:
                "Allows parameters to be defined in snake case, but passed as camel case.",
              properties: {
                axis_range: {
                  description: "Y-axis range: auto or dataMin.",
                  enum: ["auto", "dataMin", null],
                  nullable: true,
                  type: "string",
                },
                description: {
                  description:
                    "Description of the widget, shown as a tooltip, up to 350 characters.",
                  nullable: true,
                  type: "string",
                },
                display_type: {
                  description:
                    "How the widget is displayed, such as line, area, bar, table or big_number.",
                  enum: [
                    "line",
                    "area",
                    "bar",
                    "table",
                    "big_number",
                    "details",
                    "categorical_bar",
                    "text",
                    "heatmap",
                  ],
                  type: "string",
                },
                id: {
                  description: "ID of an existing widget.",
                  type: "string",
                },
                interval: {
                  description:
                    "Time interval for the widget's series, such as 5m.",
                  maxLength: 10,
                  type: "string",
                },
                layout: {
                  allOf: [
                    {
                      description:
                        "Widget grid layout position and dimensions for dashboard creation.",
                      properties: {
                        h: {
                          description: "Height in grid rows.",
                          minimum: 1,
                          type: "integer",
                        },
                        w: {
                          description: "Width in grid columns (1-6).",
                          maximum: 6,
                          minimum: 1,
                          type: "integer",
                        },
                        x: {
                          description: "Column position (0-indexed).",
                          maximum: 5,
                          minimum: 0,
                          type: "integer",
                        },
                        y: {
                          description: "Row position (0-indexed).",
                          minimum: 0,
                          type: "integer",
                        },
                      },
                      required: ["h", "w", "x", "y"],
                      type: "object",
                    },
                  ],
                  nullable: true,
                },
                legend_type: {
                  description: "Legend style: default or breakdown.",
                  enum: ["default", "breakdown", null],
                  nullable: true,
                  type: "string",
                },
                limit: {
                  description:
                    "Maximum number of series or rows the widget shows.",
                  minimum: 1,
                  nullable: true,
                  type: "integer",
                },
                queries: {
                  description:
                    "Queries that provide the widget's data, one per series.",
                  items: {
                    description:
                      "Allows parameters to be defined in snake case, but passed as camel case.",
                    properties: {
                      aggregates: {
                        description:
                          "Aggregate functions or `equation|<expr>` expressions to compute, such as `count()` or `p95(span.duration)`.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      columns: {
                        description: "Non-aggregate fields to group by.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      conditions: {
                        description:
                          "Filter in [Sentry search syntax](https://docs.sentry.io/concepts/search/), such as `level:error transaction:/checkout*`.",
                        type: "string",
                      },
                      field_aliases: {
                        description:
                          "Display names for `fields`, in the same order.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      fields: {
                        description:
                          "Every field the query selects: its `columns` and `aggregates`.",
                        items: { type: "string" },
                        type: "array",
                      },
                      id: {
                        description: "ID of an existing query.",
                        type: "string",
                      },
                      is_hidden: { type: "boolean" },
                      linked_dashboards: {
                        items: {
                          description:
                            "Allows parameters to be defined in snake case, but passed as camel case.",
                          properties: {
                            dashboard_id: { type: "string" },
                            field: { type: "string" },
                          },
                          required: ["dashboard_id", "field"],
                          type: "object",
                        },
                        nullable: true,
                        type: "array",
                      },
                      name: {
                        description: "Legend name for this query's series.",
                        type: "string",
                      },
                      on_demand_extraction: {
                        description:
                          "Allows parameters to be defined in snake case, but passed as camel case.",
                        properties: {
                          enabled: { type: "boolean" },
                          extraction_state: { type: "string" },
                        },
                        type: "object",
                      },
                      on_demand_extraction_disabled: { type: "boolean" },
                      orderby: {
                        description:
                          "Field, aggregate, or `equation|<expr>` to sort by, with a leading `-` for descending.",
                        type: "string",
                      },
                      selected_aggregate: { nullable: true, type: "integer" },
                      transformations: {
                        additionalProperties: {
                          items: { type: "string" },
                          type: "array",
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                thresholds: {
                  additionalProperties: {},
                  description: "Thresholds that color the widget's values.",
                  nullable: true,
                  type: "object",
                },
                title: {
                  description: "Title of the widget.",
                  maxLength: 255,
                  type: "string",
                },
                widget_type: {
                  description:
                    "Dataset the widget queries: `spans` for most widgets, `error-events` for errors, `logs`, `tracemetrics` for application metrics, or `issue` for issues.",
                  enum: [
                    "discover",
                    "issue",
                    "metrics",
                    "error-events",
                    "transaction-like",
                    "spans",
                    "logs",
                    "tracemetrics",
                    "preprod-app-size",
                    null,
                  ],
                  nullable: true,
                  type: "string",
                },
              },
              type: "object",
            },
            type: "array",
          },
        },
        required: ["title"],
        type: "object",
      },
    },
  },
  {
    id: "listOrganizationStarredDashboards",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/dashboards/starred/",
    summary: "List an Organization's Starred Custom Dashboards",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationDashboard",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/dashboards/{dashboard_id}/",
    summary: "Retrieve an Organization's Custom Dashboard",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the dashboard you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "updateOrganizationDashboard",
    method: "PUT",
    path: "/organizations/{organization_id_or_slug}/dashboards/{dashboard_id}/",
    summary: "Edit an Organization's Custom Dashboard",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the dashboard you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        description:
          "Allows parameters to be defined in snake case, but passed as camel case.",
        properties: {
          end: {
            description: "The saved end time for this dashboard.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The saved environment filter for this dashboard.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          filters: {
            additionalProperties: {},
            description: "The saved filters for this dashboard.",
            type: "object",
          },
          id: { description: "A dashboard's unique id.", type: "string" },
          period: {
            description: "The saved time range period for this dashboard.",
            nullable: true,
            type: "string",
          },
          permissions: {
            allOf: [
              {
                description:
                  "Allows parameters to be defined in snake case, but passed as camel case.",
                properties: {
                  is_editable_by_everyone: {
                    description:
                      "Whether the dashboard is editable by everyone.",
                    type: "boolean",
                  },
                  teams_with_edit_access: {
                    description:
                      "List of team IDs that have edit access to a dashboard.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                required: ["is_editable_by_everyone"],
                type: "object",
              },
            ],
            description:
              "Permissions that restrict users from editing dashboards",
            nullable: true,
          },
          projects: {
            description: "The saved projects filter for this dashboard.",
            items: { type: "integer" },
            type: "array",
          },
          query_priority: {
            description: "The query priority",
            enum: ["normal", "faster", null],
            nullable: true,
            type: "string",
          },
          start: {
            description: "The saved start time for this dashboard.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          title: {
            description: "The user-defined dashboard title.",
            maxLength: 255,
            type: "string",
          },
          utc: {
            description:
              "Setting that lets you display saved time range for this dashboard in UTC.",
            type: "boolean",
          },
          widgets: {
            description: "A json list of widgets saved in this dashboard.",
            items: {
              description:
                "Allows parameters to be defined in snake case, but passed as camel case.",
              properties: {
                axis_range: {
                  description: "Y-axis range: auto or dataMin.",
                  enum: ["auto", "dataMin", null],
                  nullable: true,
                  type: "string",
                },
                description: {
                  description:
                    "Description of the widget, shown as a tooltip, up to 350 characters.",
                  nullable: true,
                  type: "string",
                },
                display_type: {
                  description:
                    "How the widget is displayed, such as line, area, bar, table or big_number.",
                  enum: [
                    "line",
                    "area",
                    "bar",
                    "table",
                    "big_number",
                    "details",
                    "categorical_bar",
                    "text",
                    "heatmap",
                  ],
                  type: "string",
                },
                id: {
                  description: "ID of an existing widget.",
                  type: "string",
                },
                interval: {
                  description:
                    "Time interval for the widget's series, such as 5m.",
                  maxLength: 10,
                  type: "string",
                },
                layout: {
                  allOf: [
                    {
                      description:
                        "Widget grid layout position and dimensions.",
                      properties: {
                        h: {
                          description: "Height in grid rows.",
                          minimum: 1,
                          type: "integer",
                        },
                        min_h: {
                          description: "Minimum height in grid rows.",
                          minimum: 1,
                          type: "integer",
                        },
                        w: {
                          description: "Width in grid columns (1-6).",
                          maximum: 6,
                          minimum: 1,
                          type: "integer",
                        },
                        x: {
                          description: "Column position (0-indexed).",
                          maximum: 5,
                          minimum: 0,
                          type: "integer",
                        },
                        y: {
                          description: "Row position (0-indexed).",
                          minimum: 0,
                          type: "integer",
                        },
                      },
                      required: ["h", "min_h", "w", "x", "y"],
                      type: "object",
                    },
                  ],
                  description:
                    "Position and size of the widget on the dashboard grid.",
                  nullable: true,
                },
                legend_type: {
                  description: "Legend style: default or breakdown.",
                  enum: ["default", "breakdown", null],
                  nullable: true,
                  type: "string",
                },
                limit: {
                  description:
                    "Maximum number of series or rows the widget shows.",
                  minimum: 1,
                  nullable: true,
                  type: "integer",
                },
                queries: {
                  description:
                    "Queries that provide the widget's data, one per series.",
                  items: {
                    description:
                      "Allows parameters to be defined in snake case, but passed as camel case.",
                    properties: {
                      aggregates: {
                        description:
                          "Aggregate functions or `equation|<expr>` expressions to compute, such as `count()` or `p95(span.duration)`.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      columns: {
                        description: "Non-aggregate fields to group by.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      conditions: {
                        description:
                          "Filter in [Sentry search syntax](https://docs.sentry.io/concepts/search/), such as `level:error transaction:/checkout*`.",
                        type: "string",
                      },
                      field_aliases: {
                        description:
                          "Display names for `fields`, in the same order.",
                        items: { type: "string" },
                        nullable: true,
                        type: "array",
                      },
                      fields: {
                        description:
                          "Every field the query selects: its `columns` and `aggregates`.",
                        items: { type: "string" },
                        type: "array",
                      },
                      id: {
                        description: "ID of an existing query.",
                        type: "string",
                      },
                      is_hidden: { type: "boolean" },
                      linked_dashboards: {
                        items: {
                          description:
                            "Allows parameters to be defined in snake case, but passed as camel case.",
                          properties: {
                            dashboard_id: { type: "string" },
                            field: { type: "string" },
                          },
                          required: ["dashboard_id", "field"],
                          type: "object",
                        },
                        nullable: true,
                        type: "array",
                      },
                      name: {
                        description: "Legend name for this query's series.",
                        type: "string",
                      },
                      on_demand_extraction: {
                        description:
                          "Allows parameters to be defined in snake case, but passed as camel case.",
                        properties: {
                          enabled: { type: "boolean" },
                          extraction_state: { type: "string" },
                        },
                        type: "object",
                      },
                      on_demand_extraction_disabled: { type: "boolean" },
                      orderby: {
                        description:
                          "Field, aggregate, or `equation|<expr>` to sort by, with a leading `-` for descending.",
                        type: "string",
                      },
                      selected_aggregate: { nullable: true, type: "integer" },
                      transformations: {
                        additionalProperties: {
                          items: { type: "string" },
                          type: "array",
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                thresholds: {
                  additionalProperties: {},
                  description: "Thresholds that color the widget's values.",
                  nullable: true,
                  type: "object",
                },
                title: {
                  description: "Title of the widget.",
                  maxLength: 255,
                  type: "string",
                },
                widget_type: {
                  description:
                    "Dataset the widget queries: `spans` for most widgets, `error-events` for errors, `logs`, `tracemetrics` for application metrics, or `issue` for issues.",
                  enum: [
                    "discover",
                    "issue",
                    "metrics",
                    "error-events",
                    "transaction-like",
                    "spans",
                    "logs",
                    "tracemetrics",
                    "preprod-app-size",
                    null,
                  ],
                  nullable: true,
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
    },
  },
  {
    id: "deleteOrganizationDashboard",
    method: "DELETE",
    path: "/organizations/{organization_id_or_slug}/dashboards/{dashboard_id}/",
    summary: "Delete an Organization's Custom Dashboard",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the dashboard you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationDashboardRevisions",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/dashboards/{dashboard_id}/revisions/",
    summary: "List a Custom Dashboard's Revisions",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the dashboard you'd like to retrieve.",
          type: "integer",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "restoreOrganizationDashboardRevision",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/dashboards/{dashboard_id}/revisions/{revision_id}/restore/",
    summary: "Restore a Custom Dashboard Revision",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the dashboard you'd like to retrieve.",
          type: "integer",
        },
      },
      {
        name: "revision_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID of the dashboard revision, from the dashboard's revision list.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationDeploys",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/deploys/",
    summary: "List an Organization's Deploys",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return deploys that finished at or after this time, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return deploys that finished before this time, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return deploys that finished in this period of time up to now.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationDetectors",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/detectors/",
    summary: "Fetch an Organization's Monitors",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "An optional search query for filtering monitors.",
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The property to sort results by.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the monitor you'd like to query.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "Filter by monitor type(s).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "enabled",
        in: "query",
        required: false,
        schema: {
          description: "Filter by whether monitors are enabled.",
          type: "boolean",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationDetector",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/detectors/{detector_id}/",
    summary: "Fetch a Monitor",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "detector_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the monitor you'd like to query.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationDiscoverSavedQueries",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/discover/saved/",
    summary: "List an Organization's Discover Saved Queries",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "The name of the Discover query you'd like to filter by.",
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The property to sort results by.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationDiscoverSavedQuery",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/discover/saved/",
    summary: "Create a New Saved Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          aggregations: {
            description:
              "Aggregate functions to apply, each as a `[function, column, alias]` triple.",
            items: { items: {}, type: "array" },
            nullable: true,
            type: "array",
          },
          conditions: {
            description:
              "Filter conditions, each as a `[column, operator, value]` triple.",
            items: { items: {}, type: "array" },
            nullable: true,
            type: "array",
          },
          display: {
            description: "Visualization type for saved query chart.",
            nullable: true,
            type: "string",
          },
          end: {
            description: "The saved end time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The name of environments to filter by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          fields: {
            description:
              "The fields, functions, or equations that can be requested for the query.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          groupby: {
            description: "Columns to group results by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          interval: {
            description: "Resolution of the time series.",
            nullable: true,
            type: "string",
          },
          limit: {
            description:
              "Maximum number of rows to return, from `0` to `1000`.",
            maximum: 1000,
            minimum: 0,
            nullable: true,
            type: "integer",
          },
          name: {
            description: "The user-defined saved query name.",
            maxLength: 255,
            type: "string",
          },
          orderby: {
            description: "How to order the query results.",
            nullable: true,
            type: "string",
          },
          projects: {
            description: "The saved projects filter for this query.",
            items: { type: "integer" },
            type: "array",
          },
          query: {
            description:
              "Filters results by using [query syntax](/product/sentry-basics/search/).",
            nullable: true,
            type: "string",
          },
          queryDataset: {
            default: "error-events",
            description: "The dataset you would like to query.",
            enum: ["discover", "error-events", "transaction-like"],
            type: "string",
          },
          range: {
            description: "The saved time range period for this saved query.",
            nullable: true,
            type: "string",
          },
          rollup: {
            description:
              "Time-bucket granularity in seconds for the saved query.",
            nullable: true,
            type: "integer",
          },
          start: {
            description: "The saved start time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          topEvents: {
            description: "Number of top events' timeseries to be visualized.",
            maximum: 10,
            minimum: 1,
            nullable: true,
            type: "integer",
          },
          version: {
            description: "Saved query schema version.",
            maximum: 2,
            minimum: 1,
            nullable: true,
            type: "integer",
          },
          widths: {
            description:
              "Rendered column widths, in the same order as the query's fields.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          yAxis: {
            description: "Aggregate functions to be plotted on the chart.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
        },
        required: ["name"],
        type: "object",
      },
    },
  },
  {
    id: "getOrganizationDiscoverSavedQuery",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/discover/saved/{query_id}/",
    summary: "Retrieve an Organization's Discover Saved Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the Discover query you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "updateOrganizationDiscoverSavedQuery",
    method: "PUT",
    path: "/organizations/{organization_id_or_slug}/discover/saved/{query_id}/",
    summary: "Edit an Organization's Discover Saved Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the Discover query you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          aggregations: {
            description:
              "Aggregate functions to apply, each as a `[function, column, alias]` triple.",
            items: { items: {}, type: "array" },
            nullable: true,
            type: "array",
          },
          conditions: {
            description:
              "Filter conditions, each as a `[column, operator, value]` triple.",
            items: { items: {}, type: "array" },
            nullable: true,
            type: "array",
          },
          display: {
            description: "Visualization type for saved query chart.",
            nullable: true,
            type: "string",
          },
          end: {
            description: "The saved end time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The name of environments to filter by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          fields: {
            description:
              "The fields, functions, or equations that can be requested for the query.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          groupby: {
            description: "Columns to group results by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          interval: {
            description: "Resolution of the time series.",
            nullable: true,
            type: "string",
          },
          limit: {
            description:
              "Maximum number of rows to return, from `0` to `1000`.",
            maximum: 1000,
            minimum: 0,
            nullable: true,
            type: "integer",
          },
          name: {
            description: "The user-defined saved query name.",
            maxLength: 255,
            type: "string",
          },
          orderby: {
            description: "How to order the query results.",
            nullable: true,
            type: "string",
          },
          projects: {
            description: "The saved projects filter for this query.",
            items: { type: "integer" },
            type: "array",
          },
          query: {
            description:
              "Filters results by using [query syntax](/product/sentry-basics/search/).",
            nullable: true,
            type: "string",
          },
          queryDataset: {
            default: "error-events",
            description: "The dataset you would like to query.",
            enum: ["discover", "error-events", "transaction-like"],
            type: "string",
          },
          range: {
            description: "The saved time range period for this saved query.",
            nullable: true,
            type: "string",
          },
          rollup: {
            description:
              "Time-bucket granularity in seconds for the saved query.",
            nullable: true,
            type: "integer",
          },
          start: {
            description: "The saved start time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          topEvents: {
            description: "Number of top events' timeseries to be visualized.",
            maximum: 10,
            minimum: 1,
            nullable: true,
            type: "integer",
          },
          version: {
            description: "Saved query schema version.",
            maximum: 2,
            minimum: 1,
            nullable: true,
            type: "integer",
          },
          widths: {
            description:
              "Rendered column widths, in the same order as the query's fields.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          yAxis: {
            description: "Aggregate functions to be plotted on the chart.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
        },
        required: ["name"],
        type: "object",
      },
    },
  },
  {
    id: "deleteOrganizationDiscoverSavedQuery",
    method: "DELETE",
    path: "/organizations/{organization_id_or_slug}/discover/saved/{query_id}/",
    summary: "Delete an Organization's Discover Saved Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the Discover query you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "resolveOrganizationDsn",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/dsn-lookup/",
    summary: "Resolve a DSN to Its Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dsn",
        in: "query",
        required: true,
        schema: {
          description:
            "The DSN to look up, such as `https://<public_key>@o1.ingest.sentry.io/2`.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationEnvironments",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/environments/",
    summary: "List an Organization's Environments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "visibility",
        in: "query",
        required: false,
        schema: {
          default: "visible",
          description: "The visibility of the environments to filter by.",
          enum: ["all", "hidden", "visible"],
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "resolveOrganizationEventId",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/eventids/{event_id}/",
    summary: "Resolve an Event ID",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: { description: "The event ID to look up.", type: "string" },
      },
    ],
  },
  {
    id: "listOrganizationEventsDropped",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/events-dropped/",
    summary: "Query Dropped and Accepted Events/Stats by Outcome and Reason",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: true,
        schema: {
          description: "Which dataset to query.",
          enum: [
            "errors",
            "logs",
            "profile_functions",
            "spans",
            "tracemetrics",
            "uptime_results",
          ],
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "interval",
        in: "query",
        required: false,
        schema: {
          anyOf: [
            { type: "integer" },
            { pattern: "^\\d+[smhdw]?$", type: "string" },
          ],
          description:
            "The size of the bucket for the timeseries to have, must be a value smaller than the window being",
        },
      },
      {
        name: "outcome",
        in: "query",
        required: false,
        schema: {
          description:
            "Narrow the dropped events (only) to a single top-level drop classification (e.g.",
          enum: [
            "filtered",
            "rate_limited",
            "invalid",
            "abuse",
            "client_discard",
            "cardinality_limited",
          ],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "reason",
        in: "query",
        required: false,
        schema: {
          description:
            "Narrow the dropped events to a single reason, the sub-classification within an outcome (e.g.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationEventsTimeseries",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/events-timeseries/",
    summary: "Query Explore Events in Timeseries Format",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: true,
        schema: {
          description: "Which dataset to query.",
          enum: [
            "errors",
            "logs",
            "profile_functions",
            "spans",
            "tracemetrics",
            "uptime_results",
          ],
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "topEvents",
        in: "query",
        required: false,
        schema: {
          description:
            "The number of top event results to return, must be between 1 and 10.",
          type: "integer",
        },
      },
      {
        name: "comparisonDelta",
        in: "query",
        required: false,
        schema: {
          description:
            "The delta in seconds to return additional offset timeseries by",
          type: "integer",
        },
      },
      {
        name: "interval",
        in: "query",
        required: false,
        schema: {
          anyOf: [
            { type: "integer" },
            { pattern: "^\\d+[smhdw]?$", type: "string" },
          ],
          description:
            "The size of the bucket for the timeseries to have, must be a value smaller than the window being",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "What to order the results of the query by.",
          type: "string",
        },
      },
      {
        name: "groupBy",
        in: "query",
        required: false,
        schema: {
          description:
            "List of fields to group by, *Required* for topEvents queries as this and sort determine what the",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "yAxis",
        in: "query",
        required: false,
        schema: {
          description:
            "The aggregate fields to create timeseries for, defaults to `count()` when",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "transformations[0]",
        in: "query",
        required: false,
        schema: {
          description:
            "Ordered transformations for a zero-based `yAxis` position.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/concepts/search/).",
          type: "string",
        },
      },
      {
        name: "spanQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a span matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "logQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a log matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "metricQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a metric sample matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "disableAggregateExtrapolation",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to disable the use of extrapolation and return the sampled values, due to sampling the",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "preventMetricAggregates",
        in: "query",
        required: false,
        schema: {
          description: "The API ignores this parameter.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "excludeOther",
        in: "query",
        required: false,
        schema: {
          description:
            "Only applicable with TopEvents, whether to include the 'other' timeseries which represents all the",
          enum: ["0", "1"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationEvents",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/events/",
    summary: "Query Explore Events in Table Format",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: true,
        schema: {
          description:
            "The fields, functions, or equations to request for the query.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: true,
        schema: {
          description: "Which dataset to query.",
          enum: [
            "errors",
            "logs",
            "profile_functions",
            "spans",
            "tracemetrics",
            "uptime_results",
          ],
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "referrer",
        in: "query",
        required: false,
        schema: {
          description: "Internal referrer identifier used for query tracing.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/concepts/search/).",
          type: "string",
        },
      },
      {
        name: "spanQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a span matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "logQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a log matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "metricQuery",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return results from traces that also contain a metric sample matching this [query](/concepts/search/).",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "What to order the results of the query by.",
          type: "string",
        },
      },
      {
        name: "allowAggregateConditions",
        in: "query",
        required: false,
        schema: {
          description:
            "If false, aggregate conditions in the query string are disallowed.",
          type: "boolean",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "validateOrganizationEventsQuery",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/events/validate/",
    summary: "Validate an Explore Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: true,
        schema: {
          description:
            "The fields, functions, or equations to request for the query.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: false,
        schema: { description: "Which dataset to query.", type: "string" },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/concepts/search/).",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "What to order the results of the query by.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationExploreSavedQueries",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/explore/saved/",
    summary: "List an Organization's Explore Saved Queries",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "The name of the Explore query you'd like to filter by.",
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The property to sort results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "exclude",
        in: "query",
        required: false,
        schema: {
          description:
            "Leave out the queries you created (`owned`) or the queries others created (`shared`).",
          enum: ["owned", "shared"],
          type: "string",
        },
      },
      {
        name: "starred",
        in: "query",
        required: false,
        schema: {
          description:
            "Pass `1` to return only the queries you starred, in your starred order.",
          enum: ["1"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationExploreSavedQuery",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/explore/saved/",
    summary: "Create a New Explore Saved Query",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          agent: {
            description: "Agent names to filter conversations by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          crossEvents: {
            description: "Optional cross-event queries across event types.",
            items: {
              properties: {
                metric: {
                  allOf: [
                    {
                      properties: {
                        name: {
                          description: "The name of the metric.",
                          type: "string",
                        },
                        type: {
                          description: "The type of the metric.",
                          enum: [
                            "counter",
                            "gauge",
                            "distribution",
                            "histogram",
                          ],
                          type: "string",
                        },
                        unit: {
                          description:
                            "The unit of the metric (e.g., 'millisecond').",
                          nullable: true,
                          type: "string",
                        },
                      },
                      required: ["name", "type"],
                      type: "object",
                    },
                  ],
                  description:
                    "The metric configuration (only used when type is metrics).",
                  nullable: true,
                },
                query: {
                  description: "The search query for this cross-event entry.",
                  type: "string",
                },
                type: {
                  description: "The event type this cross-event query targets.",
                  enum: ["spans", "logs", "metrics"],
                  type: "string",
                },
              },
              required: ["query", "type"],
              type: "object",
            },
            maxItems: 2,
            nullable: true,
            type: "array",
          },
          dataset: {
            default: "spans",
            description: "The dataset you would like to query.",
            enum: [
              "spans",
              "logs",
              "segment_spans",
              "metrics",
              "replays",
              "ai_conversations",
            ],
            type: "string",
          },
          end: {
            description: "The saved end time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The name of environments to filter by.",
            items: { type: "string" },
            nullable: true,
            type: "array",
          },
          errorsOnly: {
            description: "Whether to only show conversations with errors.",
            nullable: true,
            type: "boolean",
          },
          interval: {
            description: "Resolution of the time series.",
            nullable: true,
            type: "string",
          },
          name: {
            description: "The user-defined saved query name.",
            maxLength: 255,
            type: "string",
          },
          projects: {
            description: "The saved projects filter for this query.",
            items: { type: "integer" },
            type: "array",
          },
          query: {
            description: "The Explore query definitions to save.",
            items: {
              properties: {
                aggregateField: {
                  description: "The visualizations to be plotted on the chart.",
                  items: {
                    properties: {
                      chartType: { type: "integer" },
                      groupBy: { type: "string" },
                      transformations: {
                        description:
                          "Ordered fill(...) and smooth(...) expressions.",
                        items: { type: "string" },
                        type: "array",
                      },
                      yAxes: { items: { type: "string" }, type: "array" },
                    },
                    type: "object",
                  },
                  nullable: true,
                  type: "array",
                },
                aggregateOrderby: {
                  description: "How to order the query results.",
                  nullable: true,
                  type: "string",
                },
                caseInsensitive: {
                  default: false,
                  description: "Whether the query should be case insensitive.",
                  type: "boolean",
                },
                fields: {
                  description:
                    "The fields that can be requested for the query.",
                  items: { type: "string" },
                  nullable: true,
                  type: "array",
                },
                groupby: {
                  description: "Columns to group results by.",
                  items: { type: "string" },
                  nullable: true,
                  type: "array",
                },
                metric: {
                  allOf: [
                    {
                      properties: {
                        name: {
                          description: "The name of the metric.",
                          type: "string",
                        },
                        type: {
                          description: "The type of the metric.",
                          enum: [
                            "counter",
                            "gauge",
                            "distribution",
                            "histogram",
                          ],
                          type: "string",
                        },
                        unit: {
                          description:
                            "The unit of the metric (e.g., 'millisecond').",
                          nullable: true,
                          type: "string",
                        },
                      },
                      required: ["name", "type"],
                      type: "object",
                    },
                  ],
                  description:
                    "The metric configuration (only used for metrics dataset).",
                  nullable: true,
                },
                mode: {
                  description: "The mode of the query.",
                  enum: ["samples", "aggregate"],
                  type: "string",
                },
                orderby: {
                  description: "How to order the query results.",
                  nullable: true,
                  type: "string",
                },
                query: {
                  description:
                    "Filters results by using [query syntax](/product/sentry-basics/search/).",
                  nullable: true,
                  type: "string",
                },
                visualize: {
                  description: "The visualizations to be plotted on the chart.",
                  items: {
                    properties: {
                      chartType: { type: "integer" },
                      transformations: {
                        description:
                          "Ordered fill(...) and smooth(...) expressions.",
                        items: { type: "string" },
                        type: "array",
                      },
                      yAxes: { items: { type: "string" }, type: "array" },
                    },
                    required: ["yAxes"],
                    type: "object",
                  },
                  nullable: true,
                  type: "array",
                },
              },
              required: ["mode"],
              type: "object",
            },
            minItems: 1,
            type: "array",
          },
          queryPriority: {
            description: "The query priority.",
            enum: ["normal", "faster", null],
            nullable: true,
            type: "string",
          },
          start: {
            description: "The saved start time for this saved query.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          statsPeriod: {
            description: "The saved time range period for this saved query.",
            nullable: true,
            type: "string",
          },
        },
        required: ["name", "query"],
        type: "object",
      },
    },
  },
  {
    id: "listOrganizationFlagLogs",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/flags/logs/",
    summary: "List an Organization's Flag Logs",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "flag",
        in: "query",
        required: false,
        schema: {
          description: "The name of a feature flag to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "provider",
        in: "query",
        required: false,
        schema: {
          description: "The flag provider to filter by.",
          items: {
            enum: [
              "flagpole",
              "generic",
              "launchdarkly",
              "statsig",
              "unknown",
              "unleash",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort results by.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "retrieveOrganizationFlagLog",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/flags/logs/{flag_log_id}/",
    summary: "Retrieve an Organization's Flag Log",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "flag_log_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the flag log entry you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueViews",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/group-search-views/",
    summary: "List Issue Views",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "createdBy",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to return issue views created by the current user or other members.",
          enum: ["me", "others"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: ["-visited"],
          description:
            "The fields used to sort issue views, in order of precedence.",
          items: {
            description: "* `popularity`",
            enum: [
              "popularity",
              "-popularity",
              "visited",
              "-visited",
              "name",
              "-name",
              "created",
              "-created",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "A case-insensitive search against issue view names and queries.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "createOrganizationIssueView",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/group-search-views/",
    summary: "Create an Issue View",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          environments: {
            description: "The environment names included in the view.",
            items: { type: "string" },
            type: "array",
          },
          name: { description: "The name of the issue view.", type: "string" },
          projects: {
            description: "The project IDs included in the view.",
            items: { type: "integer" },
            type: "array",
          },
          query: { description: "The issue search query.", type: "string" },
          querySort: {
            default: "date",
            description: "How to sort issues in the view.",
            enum: [
              "date",
              "new",
              "trends",
              "freq",
              "user",
              "inbox",
              "recommended",
            ],
            type: "string",
          },
          starred: {
            description: "Whether to star the issue view for the current user.",
            type: "boolean",
          },
          timeFilters: {
            allOf: [
              {
                properties: {
                  end: {
                    description:
                      "The end of the time range in ISO-8601 format.",
                    nullable: true,
                    type: "string",
                  },
                  period: {
                    description: "The relative time period, such as `14d`.",
                    nullable: true,
                    type: "string",
                  },
                  start: {
                    description:
                      "The start of the time range in ISO-8601 format.",
                    nullable: true,
                    type: "string",
                  },
                  utc: {
                    description: "Whether to interpret the time range as UTC.",
                    nullable: true,
                    type: "boolean",
                  },
                },
                type: "object",
              },
            ],
            description: "The time range for the view.",
          },
        },
        required: ["environments", "name", "projects", "query", "timeFilters"],
        type: "object",
      },
    },
  },
  {
    id: "listOrganizationIssueStats",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues-stats/",
    summary: "List Stats for an Organization's Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "groups",
        in: "query",
        required: true,
        schema: {
          description: "The IDs of the issues to return stats for, up to 100.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "groupStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The timeline on which stats for the groups should be presented.",
          enum: ["", "14d", "24h", "auto"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          default: "is:unresolved",
          description: "An optional search query for filtering issues.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Additional data to include in the response.",
          items: {
            enum: [
              "inbox",
              "integrationIssues",
              "latestEventHasAttachments",
              "owners",
              "sentryAppIssues",
              "sessions",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description: "Fields to remove from the response.",
          items: {
            enum: ["base", "filtered", "lifetime", "stats", "unhandled"],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssues",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/",
    summary: "List an Organization's Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "groupStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The timeline on which stats for the groups should be presented.",
          enum: ["", "14d", "24h", "auto"],
          type: "string",
        },
      },
      {
        name: "shortIdLookup",
        in: "query",
        required: false,
        schema: {
          description:
            "If this is set to `1` then the query will be parsed for issue short IDs.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          default: "is:unresolved",
          description: "An optional search query for filtering issues.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "date",
          description: "The sort order of the view.",
          enum: ["date", "freq", "new", "recommended", "trends", "user"],
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of issues to return.",
          type: "integer",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Additional data to include in the response.",
          items: {
            enum: [
              "inbox",
              "integrationIssues",
              "latestEventHasAttachments",
              "owners",
              "sentryAppIssues",
              "sessions",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description:
            "Fields to remove from the response to improve query performance.",
          items: {
            enum: ["base", "filtered", "lifetime", "stats", "unhandled"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateOrganizationIssues",
    method: "PUT",
    path: "/organizations/{organization_id_or_slug}/issues/",
    summary: "Bulk Mutate an Organization's Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The list of issue IDs to mutate.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          default: "is:unresolved",
          description: "An optional search query for filtering issues.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "date",
          description: "The sort order of the view.",
          enum: ["date", "freq", "new", "recommended", "trends", "user"],
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          assignedTo: {
            description:
              "The user or team that should be assigned to the issues.",
            type: "string",
          },
          discard: {
            description:
              "If true, discards the issues instead of updating them.",
            type: "boolean",
          },
          hasSeen: {
            description: "If true, marks the issue as seen by the requestor.",
            type: "boolean",
          },
          ignoreCount: {
            description:
              "Ignore the issue until it is seen this many more times.",
            minimum: 0,
            type: "integer",
          },
          ignoreDuration: {
            description: "Ignore the issue for this many minutes.",
            minimum: 0,
            type: "integer",
          },
          ignoreUserCount: {
            description:
              "Ignore the issue until it affects this many more users.",
            minimum: 0,
            type: "integer",
          },
          ignoreUserWindow: {
            description:
              "Window in minutes over which `ignoreUserCount` is measured.",
            maximum: 10080,
            minimum: 0,
            type: "integer",
          },
          ignoreWindow: {
            description:
              "Window in minutes over which `ignoreCount` is measured.",
            maximum: 10080,
            minimum: 0,
            type: "integer",
          },
          isBookmarked: {
            description: "If true, bookmarks the issue for the requestor.",
            type: "boolean",
          },
          isPublic: {
            description: "If true, publishes the issue.",
            type: "boolean",
          },
          isSubscribed: {
            description: "If true, subscribes the requestor to the issue.",
            type: "boolean",
          },
          merge: {
            description: "If true, merges the issues together.",
            type: "boolean",
          },
          priority: {
            description: "The priority that should be set for the issues",
            enum: ["low", "medium", "high"],
            type: "string",
          },
          snoozeDuration: {
            description: "Snooze the issue for this many minutes.",
            minimum: 0,
            nullable: true,
            type: "integer",
          },
          status: {
            description: "The new status for the issues.",
            enum: [
              "resolved",
              "unresolved",
              "ignored",
              "resolvedInNextRelease",
              "muted",
            ],
            type: "string",
          },
          statusDetails: {
            allOf: [
              {
                properties: {
                  ignoreCount: {
                    description:
                      "Ignore the issue until it has occurred this many times in `ignoreWindow` minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreDuration: {
                    description:
                      "Ignore the issue until for this many minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreUserCount: {
                    description:
                      "Ignore the issue until it has affected this many users in `ignoreUserWindow` minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreUserWindow: {
                    description:
                      "Ignore the issue until it has affected `ignoreUserCount` users in this many minutes.",
                    maximum: 10080,
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreWindow: {
                    description:
                      "Ignore the issue until it has occurred `ignoreCount` times in this many minutes.",
                    maximum: 10080,
                    minimum: 0,
                    type: "integer",
                  },
                  inCommit: {
                    allOf: [
                      {
                        properties: {
                          commit: {
                            description: "The SHA of the resolving commit.",
                            type: "string",
                          },
                          repository: {
                            description:
                              "The name of the repository (as it appears in Sentry).",
                            type: "string",
                          },
                        },
                        required: ["commit", "repository"],
                        type: "object",
                      },
                    ],
                    description:
                      "The commit data that the issue should use for resolution.",
                  },
                  inNextRelease: {
                    description:
                      "If true, marks the issue as resolved in the next release.",
                    type: "boolean",
                  },
                  inRelease: {
                    description:
                      "The version of the release that the issue should be resolved in.If set to `latest`, the latest release will be used.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "Additional details about the resolution.",
          },
          substatus: {
            description: "The new substatus of the issue.",
            enum: [
              "archived_until_escalating",
              "archived_until_condition_met",
              "archived_forever",
              "escalating",
              "ongoing",
              "regressed",
              "new",
              null,
            ],
            nullable: true,
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteOrganizationIssues",
    method: "DELETE",
    path: "/organizations/{organization_id_or_slug}/issues/",
    summary: "Bulk Remove an Organization's Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The list of issue IDs to be removed.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          default: "is:unresolved",
          description: "An optional search query for filtering issues.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "date",
          description: "The sort order of the view.",
          enum: ["date", "freq", "new", "recommended", "trends", "user"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationIssue",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/",
    summary: "Retrieve an Issue",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Additional data to include in the response.",
          items: {
            enum: [
              "forecast",
              "inbox",
              "integrationIssues",
              "latestEventHasAttachments",
              "owners",
              "sentryAppIssues",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description:
            "Fields to remove from the response to improve query performance.",
          items: { enum: ["release", "stats", "tags"], type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "updateOrganizationIssue",
    method: "PUT",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/",
    summary: "Update an Issue",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          assignedTo: {
            description:
              "The user or team that should be assigned to the issues.",
            type: "string",
          },
          discard: {
            description:
              "If true, discards the issues instead of updating them.",
            type: "boolean",
          },
          hasSeen: {
            description: "If true, marks the issue as seen by the requestor.",
            type: "boolean",
          },
          ignoreCount: {
            description:
              "Ignore the issue until it is seen this many more times.",
            minimum: 0,
            type: "integer",
          },
          ignoreDuration: {
            description: "Ignore the issue for this many minutes.",
            minimum: 0,
            type: "integer",
          },
          ignoreUserCount: {
            description:
              "Ignore the issue until it affects this many more users.",
            minimum: 0,
            type: "integer",
          },
          ignoreUserWindow: {
            description:
              "Window in minutes over which `ignoreUserCount` is measured.",
            maximum: 10080,
            minimum: 0,
            type: "integer",
          },
          ignoreWindow: {
            description:
              "Window in minutes over which `ignoreCount` is measured.",
            maximum: 10080,
            minimum: 0,
            type: "integer",
          },
          isBookmarked: {
            description: "If true, bookmarks the issue for the requestor.",
            type: "boolean",
          },
          isPublic: {
            description: "If true, publishes the issue.",
            type: "boolean",
          },
          isSubscribed: {
            description: "If true, subscribes the requestor to the issue.",
            type: "boolean",
          },
          merge: {
            description: "If true, merges the issues together.",
            type: "boolean",
          },
          priority: {
            description: "The priority that should be set for the issues",
            enum: ["low", "medium", "high"],
            type: "string",
          },
          snoozeDuration: {
            description: "Snooze the issue for this many minutes.",
            minimum: 0,
            nullable: true,
            type: "integer",
          },
          status: {
            description: "The new status for the issues.",
            enum: [
              "resolved",
              "unresolved",
              "ignored",
              "resolvedInNextRelease",
              "muted",
            ],
            type: "string",
          },
          statusDetails: {
            allOf: [
              {
                properties: {
                  ignoreCount: {
                    description:
                      "Ignore the issue until it has occurred this many times in `ignoreWindow` minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreDuration: {
                    description:
                      "Ignore the issue until for this many minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreUserCount: {
                    description:
                      "Ignore the issue until it has affected this many users in `ignoreUserWindow` minutes.",
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreUserWindow: {
                    description:
                      "Ignore the issue until it has affected `ignoreUserCount` users in this many minutes.",
                    maximum: 10080,
                    minimum: 0,
                    type: "integer",
                  },
                  ignoreWindow: {
                    description:
                      "Ignore the issue until it has occurred `ignoreCount` times in this many minutes.",
                    maximum: 10080,
                    minimum: 0,
                    type: "integer",
                  },
                  inCommit: {
                    allOf: [
                      {
                        properties: {
                          commit: {
                            description: "The SHA of the resolving commit.",
                            type: "string",
                          },
                          repository: {
                            description:
                              "The name of the repository (as it appears in Sentry).",
                            type: "string",
                          },
                        },
                        required: ["commit", "repository"],
                        type: "object",
                      },
                    ],
                    description:
                      "The commit data that the issue should use for resolution.",
                  },
                  inNextRelease: {
                    description:
                      "If true, marks the issue as resolved in the next release.",
                    type: "boolean",
                  },
                  inRelease: {
                    description:
                      "The version of the release that the issue should be resolved in.If set to `latest`, the latest release will be used.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "Additional details about the resolution.",
          },
          substatus: {
            description: "The new substatus of the issue.",
            enum: [
              "archived_until_escalating",
              "archived_until_condition_met",
              "archived_forever",
              "escalating",
              "ongoing",
              "regressed",
              "new",
              null,
            ],
            nullable: true,
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteOrganizationIssue",
    method: "DELETE",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/",
    summary: "Remove an Issue",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueActivities",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/activities/",
    summary: "List an Issue's Activity",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationIssueAutofixState",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/autofix/",
    summary: "Retrieve Seer Issue Fix State",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "llmFormat",
        in: "query",
        required: false,
        schema: {
          description:
            "If set, adds a `formatted` field to the response with the autofix rendered as the requested format for LLM consumption.",
          enum: ["json", "markdown", "xml"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "startOrganizationIssueAutofix",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/autofix/",
    summary: "Start Seer Issue Fix",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        description: "Serializer for the agent-based autofix requests.",
        properties: {
          insert_index: {
            description: "Block index to insert at.",
            type: "integer",
          },
          integration_id: {
            description: "Coding agent integration ID.",
            type: "integer",
          },
          provider: {
            description: "Coding agent provider (e.g., 'github_copilot').",
            type: "string",
          },
          referrer: {
            description:
              "Referrer identifying where the issue fix was triggered from.",
            type: "string",
          },
          repo_name: {
            description:
              "Optional repository name for which to create the pull request.",
            type: "string",
          },
          run_id: {
            description:
              "**Deprecated** in favor of sentry_run_id; retained for backward compatibility.",
            type: "integer",
          },
          sentry_run_id: {
            description: "Existing run's UUID to continue.",
            format: "uuid",
            type: "string",
          },
          step: {
            default: "root_cause",
            description: "Which autofix step to run.",
            enum: [
              "root_cause",
              "solution",
              "code_changes",
              "pr_iteration",
              "open_pr",
              "coding_agent_handoff",
            ],
            type: "string",
          },
          stopping_point: {
            description: "Where the issue fix process should stop.",
            enum: ["root_cause", "solution", "code_changes", "open_pr"],
            type: "string",
          },
          user_context: {
            description: "Optional user context to append to the step prompt.",
            maxLength: 10000,
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "listOrganizationIssueEvents",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/events/",
    summary: "List an Issue's Events",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "full",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Specify true to include the full event body, including the stacktrace, in the event payload.",
          type: "boolean",
        },
      },
      {
        name: "sample",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Return events in pseudo-random order.",
          type: "boolean",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "An optional search query for filtering events.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationIssueEvent",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/events/{event_id}/",
    summary: "Retrieve an Issue Event",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID of the event to retrieve, or 'latest', 'oldest', or 'recommended'.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description: "Parts of the response to skip computing.",
          items: { enum: ["adjacentEvents"], type: "string" },
          type: "array",
        },
      },
      {
        name: "llmFormat",
        in: "query",
        required: false,
        schema: {
          description:
            "If set, adds a `formatted` field to the response with the event rendered as the requested format for LLM consumption.",
          enum: ["json", "markdown", "xml"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueHashes",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/hashes/",
    summary: "List an Issue's Hashes",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "full",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Specify true to include the full event body, including the stacktrace, in the event payload.",
          type: "boolean",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueNotes",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/notes/",
    summary: "List an Issue's Comments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationIssueNote",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/notes/",
    summary: "Add a Comment to an Issue",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          mentions: {
            description:
              "Users and teams the comment mentions, as `user:<id>` or `team:<id>`.",
            items: { type: "string" },
            type: "array",
          },
          text: { description: "The comment, in Markdown.", type: "string" },
        },
        required: ["text"],
        type: "object",
      },
    },
  },
  {
    id: "getOrganizationIssueTag",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/tags/{key}/",
    summary: "Retrieve Tag Details",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "key",
        in: "path",
        required: true,
        schema: {
          description: "The tag key to look the values up for.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueTagValues",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/tags/{key}/values/",
    summary: "List a Tag's Values for an Issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "key",
        in: "path",
        required: true,
        schema: {
          description: "The tag key to look the values up for.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "Sort order of the resulting tag values.",
          enum: ["age", "count", "date", "id"],
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationIssueUserReports",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/issues/{issue_id}/user-feedback/",
    summary: "List an Issue's User Reports",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the issue you'd like to query.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "The name of an environment to list the user reports of.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationMembers",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/members/",
    summary: "List an Organization's Members",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Limit results to members matching the given query.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationMember",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/members/{member_id}/",
    summary: "Retrieve an Organization Member",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "member_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the organization member.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationMonitorStats",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/monitors-stats/",
    summary: "Retrieve Check-In Stats for an Organization's Monitors",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "monitor",
        in: "query",
        required: false,
        schema: {
          description:
            "The GUIDs of the monitors to return stats for, up to 20.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "since",
        in: "query",
        required: false,
        schema: {
          description:
            "Start of the time range, as a Unix timestamp in seconds.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "until",
        in: "query",
        required: false,
        schema: {
          description: "End of the time range, as a Unix timestamp in seconds.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "resolution",
        in: "query",
        required: false,
        schema: {
          description:
            "Size of each bucket, as a number followed by `s`, `m`, `h` or `d`, such as `30m`.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationMonitors",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/monitors/",
    summary: "Retrieve Monitors for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "owner",
        in: "query",
        required: false,
        schema: {
          description:
            "The owner of the monitor, in the format `user:id` or `team:id`.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationMonitor",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/monitors/{monitor_id_or_slug}/",
    summary: "Retrieve a Monitor",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "monitor_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the monitor.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationMonitorCheckins",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/monitors/{monitor_id_or_slug}/checkins/",
    summary: "Retrieve Check-Ins for a Monitor",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "monitor_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the monitor.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationOpenPeriods",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/open-periods/",
    summary: "List an Organization's Open Periods",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "detectorId",
        in: "query",
        required: false,
        schema: { description: "ID of the detector.", type: "string" },
      },
      {
        name: "groupId",
        in: "query",
        required: false,
        schema: { description: "ID of the issue group.", type: "string" },
      },
      {
        name: "eventId",
        in: "query",
        required: false,
        schema: {
          description: "ID of the event to filter open periods by.",
          type: "string",
        },
      },
      {
        name: "bucketSize",
        in: "query",
        required: false,
        schema: {
          description:
            "Seconds to subtract from each open period's start and end, such as the detector's time window, so they line up with the event bucket instead of the update.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationProfilingChunks",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/profiling/chunks/",
    summary: "Retrieve Profile Chunks for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: true,
        schema: {
          description: "The ID or slug of the project to fetch chunks for.",
          type: "string",
        },
      },
      {
        name: "profiler_id",
        in: "query",
        required: true,
        schema: {
          description: "The continuous-profiler ID to fetch chunks for.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationProfilingFlamegraph",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/profiling/flamegraph/",
    summary: "Retrieve a Flamegraph for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "fingerprint",
        in: "query",
        required: false,
        schema: {
          description: "A UInt32 function fingerprint.",
          format: "int64",
          maximum: 4294967295,
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "dataSource",
        in: "query",
        required: false,
        schema: {
          description: "Source dataset to build the flamegraph from.",
          enum: ["transactions", "profiles", "functions", "spans"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Sentry [search syntax](https://docs.sentry.io/concepts/search/) to filter the candidate profiles.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Optional expansions.",
          items: {
            description: "* `metrics`",
            enum: ["metrics"],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationProjects",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/projects/",
    summary: "List an Organization's Projects",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter projects by name or slug.",
          type: "string",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description: "Parts of the response to skip computing.",
          items: { enum: ["latestDeploys", "unusedFeatures"], type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationReleaseThresholdStatuses",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/release-threshold-statuses/",
    summary: "Retrieve Statuses of Release Thresholds (Alpha)",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: true,
        schema: {
          description:
            "The start of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: true,
        schema: {
          description:
            "The inclusive end of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "A list of environment names to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "projectSlug",
        in: "query",
        required: false,
        schema: {
          description: "A list of project slugs to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "release",
        in: "query",
        required: false,
        schema: {
          description: "A list of release versions to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description:
            "A list of project IDs or slugs to filter your results by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationReleases",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/",
    summary: "List an Organization's Releases",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return releases created at or after this time, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return releases created at or before this time, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Case-insensitive substring match against the release version.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "date",
          description: "The order to return releases in.",
          enum: [
            "adoption",
            "build",
            "crash_free_sessions",
            "crash_free_users",
            "date",
            "semver",
            "sessions",
            "sessions_24h",
            "users",
            "users_24h",
          ],
          type: "string",
        },
      },
      {
        name: "flatten",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to return one item per release and project instead of one item per release.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description: "Release statuses that you can filter by.",
          enum: ["archived", "open"],
          type: "string",
        },
      },
      {
        name: "health",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include release health in `projects[].healthData`, such as crash-free sessions and users, session and user counts, and adoption.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "adoptionStages",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include the adoption stage of the release in each project.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "summaryStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time used to query summary stats for the release, such as the crash-free rates and totals in `healthData`, but not adoption or the `*24h` totals.",
          enum: ["14d", "1d", "1h", "24h", "2d", "30d", "48h", "7d", "90d"],
          type: "string",
        },
      },
      {
        name: "healthStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to include the `healthData.stats` time series, keyed by this value.",
          enum: ["14d", "1d", "1h", "24h", "2d", "30d", "48h", "7d", "90d"],
          type: "string",
        },
      },
      {
        name: "healthStat",
        in: "query",
        required: false,
        schema: {
          default: "sessions",
          description:
            "Whether the time series in `healthData.stats` counts sessions or users.",
          enum: ["sessions", "users"],
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationRelease",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/releases/",
    summary: "Create a New Release for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          commits: {
            description: "An optional list of commit data to be associated.",
            items: {
              properties: {
                author_email: {
                  maxLength: 200,
                  nullable: true,
                  type: "string",
                },
                author_name: { maxLength: 128, nullable: true, type: "string" },
                id: { maxLength: 64, type: "string" },
                message: { nullable: true, type: "string" },
                patch_set: {
                  items: {
                    properties: {
                      path: { maxLength: 510, type: "string" },
                      type: { maxLength: 1, type: "string" },
                    },
                    required: ["path", "type"],
                    type: "object",
                  },
                  nullable: true,
                  type: "array",
                },
                repository: { maxLength: 64, nullable: true, type: "string" },
                timestamp: {
                  format: "date-time",
                  nullable: true,
                  type: "string",
                },
              },
              required: ["id"],
              type: "object",
            },
            type: "array",
          },
          dateReleased: {
            description:
              "An optional date that indicates when the release went live.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          headCommits: {
            description: "(Deprecated) Use `refs` instead.",
            items: {
              properties: {
                currentId: { maxLength: 64, type: "string" },
                previousId: { maxLength: 64, nullable: true, type: "string" },
                repository: { maxLength: 64, type: "string" },
              },
              required: ["currentId", "repository"],
              type: "object",
            },
            type: "array",
          },
          owner: {
            description:
              "The username of the user to set as the release owner.",
            type: "string",
          },
          projects: {
            description:
              "A list of project slugs that are involved in this release.",
            items: { type: "string" },
            type: "array",
          },
          ref: {
            description: "An optional commit reference.",
            maxLength: 200,
            nullable: true,
            type: "string",
          },
          refs: {
            description:
              "An optional list of commit references, one per repository, used to associate commits with the release.",
            items: {
              properties: {
                commit: { type: "string" },
                previousCommit: {
                  maxLength: 64,
                  nullable: true,
                  type: "string",
                },
                repository: { maxLength: 200, type: "string" },
              },
              required: ["commit", "repository"],
              type: "object",
            },
            type: "array",
          },
          status: { description: "The status of the release.", type: "string" },
          url: {
            description: "A URL that points to the release.",
            format: "uri",
            nullable: true,
            type: "string",
          },
          version: {
            description: "A version identifier for this release.",
            maxLength: 200,
            type: "string",
          },
        },
        required: ["projects", "version"],
        type: "object",
      },
    },
  },
  {
    id: "getOrganizationRelease",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/",
    summary: "Retrieve an Organization's Release",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "query",
        required: false,
        schema: { description: "Deprecated.", type: "string" },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          anyOf: [{ type: "integer" }, { type: "string" }],
          description: "The project ID or slug to filter by.",
        },
      },
      {
        name: "health",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include release health in `projects[].healthData`, such as crash-free sessions and users, session and user counts, and adoption.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "adoptionStages",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include the adoption stage of the release in each project.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "summaryStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time used to query summary stats for the release, such as the crash-free rates and totals in `healthData`, but not adoption or the `*24h` totals.",
          enum: ["14d", "1d", "1h", "24h", "2d", "30d", "48h", "7d", "90d"],
          type: "string",
        },
      },
      {
        name: "healthStatsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to include the `healthData.stats` time series, keyed by this value.",
          enum: ["14d", "1d", "1h", "24h", "2d", "30d", "48h", "7d", "90d"],
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field used to sort results by.",
          enum: ["date"],
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description: "Release statuses that you can filter by.",
          enum: ["archived", "open"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateOrganizationRelease",
    method: "PUT",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/",
    summary: "Update an Organization's Release",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          commits: {
            description: "An optional list of commit data to be associated.",
            items: {
              properties: {
                author_email: {
                  maxLength: 200,
                  nullable: true,
                  type: "string",
                },
                author_name: { maxLength: 128, nullable: true, type: "string" },
                id: { maxLength: 64, type: "string" },
                message: { nullable: true, type: "string" },
                patch_set: {
                  items: {
                    properties: {
                      path: { maxLength: 510, type: "string" },
                      type: { maxLength: 1, type: "string" },
                    },
                    required: ["path", "type"],
                    type: "object",
                  },
                  nullable: true,
                  type: "array",
                },
                repository: { maxLength: 64, nullable: true, type: "string" },
                timestamp: {
                  format: "date-time",
                  nullable: true,
                  type: "string",
                },
              },
              required: ["id"],
              type: "object",
            },
            type: "array",
          },
          dateReleased: {
            description:
              "An optional date that indicates when the release went live.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          headCommits: {
            description: "Deprecated, use `commits`.",
            items: {
              properties: {
                currentId: { maxLength: 64, type: "string" },
                previousId: { maxLength: 64, nullable: true, type: "string" },
                repository: { maxLength: 64, type: "string" },
              },
              required: ["currentId", "repository"],
              type: "object",
            },
            type: "array",
          },
          ref: {
            description: "An optional commit reference.",
            maxLength: 200,
            nullable: true,
            type: "string",
          },
          refs: {
            description:
              "An optional way to indicate the start and end commits for each repository included in a release.",
            items: {
              properties: {
                commit: { type: "string" },
                previousCommit: {
                  maxLength: 64,
                  nullable: true,
                  type: "string",
                },
                repository: { maxLength: 200, type: "string" },
              },
              required: ["commit", "repository"],
              type: "object",
            },
            type: "array",
          },
          status: { description: "The status of the release.", type: "string" },
          url: {
            description: "A URL that points to the release.",
            format: "uri",
            nullable: true,
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteOrganizationRelease",
    method: "DELETE",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/",
    summary: "Delete an Organization's Release",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationReleaseCommitfiles",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/commitfiles/",
    summary: "Retrieve Files Changed in a Release's Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the release belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationReleaseCommits",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/commits/",
    summary: "List an Organization Release's Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationReleaseDeploys",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/deploys/",
    summary: "List a Release's Deploys",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "createOrganizationReleaseDeploy",
    method: "POST",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/deploys/",
    summary: "Create a Deploy",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateFinished: {
            description:
              "An optional date that indicates when the deploy ended.",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          dateStarted: {
            description:
              "An optional date that indicates when the deploy started",
            format: "date-time",
            nullable: true,
            type: "string",
          },
          environment: {
            description: "The environment you're deploying to",
            maxLength: 64,
            type: "string",
          },
          name: {
            description: "The optional name of the deploy",
            maxLength: 64,
            nullable: true,
            type: "string",
          },
          projects: {
            description:
              "The optional list of project slugs to create a deploy within.",
            items: { type: "string" },
            type: "array",
          },
          url: {
            description: "The optional URL that points to the deploy",
            format: "uri",
            nullable: true,
            type: "string",
          },
        },
        required: ["environment"],
        type: "object",
      },
    },
  },
  {
    id: "getOrganizationPreviousReleaseWithCommits",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/releases/{version}/previous-with-commits/",
    summary: "Retrieve an Organization's Previous Release with Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getOrganizationReplayCount",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/replay-count/",
    summary: "Retrieve a Count of Replays for a Given Issue or Transaction",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: true,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "data_source",
        in: "query",
        required: true,
        schema: {
          description: "The data source to query replays from.",
          enum: ["errors", "search_issues", "spans"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "project_id_or_slug",
        in: "query",
        required: false,
        schema: {
          description: "The legacy project slug filter.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "returnIds",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "If true, return issue IDs rather than counts.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "listOrganizationReplaySelectors",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/replay-selectors/",
    summary: "List an Organization's Selectors",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The environment to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the range of the time series, relative to now.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the start of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.Use along with `end` instead of `statsPeriod`.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the inclusive end of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.Use along with `start` instead of `statsPeriod`.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "A list of project IDs or slugs to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "projectSlug",
        in: "query",
        required: false,
        schema: {
          description: "A list of project slugs to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationReplays",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/replays/",
    summary: "List an Organization's Replays",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the range of the time series, relative to now.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the start of the time series range as an explicit datetime, either in UTC",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the inclusive end of the time series range as an explicit datetime, either in",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: false,
        schema: {
          description:
            "Specifies a field that should be marshaled in the output.",
          items: {
            description: "* `activity`",
            enum: [
              "activity",
              "browser",
              "clicks",
              "count_dead_clicks",
              "count_errors",
              "count_infos",
              "count_rage_clicks",
              "count_segments",
              "count_urls",
              "count_warnings",
              "device",
              "dist",
              "duration",
              "environment",
              "error_ids",
              "finished_at",
              "has_viewed",
              "id",
              "is_archived",
              "os",
              "ota_updates",
              "platform",
              "project_id",
              "releases",
              "replay_type",
              "sdk",
              "segment_names",
              "started_at",
              "tags",
              "trace_ids",
              "urls",
              "user",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "A list of project IDs or slugs to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "projectSlug",
        in: "query",
        required: false,
        schema: {
          description: "A list of project slugs to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "A structured query string to filter the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "queryReferrer",
        in: "query",
        required: false,
        schema: {
          description: "Internal referrer identifier used for query tracing.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description: "The cursor parameter is used to paginate results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationReplay",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/replays/{replay_id}/",
    summary: "Retrieve a Replay Instance",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the range of the time series, relative to now.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the start of the time series range as an explicit datetime, either in UTC",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the inclusive end of the time series range as an explicit datetime, either in",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: false,
        schema: {
          description:
            "Specifies a field that should be marshaled in the output.",
          items: {
            description: "* `activity`",
            enum: [
              "activity",
              "browser",
              "clicks",
              "count_dead_clicks",
              "count_errors",
              "count_infos",
              "count_rage_clicks",
              "count_segments",
              "count_urls",
              "count_warnings",
              "device",
              "dist",
              "duration",
              "environment",
              "error_ids",
              "finished_at",
              "has_viewed",
              "id",
              "is_archived",
              "os",
              "ota_updates",
              "platform",
              "project_id",
              "releases",
              "replay_type",
              "sdk",
              "segment_names",
              "started_at",
              "tags",
              "trace_ids",
              "urls",
              "user",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "A list of project IDs or slugs to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "projectSlug",
        in: "query",
        required: false,
        schema: {
          description: "A list of project slugs to filter your results by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "A structured query string to filter the output by.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "queryReferrer",
        in: "query",
        required: false,
        schema: {
          description: "Internal referrer identifier used for query tracing.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description: "The cursor parameter is used to paginate results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationRepos",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/repos/",
    summary: "List an Organization's Repositories",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: { description: "Filter repositories by name.", type: "string" },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description: "Filter repositories by status.",
          enum: ["active", "deleted"],
          type: "string",
        },
      },
      {
        name: "integration_id",
        in: "query",
        required: false,
        schema: {
          description: "Filter repositories by integration ID.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "Optional repository fields to expand: `settings`, or `projects` for the projects linked to each repository that you can access.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description:
            "The maximum number of repositories to return per page (1–100).",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listOrganizationRepoCommits",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/repos/{repo_id}/commits/",
    summary: "List a Repository's Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "repo_id",
        in: "path",
        required: true,
        schema: { description: "The repository ID.", type: "string" },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationSessions",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/sessions/",
    summary: "Retrieve Release Health Session Statistics",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: true,
        schema: {
          description: "The list of fields to query.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "The number of groups to return per request.",
          type: "integer",
        },
      },
      {
        name: "interval",
        in: "query",
        required: false,
        schema: {
          description:
            "Resolution of the time series, given in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "groupBy",
        in: "query",
        required: false,
        schema: {
          description: "The list of properties to group by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "orderBy",
        in: "query",
        required: false,
        schema: {
          description:
            "An optional field to order by, which must be one of the fields provided in `field`.",
          type: "string",
        },
      },
      {
        name: "includeTotals",
        in: "query",
        required: false,
        schema: {
          description: "Specify `0` to exclude totals from the response.",
          type: "integer",
        },
      },
      {
        name: "includeSeries",
        in: "query",
        required: false,
        schema: {
          description: "Specify `0` to exclude series from the response.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationSharedIssue",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/shared/issues/{share_id}/",
    summary: "Retrieve a Shared Issue",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "share_id",
        in: "path",
        required: true,
        schema: {
          description: "The share ID of the issue, from its public share link.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "resolveOrganizationShortId",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/shortids/{issue_id}/",
    summary: "Resolve a Short ID",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: {
          description: "The short ID of the issue to resolve.",
          type: "string",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description:
            "Fields to remove from the response to improve query performance.",
          items: {
            enum: ["base", "filtered", "lifetime", "stats", "unhandled"],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getOrganizationStatsSummary",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/stats-summary/",
    summary: "Retrieve an Organization's Events Count by Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "field",
        in: "query",
        required: true,
        schema: {
          description:
            "the `sum(quantity)` field is bytes for attachments, and all others the 'event' count for those types of events.",
          enum: ["sum(quantity)", "sum(times_seen)"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the range of the time series, relative to now.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "interval",
        in: "query",
        required: false,
        schema: {
          description:
            "This is the resolution of the time series, given in the same format as `statsPeriod`.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the start of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the inclusive end of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the projects to filter by.",
          items: {},
          type: "array",
        },
      },
      {
        name: "category",
        in: "query",
        required: false,
        schema: {
          description:
            "If filtering by attachments, you cannot filter by any other category due to quantity values becoming nonsensical (combining bytes and event counts).",
          enum: ["error", "transaction", "attachment", "replays", "profiles"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "outcome",
        in: "query",
        required: false,
        schema: {
          description:
            "See https://docs.sentry.io/product/stats/ for more information on outcome statuses.",
          enum: [
            "accepted",
            "filtered",
            "rate_limited",
            "invalid",
            "abuse",
            "client_discard",
            "cardinality_limited",
          ],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "reason",
        in: "query",
        required: false,
        schema: {
          description:
            "The reason field will contain why an event was filtered/dropped.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          description: "Download the API response in as a csv file",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "listOrganizationStatsV2",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/stats_v2/",
    summary: "Retrieve Event Counts for an Organization (v2)",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "groupBy",
        in: "query",
        required: true,
        schema: {
          description:
            "can pass multiple groupBy parameters to group by multiple, e.g.",
          items: {
            description: "* `outcome`",
            enum: ["outcome", "category", "reason", "project"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "field",
        in: "query",
        required: true,
        schema: {
          description:
            "the `sum(quantity)` field is bytes for attachments, and all others the 'event' count for those types of events.",
          enum: ["sum(quantity)", "sum(times_seen)"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the range of the time series, relative to now.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "interval",
        in: "query",
        required: false,
        schema: {
          description:
            "This is the resolution of the time series, given in the same format as `statsPeriod`.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the start of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "This defines the inclusive end of the time series range as an explicit datetime, either in UTC ISO8601 or epoch seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the projects to filter by.",
          items: {},
          type: "array",
        },
      },
      {
        name: "category",
        in: "query",
        required: false,
        schema: {
          description: "Filter by data category.",
          enum: [
            "error",
            "transaction",
            "attachment",
            "replay",
            "profile",
            "profile_duration",
            "profile_duration_ui",
            "profile_chunk",
            "profile_chunk_ui",
            "monitor",
          ],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "outcome",
        in: "query",
        required: false,
        schema: {
          description:
            "See https://docs.sentry.io/product/stats/ for more information on outcome statuses.",
          enum: [
            "accepted",
            "filtered",
            "rate_limited",
            "invalid",
            "abuse",
            "client_discard",
            "cardinality_limited",
          ],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "reason",
        in: "query",
        required: false,
        schema: {
          description:
            "The reason field will contain why an event was filtered/dropped.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationTags",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/tags/",
    summary: "List an Organization's Tags",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: false,
        schema: {
          description: "The dataset to query.",
          enum: ["discover", "events", "replays", "search_issues"],
          type: "string",
        },
      },
      {
        name: "use_cache",
        in: "query",
        required: false,
        schema: {
          description: 'Set to `"1"` to enable caching for the tag key query.',
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "useFlagsBackend",
        in: "query",
        required: false,
        schema: {
          description: 'Set to `"1"` to query feature flags instead of tags.',
          enum: ["0", "1"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationTeams",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/teams/",
    summary: "List an Organization's Teams",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "detailed",
        in: "query",
        required: false,
        schema: {
          description:
            'Specify `"0"` to return team details that do not include projects.',
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Filter teams by name or slug.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationTraceItemAttributes",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace-items/attributes/",
    summary: "List Trace Item Attributes",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "dataset",
        in: "query",
        required: false,
        schema: {
          description: "The trace item dataset to list attributes for.",
          enum: [
            "logs",
            "preprod",
            "processing_errors",
            "spans",
            "tracemetrics",
          ],
          type: "string",
        },
      },
      {
        name: "itemType",
        in: "query",
        required: false,
        schema: {
          description: "Deprecated alias of `dataset`.",
          enum: [
            "logs",
            "preprod",
            "processing_errors",
            "spans",
            "tracemetrics",
          ],
          type: "string",
        },
      },
      {
        name: "attributeType",
        in: "query",
        required: false,
        schema: {
          description: "Filter to attributes of one or more types.",
          items: {
            enum: ["array", "boolean", "number", "string"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "substringMatch",
        in: "query",
        required: false,
        schema: {
          description:
            "Restrict results to attribute names containing this substring (case-sensitive).",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Sentry [search syntax](https://docs.sentry.io/concepts/search/) to filter trace items before computing attributes.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description:
            "**Experimental:** This parameter is under active development and may change.",
          items: { enum: ["context"], type: "string" },
          type: "array",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationTraceMetrics",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace-items/metrics/",
    summary: "List an Organization's Trace Metrics",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Search query to filter metrics, using the same syntax as the metrics dataset.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description:
            "Response field to sort by, prefixed with `-` for descending.",
          enum: [
            "-count",
            "-lastSeen",
            "-name",
            "-type",
            "-unit",
            "count",
            "lastSeen",
            "name",
            "type",
            "unit",
          ],
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Optional fields to expand.",
          items: { enum: ["context"], type: "string" },
          type: "array",
        },
      },
      {
        name: "contextOnly",
        in: "query",
        required: false,
        schema: {
          description:
            "Return only metrics that have authored context, and include that context in the response.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "listOrganizationTraceItemsStats",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace-items/stats/",
    summary: "Retrieve Trace Item Statistics",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "statsType",
        in: "query",
        required: true,
        schema: {
          description:
            "The statistics to compute over the matching trace items.",
          items: {
            description: "* `attributeDistributions`",
            enum: ["attributeDistributions"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Sentry [search syntax](https://docs.sentry.io/concepts/search/) to filter trace items before computing statistics.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "substringMatch",
        in: "query",
        required: false,
        schema: {
          description:
            "Restrict results to attribute names containing this substring (case-sensitive).",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "traceItemsLimit",
        in: "query",
        required: false,
        schema: {
          default: 1000,
          description:
            "Maximum number of trace items to sample when computing statistics.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "itemType",
        in: "query",
        required: false,
        schema: {
          default: "spans",
          description: "The trace item dataset to compute statistics for.",
          enum: ["spans", "occurrences"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationTraceLogs",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace-logs/",
    summary: "List Logs for Traces or a Replay",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "traceId",
        in: "query",
        required: false,
        schema: {
          description: "The 32-character ID of a trace to list logs for.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "replayId",
        in: "query",
        required: false,
        schema: {
          description: "The 32-character ID of a replay to list logs for.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Additional [search query](https://docs.sentry.io/concepts/search/) to filter the logs.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "Columns to sort by, prefixed with `-` for descending.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "timestamp",
        in: "query",
        required: false,
        schema: {
          description: "An ISO 8601 timestamp of an event in the trace.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "The number of logs to return per page, up to 9999.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationTraceMeta",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace-meta/{trace_id}/",
    summary: "Retrieve Trace Metadata",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID of the trace, a 32-character hexadecimal string.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "timestamp",
        in: "query",
        required: false,
        schema: {
          description:
            "The timestamp of an event in the trace, as an ISO 8601 string or Unix timestamp in",
          type: "string",
        },
      },
      {
        name: "include_uptime",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include uptime check counts in the response.",
          enum: ["0", "1"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationTrace",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/trace/{trace_id}/",
    summary: "Retrieve a Trace",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID of the trace, a 32-character hexadecimal string.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "referrer",
        in: "query",
        required: false,
        schema: {
          description: "Internal referrer identifier used for query tracing.",
          type: "string",
        },
      },
      {
        name: "timestamp",
        in: "query",
        required: false,
        schema: {
          description:
            "The timestamp of an event in the trace, as an ISO 8601 string or Unix timestamp in",
          type: "string",
        },
      },
      {
        name: "errorId",
        in: "query",
        required: false,
        schema: {
          description:
            "A 32-character hexadecimal event ID to bias the trace results toward including.",
          type: "string",
        },
      },
      {
        name: "additional_attributes",
        in: "query",
        required: false,
        schema: {
          description: "Additional span attributes to include on each event.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "include_uptime",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include uptime check results in the trace.",
          enum: ["0", "1"],
          type: "string",
        },
      },
      {
        name: "include_links",
        in: "query",
        required: false,
        schema: {
          description:
            "Set to `1` to include each span's links to spans in other traces, such as the server render behind a cached page.",
          enum: ["0", "1"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationUptimeStats",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/uptime-stats/",
    summary: "Retrieve Check Stats for an Organization's Uptime Monitors",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "uptimeDetectorId",
        in: "query",
        required: true,
        schema: {
          description:
            "The IDs of the uptime monitors to return stats for, up to 100.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "since",
        in: "query",
        required: false,
        schema: {
          description:
            "Start of the time range, as a Unix timestamp in seconds.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "until",
        in: "query",
        required: false,
        schema: {
          description: "End of the time range, as a Unix timestamp in seconds.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "resolution",
        in: "query",
        required: false,
        schema: {
          description:
            "Size of each bucket, as a number followed by `s`, `m`, `h` or `d`.",
          type: "string",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listOrganizationUserTeams",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/user-teams/",
    summary: "List a User's Teams for an Organization",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listOrganizationWorkflows",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/workflows/",
    summary: "Fetch Alerts",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          description: "The field to sort results by.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "An optional search query for filtering alerts.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "The ID of the alert you'd like to query.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "detector",
        in: "query",
        required: false,
        schema: {
          description:
            "The IDs of monitors connected to the alerts you'd like to query.",
          items: { type: "integer" },
          type: "array",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "The type of workflow you'd like to query.",
          items: { enum: ["alert"], type: "string" },
          type: "array",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "The IDs or slugs of projects to filter by.",
          items: { anyOf: [{ type: "integer" }, { type: "string" }] },
          type: "array",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getOrganizationWorkflow",
    method: "GET",
    path: "/organizations/{organization_id_or_slug}/workflows/{workflow_id}/",
    summary: "Fetch an Alert",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "workflow_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the alert you'd like to query.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getProject",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/",
    summary: "Retrieve a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectCodeOwners",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/codeowners/",
    summary: "List a Project's CODEOWNERS Configurations",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "Optional fields to expand.",
          items: { enum: ["codeMapping", "ownershipSyntax"], type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "retrieveProjectCodeOwners",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/codeowners/{codeowners_id}/",
    summary: "Retrieve a Project's CODEOWNERS Configuration",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "codeowners_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the CODEOWNERS configuration.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectEnvironments",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/environments/",
    summary: "List a Project's Environments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "visibility",
        in: "query",
        required: false,
        schema: {
          default: "visible",
          description: "The visibility of the environments to filter by.",
          enum: ["all", "hidden", "visible"],
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateProjectEnvironments",
    method: "PUT",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/environments/",
    summary: "Bulk Update Project Environments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          environmentNames: {
            description: "List of environment names to update.",
            items: { type: "string" },
            maxItems: 1000,
            type: "array",
          },
          isHidden: {
            description:
              "Specify `true` to hide or `false` to show the specified environments.",
            type: "boolean",
          },
        },
        required: ["environmentNames", "isHidden"],
        type: "object",
      },
    },
  },
  {
    id: "getProjectEnvironment",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/environments/{environment}/",
    summary: "Retrieve a Project Environment",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "path",
        required: true,
        schema: { description: "The name of the environment.", type: "string" },
      },
    ],
  },
  {
    id: "updateProjectEnvironment",
    method: "PUT",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/environments/{environment}/",
    summary: "Update a Project Environment",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "path",
        required: true,
        schema: { description: "The name of the environment.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          isHidden: {
            description:
              "Specify `true` to make the environment visible or `false` to make the environment hidden.",
            type: "boolean",
          },
        },
        required: ["isHidden"],
        type: "object",
      },
    },
  },
  {
    id: "listProjectEvents",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/",
    summary: "List a Project's Error Events",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "full",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Specify true to include the full event body, including the stacktrace, in the event payload.",
          type: "boolean",
        },
      },
      {
        name: "sample",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Return events in pseudo-random order.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "getProjectEvent",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/{event_id}/",
    summary: "Retrieve an Event for a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the event.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "statsPeriodStart",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period starts, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "statsPeriodEnd",
        in: "query",
        required: false,
        schema: {
          description:
            "How long ago the query period ends, in the same format as `statsPeriod`.",
          type: "string",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description: "Parts of the response to skip computing.",
          items: { enum: ["adjacentEvents"], type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "listProjectEventAttachments",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/{event_id}/attachments/",
    summary: "List an Event's Attachments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the event.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter the attachments by name (substring match) or by attachment kind.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectEventAttachment",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/{event_id}/attachments/{attachment_id}/",
    summary: "Retrieve an Event Attachment",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the event.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "attachment_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The numeric ID of the attachment, as returned from the attachments list endpoint.",
          type: "string",
        },
      },
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          description:
            "If this parameter is present, the response will be a binary file download instead of JSON metadata.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectEventCommitters",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/{event_id}/committers/",
    summary: "List an Event's Suspect Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: { description: "The event ID to look up.", type: "string" },
      },
    ],
  },
  {
    id: "getProjectEventSourceMapDebug",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/events/{event_id}/source-map-debug/",
    summary: "Get Debug Information Related to Source Maps for a Given Event",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the event.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectFilters",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/filters/",
    summary: "List a Project's Data Filters",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectIssues",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/issues/",
    summary: "List a Project's Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the issues belong to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the issues belong to.",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            'An optional stat period (can be one of `"24h"`, `"14d"`, and `""`), defaults to "24h" if not provided.',
          type: "string",
        },
      },
      {
        name: "shortIdLookup",
        in: "query",
        required: false,
        schema: {
          description:
            "If this is set to `1` then short IDs are looked up by this function as well.",
          enum: ["1", "0"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "An optional Sentry structured search query.",
          type: "string",
        },
      },
      {
        name: "hashes",
        in: "query",
        required: false,
        schema: {
          description: "A list of hashes of groups to return.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "date",
          description: "The sort order of the issues.",
          enum: ["date", "new", "trends", "freq", "user", "recommended"],
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of issues to return.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "updateProjectIssues",
    method: "PUT",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/issues/",
    summary: "Bulk Mutate a List of Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the issues belong to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the issues belong to.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "A list of IDs of the issues to be mutated.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "An optional Sentry structured search query that selects the issues to update when `id` is not provided.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          assignedTo: {
            description:
              "The actor ID (or username) of the user or team that should be assigned to this issue.",
            type: "string",
          },
          hasSeen: {
            description:
              "In case this API call is invoked with a user context this allows changing of the flag that indicates if the user has seen the event.",
            type: "boolean",
          },
          ignoreDuration: {
            description: "The number of minutes to ignore this issue.",
            type: "integer",
          },
          isBookmarked: {
            description:
              "In case this API call is invoked with a user context this allows changing of the bookmark flag.",
            type: "boolean",
          },
          isPublic: {
            description: "Sets the issue to public or private.",
            type: "boolean",
          },
          merge: {
            description: "Allows to merge or unmerge different issues.",
            type: "boolean",
          },
          status: {
            description: "The new status for the issues.",
            type: "string",
          },
          statusDetails: {
            description: "Additional details about the resolution.",
            properties: {
              ignoreCount: { type: "integer" },
              ignoreDuration: { type: "integer" },
              ignoreUserCount: { type: "integer" },
              ignoreUserWindow: { type: "integer" },
              ignoreWindow: { type: "integer" },
              inCommit: { type: "string" },
              inNextRelease: { type: "boolean" },
              inRelease: { type: "string" },
            },
            type: "object",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteProjectIssues",
    method: "DELETE",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/issues/",
    summary: "Bulk Remove a List of Issues",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the issues belong to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the issues belong to.",
          type: "string",
        },
      },
      {
        name: "id",
        in: "query",
        required: false,
        schema: {
          description: "A list of IDs of the issues to be removed.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "An optional Sentry structured search query that selects the issues to remove when `id` is not provided.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectMembers",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/members/",
    summary: "List a Project's Organization Members",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectMonitor",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/monitors/{monitor_id_or_slug}/",
    summary: "Retrieve a Monitor for a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "monitor_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the monitor.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectMonitorCheckins",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/monitors/{monitor_id_or_slug}/checkins/",
    summary: "Retrieve Check-Ins for a Monitor by Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "monitor_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the monitor.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectOwnership",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/ownership/",
    summary: "Retrieve Ownership Configuration for a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectProfilingProfile",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/profiling/profiles/{profile_id}/",
    summary: "Retrieve a Profile",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "profile_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the profile.", type: "string" },
      },
    ],
  },
  {
    id: "listProjectReleases",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/releases/",
    summary: "List a Project's Releases",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Case-insensitive substring match against the release version.",
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getProjectReleaseSetupCompletion",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/releases/completion/",
    summary: "Retrieve a Project's Release Setup Progress",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectReleaseCommits",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/releases/{version}/commits/",
    summary: "List a Project Release's Commits",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "path",
        required: true,
        schema: {
          description: "The version identifier of the release",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "deleteProjectReplay",
    method: "DELETE",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/replays/{replay_id}/",
    summary: "Delete a Replay Instance",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectReplayClicks",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/replays/{replay_id}/clicks/",
    summary: "List Clicked Nodes",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description: "The name of environments to filter by.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters results by using [query syntax](/product/sentry-basics/search/).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectReplayRecordingSegments",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/replays/{replay_id}/recording-segments/",
    summary: "List Recording Segments",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of rows to return in the result.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getProjectReplayRecordingSegment",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/replays/{replay_id}/recording-segments/{segment_id}/",
    summary: "Retrieve a Recording Segment",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
      {
        name: "segment_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the segment you'd like to retrieve.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "listProjectReplayViewedBy",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/replays/{replay_id}/viewed-by/",
    summary: "List Users Who Have Viewed a Replay",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "replay_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the replay you'd like to retrieve.",
          pattern: "^[0-9a-f]{32}$",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectRepositories",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/repo/",
    summary: "List Repositories Linked to a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "includeMappingCount",
        in: "query",
        required: false,
        schema: {
          description:
            "When set to `1`, each row includes a `mappingCount` field with the number of code path mappings for that repository.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectStats",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/stats/",
    summary: "Retrieve Event Counts for a Project",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "stat",
        in: "query",
        required: false,
        schema: {
          description: "The name of the stat to query.",
          enum: ["blacklisted", "generated", "received", "rejected"],
          type: "string",
        },
      },
      {
        name: "since",
        in: "query",
        required: false,
        schema: {
          description:
            "A UNIX timestamp (in seconds) that sets the start of the query range.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "until",
        in: "query",
        required: false,
        schema: {
          description:
            "A UNIX timestamp (in seconds) that sets the end of the query range.",
          format: "double",
          type: "number",
        },
      },
      {
        name: "resolution",
        in: "query",
        required: false,
        schema: {
          description: "An explicit time series resolution.",
          enum: ["10s", "1d", "1h"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectTagValues",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/tags/{key}/values/",
    summary: "List a Tag's Values",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the organization.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project.",
          type: "string",
        },
      },
      {
        name: "key",
        in: "path",
        required: true,
        schema: { description: "The tag key to look up.", type: "string" },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectTeams",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/teams/",
    summary: "List a Project's Teams",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "retrieveProjectTraceItem",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/trace-items/{item_id}/",
    summary: "Retrieve a Trace Item",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "item_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The hexadecimal ID of the item: the 16-character span ID for a span, or the 32-character item ID for other item types",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "query",
        required: true,
        schema: {
          description: "The 32-character ID of the trace the item belongs to",
          type: "string",
        },
      },
      {
        name: "item_type",
        in: "query",
        required: true,
        schema: {
          description: "The type of the item",
          enum: [
            "attachments",
            "logs",
            "occurrences",
            "preprod",
            "processing_errors",
            "profile_functions",
            "spans",
            "tracemetrics",
            "uptime_results",
          ],
          type: "string",
        },
      },
      {
        name: "routing_hint",
        in: "query",
        required: false,
        schema: {
          description:
            "The opaque `meta.routingHint` of the events response that contained the item.",
          type: "string",
        },
      },
      {
        name: "timestamp",
        in: "query",
        required: false,
        schema: {
          description:
            "When the item happened, as an ISO 8601 timestamp or Unix seconds.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "statsPeriod",
        in: "query",
        required: false,
        schema: {
          description:
            "The period of time for the query, will override the start & end parameters, a number followed by one of:",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The start of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "end",
        in: "query",
        required: false,
        schema: {
          description:
            "The end of the period of time for the query, expected in ISO-8601 format.",
          format: "date-time",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listProjectUserFeedback",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/user-feedback/",
    summary: "List a Project's User Feedback",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "createProjectUserFeedback",
    method: "POST",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/user-feedback/",
    summary: "Submit User Feedback",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          comments: {
            description: "Comments supplied by user.",
            maxLength: 4096,
            type: "string",
          },
          email: {
            description: "User's email address.",
            format: "email",
            maxLength: 75,
            type: "string",
          },
          event_id: {
            description: "The event ID.",
            maxLength: 32,
            type: "string",
          },
          name: { description: "User's name.", maxLength: 128, type: "string" },
        },
        required: ["comments", "email", "event_id", "name"],
        type: "object",
      },
    },
  },
  {
    id: "listProjectUsers",
    method: "GET",
    path: "/projects/{organization_id_or_slug}/{project_id_or_slug}/users/",
    summary: "List a Project's Users",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the project the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "Limit results to users matching the given query.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "getTeam",
    method: "GET",
    path: "/teams/{organization_id_or_slug}/{team_id_or_slug}/",
    summary: "Retrieve a Team",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "team_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the team the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "expand",
        in: "query",
        required: false,
        schema: {
          description: "List of strings to opt in to additional data.",
          type: "string",
        },
      },
      {
        name: "collapse",
        in: "query",
        required: false,
        schema: {
          description: "List of strings to opt out of certain pieces of data.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "listTeamMembers",
    method: "GET",
    path: "/teams/{organization_id_or_slug}/{team_id_or_slug}/members/",
    summary: "List a Team's Members",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "team_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the team the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listTeamProjects",
    method: "GET",
    path: "/teams/{organization_id_or_slug}/{team_id_or_slug}/projects/",
    summary: "List a Team's Projects",
    parameters: [
      {
        name: "organization_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID or slug of the organization the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "team_id_or_slug",
        in: "path",
        required: true,
        schema: {
          description: "The ID or slug of the team the resource belongs to.",
          type: "string",
        },
      },
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          description:
            "A pointer to the last object fetched and its sort order; used to retrieve the next or previous results.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "listUptimeCheckerIps",
    method: "GET",
    path: "/uptime-ips/",
    summary: "List Uptime Checker IP Addresses",
    parameters: [],
  },
  {
    id: "retrieveUserDetails",
    method: "GET",
    path: "/users/{user_id}/",
    summary: "Retrieve a User's Details",
    parameters: [
      {
        name: "user_id",
        in: "path",
        required: true,
        schema: {
          description:
            "The ID of the user, or `me` for the authenticated user.",
          type: "string",
        },
      },
    ],
  },
];
