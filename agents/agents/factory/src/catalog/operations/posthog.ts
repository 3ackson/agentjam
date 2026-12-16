import type { ApiOperation } from "@agentjam/lib-harness";

export const POSTHOG_OPERATIONS: ApiOperation[] = [
  {
    id: "alerts_list",
    method: "GET",
    path: "/api/projects/{project_id}/alerts/",
    summary: "alerts_list",
    parameters: [
      {
        name: "created_by",
        in: "query",
        required: false,
        schema: { description: "Optional.", format: "uuid", type: "string" },
      },
      {
        name: "has_detector",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "boolean" },
      },
      {
        name: "insight_id",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "integer" },
      },
      {
        name: "insight_tag",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "string" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "string" },
      },
    ],
  },
  {
    id: "alerts_pagerduty_availability_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/alerts/pagerduty_availability/",
    summary:
      "Whether a new alert with these settings could open PagerDuty incidents once it is created.",
    parameters: [
      {
        name: "calculation_interval",
        in: "query",
        required: true,
        schema: {
          description: "How often the new alert is checked.",
          enum: [
            "real_time",
            "every_15_minutes",
            "hourly",
            "daily",
            "weekly",
            "monthly",
          ],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "investigation_agent_enabled",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether the new alert runs the investigation agent.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "alerts_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/alerts/{id}/",
    summary: "alerts_retrieve",
    parameters: [
      {
        name: "checks_date_from",
        in: "query",
        required: false,
        schema: {
          description:
            "Relative date string for the start of the check history window (e.g.",
          type: "string",
        },
      },
      {
        name: "checks_date_to",
        in: "query",
        required: false,
        schema: {
          description:
            "Relative date string for the end of the check history window (e.g.",
          type: "string",
        },
      },
      {
        name: "checks_limit",
        in: "query",
        required: false,
        schema: {
          description:
            "Maximum number of check results to return (default 5, max 500).",
          type: "integer",
        },
      },
      {
        name: "checks_offset",
        in: "query",
        required: false,
        schema: {
          description: "Number of newest checks to skip (0-based).",
          type: "integer",
        },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "alerts_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/alerts/{id}/",
    summary: "alerts_destroy",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "alerts_take_ownership_create",
    method: "POST",
    path: "/api/projects/{project_id}/alerts/{id}/take_ownership/",
    summary: "Take ownership of this alert and enable it.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          user_uuid: {
            description: "New owner's user UUID.",
            format: "uuid",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "alerts_test_delivery_create",
    method: "POST",
    path: "/api/projects/{project_id}/alerts/{id}/test-delivery/",
    summary:
      "Send a synthetic test notification to subscribed users and every active destination on this alert.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "annotations_list",
    method: "GET",
    path: "/api/projects/{project_id}/annotations/",
    summary: "Create, Read, Update and Delete annotations.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: { description: "A search term.", type: "string" },
      },
    ],
  },
  {
    id: "annotations_create",
    method: "POST",
    path: "/api/projects/{project_id}/annotations/",
    summary: "Create, Read, Update and Delete annotations.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          content: {
            description:
              "Annotation text shown on charts to describe the change, release, or incident.",
            maxLength: 8192,
            type: ["string", "null"],
          },
          creation_type: {
            allOf: [
              {
                description: "* `USR` - user",
                enum: ["USR", "GIT"],
                type: "string",
              },
            ],
            description: "Who created this annotation.",
          },
          dashboard_id: {
            description: "Optional dashboard ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          dashboard_item: {
            description: "Optional insight ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          date_marker: {
            description: "When this annotation happened (ISO 8601 timestamp).",
            format: "date-time",
            type: ["string", "null"],
          },
          deleted: { description: "Soft-delete flag.", type: "boolean" },
          emoji: {
            description:
              "Optional emoji shown in place of the default badge when this annotation is surfaced on a chart.",
            maxLength: 16,
            type: ["string", "null"],
          },
          hidden_in_user_interface: {
            description:
              "When true, the annotation is hidden from the PostHog UI (charts and the annotations list) but still readable over the API and MCP.",
            type: ["boolean", "null"],
          },
          scope: {
            allOf: [
              {
                description: "* `dashboard_item` - insight",
                enum: [
                  "dashboard_item",
                  "dashboard",
                  "project",
                  "organization",
                  "recording",
                ],
                type: "string",
              },
            ],
            description:
              "Annotation visibility scope: `project`, `organization`, `dashboard`, or `dashboard_item`.",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "annotations_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/annotations/{id}/",
    summary: "Create, Read, Update and Delete annotations.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this annotation.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "annotations_update",
    method: "PUT",
    path: "/api/projects/{project_id}/annotations/{id}/",
    summary: "Create, Read, Update and Delete annotations.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this annotation.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          content: {
            description:
              "Annotation text shown on charts to describe the change, release, or incident.",
            maxLength: 8192,
            type: ["string", "null"],
          },
          creation_type: {
            allOf: [
              {
                description: "* `USR` - user",
                enum: ["USR", "GIT"],
                type: "string",
              },
            ],
            description: "Who created this annotation.",
          },
          dashboard_id: {
            description: "Optional dashboard ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          dashboard_item: {
            description: "Optional insight ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          date_marker: {
            description: "When this annotation happened (ISO 8601 timestamp).",
            format: "date-time",
            type: ["string", "null"],
          },
          deleted: { description: "Soft-delete flag.", type: "boolean" },
          emoji: {
            description:
              "Optional emoji shown in place of the default badge when this annotation is surfaced on a chart.",
            maxLength: 16,
            type: ["string", "null"],
          },
          hidden_in_user_interface: {
            description:
              "When true, the annotation is hidden from the PostHog UI (charts and the annotations list) but still readable over the API and MCP.",
            type: ["boolean", "null"],
          },
          scope: {
            allOf: [
              {
                description: "* `dashboard_item` - insight",
                enum: [
                  "dashboard_item",
                  "dashboard",
                  "project",
                  "organization",
                  "recording",
                ],
                type: "string",
              },
            ],
            description:
              "Annotation visibility scope: `project`, `organization`, `dashboard`, or `dashboard_item`.",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "annotations_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/annotations/{id}/",
    summary: "Create, Read, Update and Delete annotations.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this annotation.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          content: {
            description:
              "Annotation text shown on charts to describe the change, release, or incident.",
            maxLength: 8192,
            type: ["string", "null"],
          },
          creation_type: {
            allOf: [
              {
                description: "* `USR` - user",
                enum: ["USR", "GIT"],
                type: "string",
              },
            ],
            description: "Who created this annotation.",
          },
          dashboard_id: {
            description: "Optional dashboard ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          dashboard_item: {
            description: "Optional insight ID to attach this annotation to.",
            type: ["integer", "null"],
          },
          date_marker: {
            description: "When this annotation happened (ISO 8601 timestamp).",
            format: "date-time",
            type: ["string", "null"],
          },
          deleted: { description: "Soft-delete flag.", type: "boolean" },
          emoji: {
            description:
              "Optional emoji shown in place of the default badge when this annotation is surfaced on a chart.",
            maxLength: 16,
            type: ["string", "null"],
          },
          hidden_in_user_interface: {
            description:
              "When true, the annotation is hidden from the PostHog UI (charts and the annotations list) but still readable over the API and MCP.",
            type: ["boolean", "null"],
          },
          scope: {
            allOf: [
              {
                description: "* `dashboard_item` - insight",
                enum: [
                  "dashboard_item",
                  "dashboard",
                  "project",
                  "organization",
                  "recording",
                ],
                type: "string",
              },
            ],
            description:
              "Annotation visibility scope: `project`, `organization`, `dashboard`, or `dashboard_item`.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "annotations_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/annotations/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this annotation.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_dependencies_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/dependencies/",
    summary:
      "Caller to callee edges over the whole window, including inferred dependencies.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "service",
        in: "query",
        required: false,
        schema: {
          description:
            "Only edges where this service is the caller or the callee.",
          maxLength: 400,
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_deployments_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/deployments/",
    summary:
      "One service's versions in an environment and window, each compared with the one before.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "service",
        in: "query",
        required: true,
        schema: {
          description: "The service to list versions for.",
          maxLength: 400,
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_endpoint_time_spent_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/endpoint_time_spent/",
    summary:
      "Where one endpoint's request time goes, by service and inferred dependency.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "endpoint",
        in: "query",
        required: true,
        schema: {
          description: "The endpoint label, as listed by apm/endpoints.",
          maxLength: 2000,
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "service",
        in: "query",
        required: true,
        schema: {
          description: "The service that handles the endpoint.",
          maxLength: 400,
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_endpoints_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/endpoints/",
    summary: "One health row per service and entry span name, worst first.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "service",
        in: "query",
        required: false,
        schema: {
          description: "Only list the endpoints of this service.",
          maxLength: 400,
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_service_map_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/service_map/",
    summary: "Service-to-service call edges in an environment and window.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_services_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/services/",
    summary:
      "One health row per service in an environment and window, worst first.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "environment",
        in: "query",
        required: false,
        schema: {
          description:
            "Environment to list, as resolved from span resource attributes.",
          maxLength: 200,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "apm_usage_list",
    method: "GET",
    path: "/api/projects/{project_id}/apm/usage/",
    summary:
      "How much each service sends across logs, traces, and metrics in a window.",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the window, ISO 8601.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "dashboards_list",
    method: "GET",
    path: "/api/projects/{project_id}/dashboards/",
    summary: "dashboards_list",
    parameters: [
      {
        name: "created_by",
        in: "query",
        required: false,
        schema: { description: "Optional.", format: "uuid", type: "string" },
      },
      {
        name: "exclude_generated",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "boolean" },
      },
      {
        name: "folder",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "string" },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "ordering",
        in: "query",
        required: false,
        schema: {
          description: "Optional.",
          enum: ["-last_viewed_at"],
          type: "string",
        },
      },
      {
        name: "pinned",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "boolean" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "string" },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: { description: "Optional.", type: "string" },
      },
    ],
  },
  {
    id: "dashboards_create",
    method: "POST",
    path: "/api/projects/{project_id}/dashboards/",
    summary: "dashboards_create",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        description: "Serializer mixin that handles tags for objects.",
        properties: {
          _create_in_folder: { type: "string" },
          breakdown_colors: {
            description:
              "Colors pinned to specific breakdown values across the dashboard's tiles.",
            items: {
              properties: {
                breakdownProperty: {
                  description:
                    "Breakdown property the color is scoped to, so the color applies only to tiles that break down by that property.",
                  type: ["string", "null"],
                },
                breakdownType: {
                  description:
                    "Breakdown type the value came from, such as `event`, `person`, `session`, or `cohort`.",
                  type: ["string", "null"],
                },
                breakdownValue: {
                  description:
                    "The breakdown value this color applies to, as it appears in the chart legend.",
                  type: "string",
                },
                colorToken: {
                  description:
                    "Palette slot to color the value with, as `preset-1` upwards.",
                  pattern: "^preset-[1-9][0-9]*$",
                  type: ["string", "null"],
                },
                source: {
                  description:
                    "`manual` for a color a person picked, `auto` for one the dashboard assigned.",
                  oneOf: [
                    {
                      description: "* `auto` - auto",
                      enum: ["auto", "manual"],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
              },
              required: ["breakdownValue", "colorToken"],
              type: "object",
            },
            type: ["array", "null"],
          },
          data_color_theme_id: {
            description: "ID of the color theme used for chart visualizations.",
            type: ["integer", "null"],
          },
          delete_insights: {
            default: false,
            description:
              "When deleting, also delete insights that are only on this dashboard.",
            type: "boolean",
          },
          deleted: { type: "boolean" },
          description: { type: "string" },
          grid_spacing: {
            allOf: [
              {
                description: "* `tight` - tight",
                enum: ["tight", "condensed", "standard", "relaxed", "wide"],
                type: "string",
              },
            ],
            description: "Named tile density preset.",
          },
          group_display: {
            allOf: [
              {
                description: "* `sections` - sections",
                enum: ["sections", "tabs"],
                type: "string",
              },
            ],
            description: "How tile groups show.",
          },
          group_titles: {
            additionalProperties: { maxLength: 200, type: "string" },
            description: "Deprecated: use groups.",
            type: ["object", "null"],
          },
          groups: {
            additionalProperties: {
              properties: {
                collapsed: {
                  description: "Whether the group starts closed.",
                  type: "boolean",
                },
                color: {
                  description: "Color of a dot before the group heading.",
                  oneOf: [
                    {
                      description: "* `blue` - Blue",
                      enum: [
                        "blue",
                        "purple",
                        "green",
                        "yellow",
                        "orange",
                        "red",
                      ],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
                title: {
                  description: "Heading for the group.",
                  maxLength: 200,
                  type: "string",
                },
              },
              type: "object",
            },
            description:
              "Settings for tile groups, keyed by the tiles' group_key.",
            type: ["object", "null"],
          },
          last_refresh: { format: "date-time", type: ["string", "null"] },
          layout_compaction: {
            allOf: [
              {
                description: "* `vertical` - vertical",
                enum: ["vertical", "horizontal", "stable"],
                type: "string",
              },
            ],
            description: "How tiles rearrange after a move or resize.",
          },
          name: { maxLength: 400, type: ["string", "null"] },
          pinned: { type: "boolean" },
          quick_filter_ids: {
            description:
              "List of quick filter IDs associated with this dashboard",
            items: { type: "string" },
            type: ["array", "null"],
          },
          tags: { items: {}, type: "array" },
          use_dashboard: {
            description: "ID of an existing dashboard to duplicate.",
            type: ["integer", "null"],
          },
          use_template: {
            description:
              "Template key to create the dashboard from a predefined template.",
            type: "string",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "dashboards_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/dashboards/{id}/",
    summary: "dashboards_retrieve",
    parameters: [
      {
        name: "filters_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard filters for this request only (not persisted).",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "omit_tile_results",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, return the layout and tile metadata without each insight tile's result, to be read separately through stream_query_results with cached_first.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "variables_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard variables for this request only (not persisted).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "dashboards_update",
    method: "PUT",
    path: "/api/projects/{project_id}/dashboards/{id}/",
    summary: "dashboards_update",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        description: "Serializer mixin that handles tags for objects.",
        properties: {
          _create_in_folder: { type: "string" },
          breakdown_colors: {
            description:
              "Colors pinned to specific breakdown values across the dashboard's tiles.",
            items: {
              properties: {
                breakdownProperty: {
                  description:
                    "Breakdown property the color is scoped to, so the color applies only to tiles that break down by that property.",
                  type: ["string", "null"],
                },
                breakdownType: {
                  description:
                    "Breakdown type the value came from, such as `event`, `person`, `session`, or `cohort`.",
                  type: ["string", "null"],
                },
                breakdownValue: {
                  description:
                    "The breakdown value this color applies to, as it appears in the chart legend.",
                  type: "string",
                },
                colorToken: {
                  description:
                    "Palette slot to color the value with, as `preset-1` upwards.",
                  pattern: "^preset-[1-9][0-9]*$",
                  type: ["string", "null"],
                },
                source: {
                  description:
                    "`manual` for a color a person picked, `auto` for one the dashboard assigned.",
                  oneOf: [
                    {
                      description: "* `auto` - auto",
                      enum: ["auto", "manual"],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
              },
              required: ["breakdownValue", "colorToken"],
              type: "object",
            },
            type: ["array", "null"],
          },
          data_color_theme_id: {
            description: "ID of the color theme used for chart visualizations.",
            type: ["integer", "null"],
          },
          delete_insights: {
            default: false,
            description:
              "When deleting, also delete insights that are only on this dashboard.",
            type: "boolean",
          },
          deleted: { type: "boolean" },
          description: { type: "string" },
          grid_spacing: {
            allOf: [
              {
                description: "* `tight` - tight",
                enum: ["tight", "condensed", "standard", "relaxed", "wide"],
                type: "string",
              },
            ],
            description: "Named tile density preset.",
          },
          group_display: {
            allOf: [
              {
                description: "* `sections` - sections",
                enum: ["sections", "tabs"],
                type: "string",
              },
            ],
            description: "How tile groups show.",
          },
          group_titles: {
            additionalProperties: { maxLength: 200, type: "string" },
            description: "Deprecated: use groups.",
            type: ["object", "null"],
          },
          groups: {
            additionalProperties: {
              properties: {
                collapsed: {
                  description: "Whether the group starts closed.",
                  type: "boolean",
                },
                color: {
                  description: "Color of a dot before the group heading.",
                  oneOf: [
                    {
                      description: "* `blue` - Blue",
                      enum: [
                        "blue",
                        "purple",
                        "green",
                        "yellow",
                        "orange",
                        "red",
                      ],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
                title: {
                  description: "Heading for the group.",
                  maxLength: 200,
                  type: "string",
                },
              },
              type: "object",
            },
            description:
              "Settings for tile groups, keyed by the tiles' group_key.",
            type: ["object", "null"],
          },
          last_refresh: { format: "date-time", type: ["string", "null"] },
          layout_compaction: {
            allOf: [
              {
                description: "* `vertical` - vertical",
                enum: ["vertical", "horizontal", "stable"],
                type: "string",
              },
            ],
            description: "How tiles rearrange after a move or resize.",
          },
          name: { maxLength: 400, type: ["string", "null"] },
          pinned: { type: "boolean" },
          quick_filter_ids: {
            description:
              "List of quick filter IDs associated with this dashboard",
            items: { type: "string" },
            type: ["array", "null"],
          },
          tags: { items: {}, type: "array" },
          use_dashboard: {
            description: "ID of an existing dashboard to duplicate.",
            type: ["integer", "null"],
          },
          use_template: {
            description:
              "Template key to create the dashboard from a predefined template.",
            type: "string",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "dashboards_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/dashboards/{id}/",
    summary: "dashboards_partial_update",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        description: "OpenAPI-only PATCH body for dashboards (agents/MCP).",
        properties: {
          breakdown_colors: {
            description:
              "Colors pinned to specific breakdown values across the dashboard's tiles.",
            items: {
              properties: {
                breakdownProperty: {
                  description:
                    "Breakdown property the color is scoped to, so the color applies only to tiles that break down by that property.",
                  type: ["string", "null"],
                },
                breakdownType: {
                  description:
                    "Breakdown type the value came from, such as `event`, `person`, `session`, or `cohort`.",
                  type: ["string", "null"],
                },
                breakdownValue: {
                  description:
                    "The breakdown value this color applies to, as it appears in the chart legend.",
                  type: "string",
                },
                colorToken: {
                  description:
                    "Palette slot to color the value with, as `preset-1` upwards.",
                  pattern: "^preset-[1-9][0-9]*$",
                  type: ["string", "null"],
                },
                source: {
                  description:
                    "`manual` for a color a person picked, `auto` for one the dashboard assigned.",
                  oneOf: [
                    {
                      description: "* `auto` - auto",
                      enum: ["auto", "manual"],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
              },
              required: ["breakdownValue", "colorToken"],
              type: "object",
            },
            type: ["array", "null"],
          },
          data_color_theme_id: {
            description: "ID of the color theme used for chart visualizations.",
            type: ["integer", "null"],
          },
          delete_insights: {
            default: false,
            description:
              "When deleting, also delete insights that are only on this dashboard.",
            type: "boolean",
          },
          description: { type: "string" },
          filters: {
            allOf: [
              {
                description:
                  "OpenAPI-only shape for a dashboard's filters object (agents/MCP).",
                properties: {
                  breakdown_filter: {
                    description:
                      "Dashboard-level breakdown applied to every tile that supports one, replacing the tile's own breakdown.",
                    oneOf: [
                      {
                        additionalProperties: false,
                        properties: {
                          breakdown: {
                            anyOf: [
                              { type: "string" },
                              {
                                items: {
                                  anyOf: [
                                    { type: "string" },
                                    { type: "integer" },
                                  ],
                                },
                                type: "array",
                              },
                              { type: "integer" },
                              { type: "null" },
                            ],
                            default: null,
                          },
                          breakdown_group_type_index: {
                            anyOf: [{ type: "integer" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_hide_other_aggregation: {
                            anyOf: [{ type: "boolean" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_histogram_bin_count: {
                            anyOf: [{ type: "integer" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_limit: {
                            anyOf: [{ type: "integer" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_normalize_url: {
                            anyOf: [{ type: "boolean" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_path_cleaning: {
                            anyOf: [{ type: "boolean" }, { type: "null" }],
                            default: null,
                          },
                          breakdown_type: {
                            anyOf: [
                              {
                                enum: [
                                  "cohort",
                                  "person",
                                  "event",
                                  "event_metadata",
                                  "element",
                                  "group",
                                  "session",
                                  "hogql",
                                  "data_warehouse",
                                  "data_warehouse_person_property",
                                  "revenue_analytics",
                                ],
                                type: "string",
                              },
                              { type: "null" },
                            ],
                            default: "event",
                          },
                          breakdowns: {
                            anyOf: [
                              {
                                items: {
                                  additionalProperties: false,
                                  properties: {
                                    group_type_index: {
                                      anyOf: [
                                        { type: "integer" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    histogram_bin_count: {
                                      anyOf: [
                                        { type: "integer" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    normalize_url: {
                                      anyOf: [
                                        { type: "boolean" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    property: {
                                      anyOf: [
                                        { type: "string" },
                                        { type: "integer" },
                                      ],
                                    },
                                    type: {
                                      anyOf: [
                                        {
                                          enum: [
                                            "person",
                                            "event",
                                            "event_metadata",
                                            "element",
                                            "group",
                                            "session",
                                            "hogql",
                                            "cohort",
                                            "revenue_analytics",
                                            "data_warehouse",
                                            "data_warehouse_person_property",
                                          ],
                                          type: "string",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                  },
                                  required: ["property"],
                                  type: "object",
                                },
                                maxItems: 3,
                                type: "array",
                              },
                              { type: "null" },
                            ],
                            default: null,
                          },
                        },
                        type: "object",
                      },
                      { type: "null" },
                    ],
                  },
                  compareFilter: {
                    description:
                      "Period comparison forced onto every tile that supports one.",
                    oneOf: [
                      {
                        additionalProperties: false,
                        properties: {
                          compare: {
                            anyOf: [{ type: "boolean" }, { type: "null" }],
                            default: false,
                            description:
                              "Whether to compare the current date range to a previous date range.",
                          },
                          compare_to: {
                            anyOf: [{ type: "string" }, { type: "null" }],
                            default: null,
                            description: "The date range to compare to.",
                          },
                        },
                        type: "object",
                      },
                      { type: "null" },
                    ],
                  },
                  date_from: {
                    description:
                      "Dashboard-level start of the date range, e.g.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "Dashboard-level end of the date range, e.g.",
                    type: ["string", "null"],
                  },
                  filterTestAccounts: {
                    description:
                      "True forces test accounts out of every tile, false forces them in, null keeps each tile's setting.",
                    type: ["boolean", "null"],
                  },
                  interval: {
                    description:
                      "Time granularity forced onto every tile that supports one.",
                    oneOf: [
                      {
                        description: "* `second` - second",
                        enum: [
                          "second",
                          "minute",
                          "hour",
                          "day",
                          "week",
                          "month",
                          "quarter",
                          "year",
                        ],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  properties: {
                    description:
                      "Dashboard-level property filters applied to every tile (PostHog property filter group).",
                  },
                },
                type: "object",
              },
            ],
            description:
              "Dashboard-level filters (date range, properties, breakdown, interval, comparison) applied across all tiles as the source of truth.",
          },
          grid_spacing: {
            allOf: [
              {
                description: "* `tight` - tight",
                enum: ["tight", "condensed", "standard", "relaxed", "wide"],
                type: "string",
              },
            ],
            description: "Named tile density preset.",
          },
          group_display: {
            allOf: [
              {
                description: "* `sections` - sections",
                enum: ["sections", "tabs"],
                type: "string",
              },
            ],
            description: "How tile groups show.",
          },
          group_titles: {
            additionalProperties: { maxLength: 200, type: "string" },
            description: "Deprecated: use groups.",
            type: ["object", "null"],
          },
          groups: {
            additionalProperties: {
              properties: {
                collapsed: {
                  description: "Whether the group starts closed.",
                  type: "boolean",
                },
                color: {
                  description: "Color of a dot before the group heading.",
                  oneOf: [
                    {
                      description: "* `blue` - Blue",
                      enum: [
                        "blue",
                        "purple",
                        "green",
                        "yellow",
                        "orange",
                        "red",
                      ],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
                title: {
                  description: "Heading for the group.",
                  maxLength: 200,
                  type: "string",
                },
              },
              type: "object",
            },
            description:
              "Settings for tile groups, keyed by the tiles' group_key.",
            type: ["object", "null"],
          },
          layout_compaction: {
            allOf: [
              {
                description: "* `vertical` - vertical",
                enum: ["vertical", "horizontal", "stable"],
                type: "string",
              },
            ],
            description: "How tiles rearrange after a move or resize.",
          },
          name: { maxLength: 400, type: ["string", "null"] },
          pinned: { type: "boolean" },
          quick_filter_ids: {
            description:
              "List of quick filter IDs associated with this dashboard.",
            items: { type: "string" },
            type: ["array", "null"],
          },
          tags: { items: { type: "string" }, type: "array" },
          tiles: {
            description:
              "Dashboard tiles to update, each identified by its tile id.",
            items: {
              properties: {
                badge: {
                  description: "Badge on the tile.",
                  oneOf: [
                    {
                      description: "* `winner` - Winner",
                      enum: ["winner", "cheeky-hog"],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
                color: {
                  description:
                    "Accent color of an insight tile, shown as a strip before its title.",
                  oneOf: [
                    {
                      description: "* `black` - Black",
                      enum: ["black", "blue", "green", "purple"],
                      type: "string",
                    },
                    { type: "null" },
                  ],
                },
                group_key: {
                  description:
                    "Key that puts this tile in a group with the other tiles that have the same key on this dashboard.",
                  maxLength: 100,
                  type: ["string", "null"],
                },
                id: {
                  description: "Dashboard tile ID to update.",
                  type: "integer",
                },
                layouts: {
                  allOf: [
                    {
                      properties: {
                        sm: {
                          allOf: [
                            {
                              properties: {
                                h: {
                                  description: "Height in grid rows.",
                                  minimum: 1,
                                  type: "integer",
                                },
                                w: {
                                  description: "Width in grid columns.",
                                  maximum: 12,
                                  minimum: 1,
                                  type: "integer",
                                },
                                x: {
                                  description:
                                    "Column position in the dashboard grid (0-indexed).",
                                  maximum: 11,
                                  minimum: 0,
                                  type: "integer",
                                },
                                y: {
                                  description:
                                    "Row position in the dashboard grid (0-indexed).",
                                  minimum: 0,
                                  type: "integer",
                                },
                              },
                              required: ["h", "w", "x", "y"],
                              type: "object",
                            },
                          ],
                          description:
                            "Layout for the standard (desktop) breakpoint.",
                        },
                        xs: {
                          allOf: [
                            {
                              properties: {
                                h: {
                                  description: "Height in grid rows.",
                                  minimum: 1,
                                  type: "integer",
                                },
                                w: {
                                  description: "Width in grid columns.",
                                  maximum: 12,
                                  minimum: 1,
                                  type: "integer",
                                },
                                x: {
                                  description:
                                    "Column position in the dashboard grid (0-indexed).",
                                  maximum: 11,
                                  minimum: 0,
                                  type: "integer",
                                },
                                y: {
                                  description:
                                    "Row position in the dashboard grid (0-indexed).",
                                  minimum: 0,
                                  type: "integer",
                                },
                              },
                              required: ["h", "w", "x", "y"],
                              type: "object",
                            },
                          ],
                          description:
                            "Layout for the small (mobile) breakpoint, on a 1-column grid.",
                        },
                      },
                      required: ["sm"],
                      type: "object",
                    },
                  ],
                  description: "Grid position and size per breakpoint.",
                },
                show_description: {
                  description:
                    "Whether to show the tile's description underneath its title on the dashboard.",
                  type: "boolean",
                },
                widget: {
                  allOf: [
                    {
                      properties: {
                        config: {
                          allOf: [
                            {
                              oneOf: [
                                {
                                  additionalProperties: false,
                                  properties: {
                                    notebookShortId: {
                                      anyOf: [
                                        {
                                          maxLength: 128,
                                          minLength: 1,
                                          type: "string",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description: "Source notebook short ID.",
                                    },
                                    snapshotId: {
                                      anyOf: [
                                        { format: "uuid", type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Immutable notebook widget snapshot.",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                    },
                                    eventName: {
                                      anyOf: [
                                        { minLength: 1, type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Limit the feed to a single event name.",
                                    },
                                    filterTestAccounts: {
                                      anyOf: [
                                        { type: "boolean" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    limit: {
                                      default: 25,
                                      description:
                                        "Maximum number of events to return.",
                                      maximum: 50,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    properties: {
                                      anyOf: [
                                        {
                                          items: {},
                                          maxItems: 20,
                                          type: "array",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Event and person property filters, matching Activity > Explore events.",
                                    },
                                    widgetFilters: {
                                      anyOf: [
                                        {
                                          additionalProperties: {},
                                          type: "object",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    assignee: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                      description:
                                        "Filter by assignee ({type: user|role, id}).",
                                    },
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                    },
                                    filterTestAccounts: {
                                      anyOf: [
                                        { type: "boolean" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    limit: {
                                      default: 10,
                                      description:
                                        "Maximum number of issues to return.",
                                      maximum: 25,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    orderBy: {},
                                    orderDirection: {
                                      default: "DESC",
                                      description:
                                        "Sort direction for orderBy.",
                                      enum: ["ASC", "DESC"],
                                      type: "string",
                                    },
                                    status: {
                                      default: "active",
                                      description: "Issue status filter.",
                                      enum: [
                                        "archived",
                                        "active",
                                        "resolved",
                                        "pending_release",
                                        "suppressed",
                                        "all",
                                      ],
                                      type: "string",
                                    },
                                    widgetFilters: {
                                      anyOf: [
                                        {
                                          additionalProperties: {},
                                          type: "object",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    collectionId: {
                                      anyOf: [
                                        { type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "short_id of a session replay collection to scope the widget to its pinned recordings.",
                                    },
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                    },
                                    filterTestAccounts: {
                                      anyOf: [
                                        { type: "boolean" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                    limit: {
                                      default: 10,
                                      description:
                                        "Maximum number of recordings to return.",
                                      maximum: 25,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    orderBy: {
                                      default: "start_time",
                                      description: "Recording ranking column.",
                                      enum: [
                                        "start_time",
                                        "activity_score",
                                        "recording_duration",
                                        "duration",
                                        "click_count",
                                        "console_error_count",
                                      ],
                                      type: "string",
                                    },
                                    orderDirection: {
                                      default: "DESC",
                                      description:
                                        "Sort direction for orderBy.",
                                      enum: ["ASC", "DESC"],
                                      type: "string",
                                    },
                                    savedFilterId: {
                                      anyOf: [
                                        { type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "short_id of a saved session replay filter to refine the recordings shown.",
                                    },
                                    widgetFilters: {
                                      anyOf: [
                                        {
                                          additionalProperties: {},
                                          type: "object",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    createdBy: {
                                      anyOf: [
                                        { type: "integer" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Filter by creator (user id).",
                                    },
                                    limit: {
                                      default: 10,
                                      description:
                                        "Maximum number of experiments to return.",
                                      maximum: 25,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    orderBy: {
                                      default: "created_at",
                                      description:
                                        "Experiment list sort column.",
                                      enum: [
                                        "created_at",
                                        "name",
                                        "start_date",
                                      ],
                                      type: "string",
                                    },
                                    orderDirection: {
                                      default: "DESC",
                                      description:
                                        "Sort direction for orderBy.",
                                      enum: ["ASC", "DESC"],
                                      type: "string",
                                    },
                                    status: {
                                      default: "all",
                                      description: "Experiment status filter.",
                                      enum: [
                                        "draft",
                                        "running",
                                        "paused",
                                        "exposure_frozen",
                                        "stopped",
                                        "all",
                                      ],
                                      type: "string",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    experimentId: {
                                      anyOf: [
                                        { type: "integer" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Experiment to show results for.",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                      description:
                                        "Null or omitted means all time (the survey's full lifetime).",
                                    },
                                    limit: {
                                      default: 10,
                                      description:
                                        "Maximum number of recent responses to return.",
                                      maximum: 25,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    surveyId: {
                                      anyOf: [
                                        { type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Survey to show performance stats and recent responses for.",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                    },
                                    limit: {
                                      default: 50,
                                      description:
                                        "Maximum number of log lines to return.",
                                      maximum: 100,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    orderBy: {
                                      default: "latest",
                                      description:
                                        "Sort by newest (latest) or oldest (earliest) first.",
                                      enum: ["latest", "earliest"],
                                      type: "string",
                                    },
                                    savedViewId: {
                                      anyOf: [
                                        { type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "short_id of a saved logs view to use as the source.",
                                    },
                                    serviceNames: {
                                      description:
                                        "Only show logs from these services.",
                                      items: { type: "string" },
                                      type: "array",
                                    },
                                    severityLevels: {
                                      description:
                                        "Only show logs at these severity levels.",
                                      items: {
                                        enum: [
                                          "trace",
                                          "debug",
                                          "info",
                                          "warn",
                                          "error",
                                          "fatal",
                                        ],
                                        type: "string",
                                      },
                                      type: "array",
                                    },
                                    timezone: {
                                      default: "UTC",
                                      description:
                                        "Render log timestamps in UTC or in each viewer's local timezone.",
                                      enum: ["UTC", "local"],
                                      type: "string",
                                    },
                                    wrapLines: {
                                      default: false,
                                      description:
                                        "Wrap long log lines instead of truncating them to a single row.",
                                      type: "boolean",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    assignees: {
                                      description:
                                        "Only show tickets assigned to these users or roles.",
                                      items: {
                                        anyOf: [
                                          {
                                            enum: ["me", "unassigned"],
                                            type: "string",
                                          },
                                          {},
                                        ],
                                      },
                                      maxItems: 100,
                                      type: "array",
                                    },
                                    channel: {
                                      default: "all",
                                      description: "Ticket channel filter.",
                                      enum: [
                                        "widget",
                                        "email",
                                        "slack",
                                        "teams",
                                        "github",
                                        "all",
                                      ],
                                      type: "string",
                                    },
                                    limit: {
                                      default: 10,
                                      description:
                                        "Maximum number of tickets to return.",
                                      maximum: 25,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    priorities: {
                                      description:
                                        "Only show tickets with these priorities.",
                                      items: {
                                        enum: [
                                          "low",
                                          "medium",
                                          "high",
                                          "critical",
                                        ],
                                        type: "string",
                                      },
                                      type: "array",
                                    },
                                    savedViewId: {
                                      anyOf: [
                                        { maxLength: 12, type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "short_id of a saved Support view to use as the source.",
                                    },
                                    search: {
                                      default: "",
                                      description:
                                        "Search requester name or email, ticket subject, message text, or ticket number.",
                                      maxLength: 200,
                                      type: "string",
                                    },
                                    status: {
                                      default: "all",
                                      description: "Ticket status filter.",
                                      enum: [
                                        "new",
                                        "open",
                                        "pending",
                                        "on_hold",
                                        "resolved",
                                        "all",
                                      ],
                                      type: "string",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    canvasId: {
                                      anyOf: [
                                        { format: "uuid", type: "string" },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Canvas to render in the tile.",
                                    },
                                  },
                                  type: "object",
                                },
                                {
                                  additionalProperties: false,
                                  properties: {
                                    columns: {
                                      description: "One metric per column.",
                                      items: {},
                                      maxItems: 6,
                                      type: "array",
                                    },
                                    dateRange: {
                                      anyOf: [{}, { type: "null" }],
                                      default: null,
                                    },
                                    groupBy: {
                                      anyOf: [
                                        {
                                          maxLength: 200,
                                          minLength: 1,
                                          type: "string",
                                        },
                                        {
                                          items: {
                                            maxLength: 200,
                                            minLength: 1,
                                            type: "string",
                                          },
                                          maxItems: 3,
                                          minItems: 1,
                                          type: "array",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Labels that make one row per combination of their values, e.g.",
                                    },
                                    interval: {
                                      anyOf: [
                                        {
                                          enum: [
                                            "minute",
                                            "minute_5",
                                            "minute_15",
                                            "hour",
                                            "day",
                                          ],
                                          type: "string",
                                        },
                                        { type: "null" },
                                      ],
                                      default: null,
                                      description:
                                        "Time between the points of the full charts that open from a row.",
                                    },
                                    limit: {
                                      default: 25,
                                      description:
                                        "Maximum number of rows to show.",
                                      maximum: 100,
                                      minimum: 1,
                                      type: "integer",
                                    },
                                    orderByColumn: {
                                      default: 0,
                                      description:
                                        "Index of the column that sorts the rows.",
                                      minimum: 0,
                                      type: "integer",
                                    },
                                    orderDirection: {
                                      default: "DESC",
                                      description:
                                        "Sort direction for orderByColumn.",
                                      enum: ["ASC", "DESC"],
                                      type: "string",
                                    },
                                  },
                                  type: "object",
                                },
                              ],
                            },
                          ],
                          description: "Widget-specific configuration.",
                        },
                        description: {
                          description:
                            "Optional markdown description shown when show_description is enabled.",
                          type: "string",
                        },
                        id: {
                          description:
                            "Existing widget row ID when updating a widget tile via dashboard PATCH.",
                          format: "uuid",
                          type: "string",
                        },
                        name: {
                          description:
                            "Optional custom display name for the widget tile.",
                          maxLength: 400,
                          type: ["string", "null"],
                        },
                        widget_type: {
                          allOf: [
                            {
                              description:
                                "* `activity_events_list` - Activity Events List",
                              enum: [
                                "activity_events_list",
                                "canvas_app",
                                "conversations_recent_tickets",
                                "error_tracking_list",
                                "experiment_results",
                                "experiments_list",
                                "logs_list",
                                "metrics_table",
                                "notebook_widget",
                                "session_replay_list",
                                "survey_results",
                              ],
                              type: "string",
                            },
                          ],
                          description:
                            "Widget type identifier (cannot be changed on update).",
                        },
                      },
                      type: "object",
                    },
                  ],
                  description: "Nested widget row updates.",
                },
              },
              type: "object",
            },
            type: "array",
          },
          use_dashboard: {
            description: "ID of an existing dashboard to duplicate.",
            type: ["integer", "null"],
          },
          use_template: {
            description:
              "Template key to create the dashboard from a predefined template.",
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "dashboards_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/dashboards/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "dashboards_activity_summary_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/dashboards/{id}/activity_summary/",
    summary:
      "Signals for judging whether a dashboard is still in use: its last logged change and recent human views in the app.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "dashboards_add_insight_create",
    method: "POST",
    path: "/api/projects/{project_id}/dashboards/{id}/add_insight/",
    summary: "Place an existing insight on this dashboard as a new tile.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          insight_id: {
            description: "ID of an existing insight to place on the dashboard.",
            type: "integer",
          },
        },
        required: ["insight_id"],
        type: "object",
      },
    },
  },
  {
    id: "dashboards_copy_group_create",
    method: "POST",
    path: "/api/projects/{project_id}/dashboards/{id}/copy_group/",
    summary: "Copy a group of tiles and its settings to another dashboard.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          fromDashboardId: {
            description: "Dashboard id the group currently belongs to.",
            type: "integer",
          },
          groupKey: {
            description: "Key of the tile group to copy.",
            maxLength: 100,
            type: "string",
          },
        },
        required: ["fromDashboardId", "groupKey"],
        type: "object",
      },
    },
  },
  {
    id: "dashboards_run_insights_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/dashboards/{id}/run_insights/",
    summary: "Run all insights on a dashboard and return their results.",
    parameters: [
      {
        name: "filters_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard filters for this request only (not persisted).",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "max_result_chars",
        in: "query",
        required: false,
        schema: {
          description:
            "Per-tile character budget for 'optimized' output, truncation marker included.",
          type: "integer",
        },
      },
      {
        name: "output_format",
        in: "query",
        required: false,
        schema: {
          description:
            "'optimized' (default) returns LLM-friendly formatted text per insight, bounded by max_result_chars.",
          enum: ["json", "optimized"],
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "refresh",
        in: "query",
        required: false,
        schema: {
          description: "Cache behavior.",
          enum: ["blocking", "force_blocking", "force_cache"],
          type: "string",
        },
      },
      {
        name: "tile_ids",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated dashboard tile IDs to run.",
          type: "string",
        },
      },
      {
        name: "variables_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard variables for this request only (not persisted).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "dashboards_stream_query_results_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/dashboards/{id}/stream_query_results/",
    summary: "Experimentally refresh insight tiles.",
    parameters: [
      {
        name: "cached_first",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Send every tile's cached result in one `cached` event first, stale results included and marked.",
          type: "boolean",
        },
      },
      {
        name: "client_query_id",
        in: "query",
        required: true,
        schema: {
          description: "Cancellation ID for this dashboard refresh batch.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "debug",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Include request-local sharing decisions and measured ClickHouse work in tile events.",
          type: "boolean",
        },
      },
      {
        name: "filters_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard filters for this request only (not persisted).",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["json", "txt"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this dashboard.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "refresh",
        in: "query",
        required: true,
        schema: {
          description:
            "Use fresh cached results (blocking), or recalculate (force_blocking).",
          enum: ["blocking", "force_blocking"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "tile_ids",
        in: "query",
        required: true,
        schema: {
          description: "Comma-separated insight tile IDs, at most 100.",
          maxLength: 1024,
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "variables_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override dashboard variables for this request only (not persisted).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_alerts_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/alerts/",
    summary: "error_tracking_alerts_list",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_alerts_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/alerts/",
    summary: "error_tracking_alerts_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          destinations: {
            description: "Delivery targets notifications fan out to.",
            items: {
              properties: {
                channel_type: {
                  allOf: [
                    {
                      description: "* `slack` - slack",
                      enum: ["slack"],
                      type: "string",
                    },
                  ],
                  description: "Delivery channel for notifications.",
                },
                config: {
                  allOf: [
                    {
                      properties: {
                        channel: {
                          description:
                            "Slack channel ID notifications are delivered to.",
                          type: "string",
                        },
                        channel_name: {
                          description:
                            "Human-readable Slack channel name, stored for display only.",
                          type: "string",
                        },
                      },
                      required: ["channel"],
                      type: "object",
                    },
                  ],
                  description: "Channel-specific delivery settings, e.g.",
                },
                integration_id: {
                  description:
                    "ID of the workspace integration used to deliver notifications (required for Slack).",
                  type: ["integer", "null"],
                },
              },
              required: ["channel_type", "config"],
              type: "object",
            },
            type: "array",
          },
          filters: {
            allOf: [
              {
                properties: {
                  actions: {
                    description: "Action filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  events: {
                    description: "Event filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  filter_test_accounts: {
                    description:
                      "Whether to exclude internal and test accounts.",
                    type: "boolean",
                  },
                  properties: {
                    description: "Property filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                },
                required: [],
                type: "object",
              },
            ],
            description:
              "Property filters a transition must match to open a notification thread.",
          },
          name: {
            description: "Human-readable name of the alert.",
            maxLength: 400,
            type: "string",
          },
          throttle_seconds: {
            default: 0,
            description:
              "Minimum seconds between thread-opening notifications per issue, at most 30 days.",
            maximum: 2592000,
            minimum: 0,
            type: "integer",
          },
          triggers: {
            description:
              "Issue lifecycle events that open a notification thread for an issue.",
            items: {
              description: "* `issue_created` - issue_created",
              enum: [
                "issue_created",
                "issue_reopened",
                "issue_spiking",
                "issue_assigned",
              ],
              type: "string",
            },
            type: "array",
          },
        },
        required: ["destinations", "name", "triggers"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_alerts_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/alerts/{id}/",
    summary: "error_tracking_alerts_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_alerts_update",
    method: "PUT",
    path: "/api/projects/{project_id}/error_tracking/alerts/{id}/",
    summary: "error_tracking_alerts_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          destinations: {
            description: "Delivery targets notifications fan out to.",
            items: {
              properties: {
                channel_type: {
                  allOf: [
                    {
                      description: "* `slack` - slack",
                      enum: ["slack"],
                      type: "string",
                    },
                  ],
                  description: "Delivery channel for notifications.",
                },
                config: {
                  allOf: [
                    {
                      properties: {
                        channel: {
                          description:
                            "Slack channel ID notifications are delivered to.",
                          type: "string",
                        },
                        channel_name: {
                          description:
                            "Human-readable Slack channel name, stored for display only.",
                          type: "string",
                        },
                      },
                      required: ["channel"],
                      type: "object",
                    },
                  ],
                  description: "Channel-specific delivery settings, e.g.",
                },
                integration_id: {
                  description:
                    "ID of the workspace integration used to deliver notifications (required for Slack).",
                  type: ["integer", "null"],
                },
              },
              required: ["channel_type", "config"],
              type: "object",
            },
            type: "array",
          },
          enabled: {
            default: true,
            description: "Whether the alert fires notifications.",
            type: "boolean",
          },
          filters: {
            allOf: [
              {
                properties: {
                  actions: {
                    description: "Action filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  events: {
                    description: "Event filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  filter_test_accounts: {
                    description:
                      "Whether to exclude internal and test accounts.",
                    type: "boolean",
                  },
                  properties: {
                    description: "Property filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                },
                required: [],
                type: "object",
              },
            ],
            description:
              "Property filters a transition must match to open a notification thread.",
          },
          name: {
            description: "Human-readable name of the alert.",
            maxLength: 400,
            type: "string",
          },
          throttle_seconds: {
            default: 0,
            description:
              "Minimum seconds between thread-opening notifications per issue, at most 30 days.",
            maximum: 2592000,
            minimum: 0,
            type: "integer",
          },
          triggers: {
            description:
              "Issue lifecycle events that open a notification thread for an issue.",
            items: {
              description: "* `issue_created` - issue_created",
              enum: [
                "issue_created",
                "issue_reopened",
                "issue_spiking",
                "issue_assigned",
              ],
              type: "string",
            },
            type: "array",
          },
        },
        required: ["destinations", "name", "triggers"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_alerts_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/alerts/{id}/",
    summary: "error_tracking_alerts_partial_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          destinations: {
            description: "Delivery targets notifications fan out to.",
            items: {
              properties: {
                channel_type: {
                  allOf: [
                    {
                      description: "* `slack` - slack",
                      enum: ["slack"],
                      type: "string",
                    },
                  ],
                  description: "Delivery channel for notifications.",
                },
                config: {
                  allOf: [
                    {
                      properties: {
                        channel: {
                          description:
                            "Slack channel ID notifications are delivered to.",
                          type: "string",
                        },
                        channel_name: {
                          description:
                            "Human-readable Slack channel name, stored for display only.",
                          type: "string",
                        },
                      },
                      required: ["channel"],
                      type: "object",
                    },
                  ],
                  description: "Channel-specific delivery settings, e.g.",
                },
                integration_id: {
                  description:
                    "ID of the workspace integration used to deliver notifications (required for Slack).",
                  type: ["integer", "null"],
                },
              },
              required: ["channel_type", "config"],
              type: "object",
            },
            type: "array",
          },
          enabled: {
            description: "Whether the alert fires notifications.",
            type: "boolean",
          },
          filters: {
            allOf: [
              {
                properties: {
                  actions: {
                    description: "Action filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  events: {
                    description: "Event filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                  filter_test_accounts: {
                    description:
                      "Whether to exclude internal and test accounts.",
                    type: "boolean",
                  },
                  properties: {
                    description: "Property filters a transition must match.",
                    items: { additionalProperties: true, type: "object" },
                    type: "array",
                  },
                },
                required: [],
                type: "object",
              },
            ],
            description:
              "Property filters a transition must match to open a notification thread.",
          },
          name: {
            description: "Human-readable name of the alert.",
            maxLength: 400,
            type: "string",
          },
          throttle_seconds: {
            description:
              "Minimum seconds between thread-opening notifications per issue, at most 30 days.",
            maximum: 2592000,
            minimum: 0,
            type: "integer",
          },
          triggers: {
            description:
              "Issue lifecycle events that open a notification thread.",
            items: {
              description: "* `issue_created` - issue_created",
              enum: [
                "issue_created",
                "issue_reopened",
                "issue_spiking",
                "issue_assigned",
              ],
              type: "string",
            },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_alerts_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/alerts/{id}/",
    summary: "error_tracking_alerts_destroy",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_built_in_filters_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/built_in_filters/",
    summary: "error_tracking_built_in_filters_list",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_built_in_filters_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/built_in_filters/{key}/",
    summary: "error_tracking_built_in_filters_partial_update",
    parameters: [
      {
        name: "key",
        in: "path",
        required: true,
        schema: { pattern: "^[a-z0-9_]+$", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          enabled: {
            description: "`true` drops matching exceptions for this project.",
            type: "boolean",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_external_references_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/external_references/",
    summary: "error_tracking_external_references_list",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_external_references_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/external_references/",
    summary: "error_tracking_external_references_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Payload for creating a new provider issue and linking it to an error tracking issue.",
        properties: {
          config: {
            additionalProperties: { type: "string" },
            description:
              "Provider-specific fields describing the external issue to create.",
            type: "object",
          },
          integration_id: {
            description:
              "ID of the connected integration to create the external issue with.",
            type: "integer",
          },
          issue: {
            description:
              "ID of the error tracking issue to link the reference to.",
            format: "uuid",
            type: "string",
          },
        },
        required: ["config", "integration_id", "issue"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_external_references_link_issue_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/external_references/link_issue/",
    summary:
      "Link an error to an issue that already exists in the connected provider.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          external_context: {
            additionalProperties: true,
            description:
              "Identifier and optional title of the existing external issue to link, as returned by the search-issues endpoint.",
            type: "object",
          },
          integration_id: {
            description:
              "ID of the connected integration the existing issue lives in (one of 'github', 'gitlab', 'linear', 'jira').",
            type: "integer",
          },
          issue: {
            description:
              "ID of the error tracking issue to link the reference to.",
            format: "uuid",
            type: "string",
          },
        },
        required: ["external_context", "integration_id", "issue"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_external_references_search_issues_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/external_references/search_issues/",
    summary:
      "Search a connected provider for existing issues to link an error to.",
    parameters: [
      {
        name: "integration_id",
        in: "query",
        required: true,
        schema: {
          description: "ID of the connected integration to search issues in.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "repository",
        in: "query",
        required: false,
        schema: { description: "Repository to search within.", type: "string" },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Text to match against existing issue titles or identifiers in the provider.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_external_references_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/external_references/{id}/",
    summary: "error_tracking_external_references_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_external_references_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/external_references/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_fingerprints_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/fingerprints/",
    summary: "error_tracking_fingerprints_list",
    parameters: [
      {
        name: "issue_id",
        in: "query",
        required: false,
        schema: {
          description: "Return only the fingerprints of this issue.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_fingerprints_resolve_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/fingerprints/resolve/",
    summary: "error_tracking_fingerprints_resolve_retrieve",
    parameters: [
      {
        name: "fingerprint",
        in: "query",
        required: true,
        schema: {
          description:
            "Fingerprint value to resolve to the issue it currently belongs to.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_fingerprints_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/fingerprints/{id}/",
    summary: "error_tracking_fingerprints_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "Fingerprint ID.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_fingerprints_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/fingerprints/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_git_provider_file_links_resolve_github_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/git-provider-file-links/resolve_github/",
    summary: "error_tracking_git_provider_file_links_resolve_github_retrieve",
    parameters: [
      {
        name: "code_sample",
        in: "query",
        required: true,
        schema: {
          description: "Code snippet to search for in repository files.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "file_name",
        in: "query",
        required: true,
        schema: {
          description: "File name to match in search results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "owner",
        in: "query",
        required: true,
        schema: {
          description: "Repository owner or namespace.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "repository",
        in: "query",
        required: true,
        schema: {
          description: "Repository name.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_git_provider_file_links_resolve_gitlab_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/git-provider-file-links/resolve_gitlab/",
    summary: "error_tracking_git_provider_file_links_resolve_gitlab_retrieve",
    parameters: [
      {
        name: "code_sample",
        in: "query",
        required: true,
        schema: {
          description: "Code snippet to search for in repository files.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "file_name",
        in: "query",
        required: true,
        schema: {
          description: "File name to match in search results.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "owner",
        in: "query",
        required: true,
        schema: {
          description: "Repository owner or namespace.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "repository",
        in: "query",
        required: true,
        schema: {
          description: "Repository name.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/",
    summary: "error_tracking_issues_list",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_all_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/activity/",
    summary: "error_tracking_issues_all_activity_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_bulk_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/issues/bulk/",
    summary: "error_tracking_issues_bulk_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          action: {
            allOf: [
              {
                description: "* `set_status` - set_status",
                enum: ["set_status", "assign"],
                type: "string",
              },
            ],
            description: "Which mutation to apply to every listed issue.",
          },
          assignee: {
            description: "Assignment target.",
            oneOf: [
              {
                properties: {
                  id: {
                    allOf: [
                      { oneOf: [{ type: "integer" }, { type: "string" }] },
                    ],
                    description: "User ID or role UUID to assign the issue to.",
                  },
                  type: {
                    allOf: [
                      {
                        description: "* `user` - user",
                        enum: ["user", "role"],
                        type: "string",
                      },
                    ],
                    description: "Assignment target type: user or role.",
                  },
                },
                required: ["id", "type"],
                type: "object",
              },
              { type: "null" },
            ],
          },
          ids: {
            description: "IDs of the issues to update.",
            items: { format: "uuid", type: "string" },
            maxItems: 500,
            type: "array",
          },
          resolved_until: {
            description:
              "What reopens the issues while they are resolved, as on a single issue update.",
            oneOf: [
              {
                description: "* `next_occurrence` - Next occurrence",
                enum: ["next_occurrence", "new_release"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          status: {
            allOf: [
              {
                description: "* `active` - active",
                enum: ["active", "resolved", "suppressed"],
                type: "string",
              },
            ],
            description: "Status to set.",
          },
        },
        required: ["action", "ids"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_exists_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/exists/",
    summary: "error_tracking_issues_exists_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_tag_definitions_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/tag_definitions/",
    summary: "error_tracking_issues_tag_definitions_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/values/",
    summary: "error_tracking_issues_values_retrieve",
    parameters: [
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description: "Issue property to list values for.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          description: "Substring the returned values must contain.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/",
    summary: "error_tracking_issues_retrieve",
    parameters: [
      {
        name: "fingerprint",
        in: "query",
        required: false,
        schema: {
          description:
            "Resolve the issue that currently owns this fingerprint first.",
          type: "string",
        },
      },
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_update",
    method: "PUT",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/",
    summary: "error_tracking_issues_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          description: {
            description: "Optional issue description.",
            type: ["string", "null"],
          },
          name: {
            description: "Optional issue display name.",
            type: ["string", "null"],
          },
          resolved_until: {
            description: "What reopens the issue while it is resolved.",
            oneOf: [
              {
                description: "* `next_occurrence` - Next occurrence",
                enum: ["next_occurrence", "new_release"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          severity: {
            description:
              "Issue severity to set, or null to remove the assigned severity.",
            oneOf: [
              { enum: ["low", "medium", "high", "critical"], type: "string" },
              { type: "null" },
            ],
          },
          status: {
            allOf: [
              {
                description: "* `active` - active",
                enum: ["active", "resolved", "suppressed"],
                type: "string",
              },
            ],
            description: "Issue status to set.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/",
    summary: "error_tracking_issues_partial_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          description: {
            description: "Optional issue description.",
            type: ["string", "null"],
          },
          name: {
            description: "Optional issue display name.",
            type: ["string", "null"],
          },
          resolved_until: {
            description: "What reopens the issue while it is resolved.",
            oneOf: [
              {
                description: "* `next_occurrence` - Next occurrence",
                enum: ["next_occurrence", "new_release"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          severity: {
            description:
              "Issue severity to set, or null to remove the assigned severity.",
            oneOf: [
              { enum: ["low", "medium", "high", "critical"], type: "string" },
              { type: "null" },
            ],
          },
          status: {
            allOf: [
              {
                description: "* `active` - active",
                enum: ["active", "resolved", "suppressed"],
                type: "string",
              },
            ],
            description: "Issue status to set.",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/activity/",
    summary: "error_tracking_issues_activity_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_assign_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/assign/",
    summary: "error_tracking_issues_assign_partial_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          assignee: {
            description: "Assignment target.",
            oneOf: [
              {
                properties: {
                  id: {
                    allOf: [
                      { oneOf: [{ type: "integer" }, { type: "string" }] },
                    ],
                    description: "User ID or role UUID to assign the issue to.",
                  },
                  type: {
                    allOf: [
                      {
                        description: "* `user` - user",
                        enum: ["user", "role"],
                        type: "string",
                      },
                    ],
                    description: "Assignment target type: user or role.",
                  },
                },
                required: ["id", "type"],
                type: "object",
              },
              { type: "null" },
            ],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_cohort_update",
    method: "PUT",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/cohort/",
    summary: "error_tracking_issues_cohort_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          cohortId: {
            description: "ID of the cohort to attach to the issue.",
            type: "integer",
          },
        },
        required: ["cohortId"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_merge_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/merge/",
    summary: "error_tracking_issues_merge_create",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          ids: {
            description: "IDs of the issues to merge into the current issue.",
            items: { format: "uuid", type: "string" },
            maxItems: 500,
            type: "array",
          },
        },
        required: ["ids"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_split_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/split/",
    summary: "error_tracking_issues_split_create",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          fingerprints: {
            description: "Fingerprints to split into new issues.",
            items: {
              properties: {
                description: {
                  description:
                    "Optional description for the new issue created from this fingerprint.",
                  type: "string",
                },
                fingerprint: {
                  description: "Fingerprint to split into a new issue.",
                  type: "string",
                },
                name: {
                  description:
                    "Optional name for the new issue created from this fingerprint.",
                  type: "string",
                },
              },
              required: ["fingerprint"],
              type: "object",
            },
            maxItems: 500,
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_issues_summarize_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/summarize/",
    summary: "Write an AI summary of an issue that has none.",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_summary_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/summary/",
    summary: "error_tracking_issues_summary_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_issues_tag_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/issues/{id}/tag/",
    summary: "error_tracking_issues_tag_partial_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          applied: { description: "True applies the tag.", type: "boolean" },
          key: {
            description: "Key of the tag to apply or remove.",
            maxLength: 64,
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_query_issue_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/query/issue/",
    summary: "Get compact error tracking issue details",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description:
                      "Start of the date range as an ISO timestamp or relative date such as -7d.",
                    type: "string",
                  },
                  date_to: {
                    description:
                      "End of the date range as an ISO timestamp or relative date.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description:
              "Date range for issue impact and latest-event metadata.",
          },
          filterTestAccounts: {
            default: true,
            description:
              "When true, exclude internal/test account data from results.",
            type: "boolean",
          },
          includeBreakdown: {
            default: false,
            description:
              "Set true to include the issue page breakdowns: the most common paths (or URLs when events have no path), screens, browsers, OS, libraries, library versions, and app versions, each with a count, plus …",
            type: "boolean",
          },
          includeSparkline: {
            default: false,
            description:
              "Set true to include a compact numeric occurrence sparkline.",
            type: "boolean",
          },
          issueId: {
            description: "Error tracking issue ID.",
            format: "uuid",
            type: "string",
          },
          volumeResolution: {
            default: 0,
            description:
              "Integer count of equal-width time buckets across dateRange, from 0 to 200.",
            maximum: 200,
            minimum: 0,
            type: "integer",
          },
        },
        required: ["issueId"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_query_issue_events_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/query/issue_events/",
    summary: "List sampled exception events for an error tracking issue",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description:
                      "Start of the date range as an ISO timestamp or relative date such as -7d.",
                    type: "string",
                  },
                  date_to: {
                    description:
                      "End of the date range as an ISO timestamp or relative date.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Date range for sampled exception events.",
          },
          filterGroup: {
            description:
              "Advanced flat AND property filters applied to sampled events.",
            items: {
              properties: {
                key: {
                  description: "Key of the property you're filtering on.",
                  type: "string",
                },
                operator: {
                  default: "exact",
                  oneOf: [
                    {
                      description: "* `exact` - exact",
                      enum: [
                        "exact",
                        "is_not",
                        "icontains",
                        "not_icontains",
                        "starts_with",
                        "not_starts_with",
                        "ends_with",
                        "not_ends_with",
                        "regex",
                        "not_regex",
                        "gt",
                        "lt",
                        "gte",
                        "lte",
                        "is_set",
                        "is_not_set",
                        "is_date_exact",
                        "is_date_after",
                        "is_date_before",
                        "in",
                        "not_in",
                      ],
                      type: "string",
                    },
                    { enum: [""] },
                    { type: "null" },
                  ],
                },
                type: {
                  default: "event",
                  oneOf: [
                    {
                      description: "* `event` - event",
                      enum: [
                        "event",
                        "event_metadata",
                        "feature",
                        "person",
                        "person_metadata",
                        "cohort",
                        "element",
                        "static-cohort",
                        "dynamic-cohort",
                        "precalculated-cohort",
                        "group",
                        "recording",
                        "log_entry",
                        "behavioral",
                        "session",
                        "hogql",
                        "data_warehouse",
                        "data_warehouse_person_property",
                        "error_tracking_issue",
                        "log",
                        "log_attribute",
                        "log_resource_attribute",
                        "metric_attribute",
                        "span",
                        "span_attribute",
                        "span_resource_attribute",
                        "revenue_analytics",
                        "account_custom_property",
                        "flag",
                        "workflow_variable",
                      ],
                      type: "string",
                    },
                    { enum: [""] },
                  ],
                },
                value: {
                  description: "Value of your filter.",
                  oneOf: [
                    { type: "string" },
                    { type: "number" },
                    { type: "boolean" },
                    {
                      items: {
                        oneOf: [{ type: "string" }, { type: "number" }],
                      },
                      type: "array",
                    },
                  ],
                },
              },
              required: ["key", "value"],
              type: "object",
            },
            type: "array",
          },
          filterTestAccounts: {
            default: true,
            description:
              "When true, exclude internal/test account data from results.",
            type: "boolean",
          },
          include: {
            description: "Context groups to return.",
            items: {
              description: "* `exception` - exception",
              enum: [
                "exception",
                "stacktrace",
                "code_variables",
                "environment",
                "release",
                "navigation",
                "correlation",
                "diagnostics",
              ],
              type: "string",
            },
            type: "array",
          },
          issueId: {
            description: "Error tracking issue ID.",
            format: "uuid",
            type: "string",
          },
          limit: {
            default: 1,
            description: "Page size.",
            maximum: 20,
            minimum: 1,
            type: "integer",
          },
          offset: {
            default: 0,
            description: "Pagination offset.",
            minimum: 0,
            type: "integer",
          },
          onlyAppFrames: {
            default: true,
            description: "When true, include only stack frames marked in_app.",
            type: "boolean",
          },
          orderDirection: {
            allOf: [
              {
                description: "* `ASC` - ASC",
                enum: ["ASC", "DESC"],
                type: "string",
              },
            ],
            default: "DESC",
            description: "Timestamp sort direction.",
          },
          searchQuery: {
            description:
              "Search exception types, exception values, and current URL among sampled events.",
            maxLength: 500,
            type: "string",
          },
        },
        required: ["issueId"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_query_issues_list_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/query/issues/",
    summary: "List compact error tracking issues",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          assignee: {
            description: "Filter by issue assignee.",
            oneOf: [
              {
                properties: {
                  id: {
                    description: "User ID or role UUID to filter by.",
                    oneOf: [{ type: "string" }, { type: "integer" }],
                  },
                  type: {
                    allOf: [
                      {
                        description: "* `user` - user",
                        enum: ["user", "role"],
                        type: "string",
                      },
                    ],
                    description: "Assignee target type: user or role.",
                  },
                },
                required: ["id", "type"],
                type: "object",
              },
              { type: "null" },
            ],
          },
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description:
                      "Start of the date range as an ISO timestamp or relative date such as -7d.",
                    type: "string",
                  },
                  date_to: {
                    description:
                      "End of the date range as an ISO timestamp or relative date.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Date range for issue aggregates.",
          },
          filePath: {
            description: "Search stack-frame source/file path text.",
            maxLength: 1000,
            type: "string",
          },
          filterGroup: {
            description: "Advanced flat AND property filters.",
            items: {
              properties: {
                key: {
                  description: "Key of the property you're filtering on.",
                  type: "string",
                },
                operator: {
                  default: "exact",
                  oneOf: [
                    {
                      description: "* `exact` - exact",
                      enum: [
                        "exact",
                        "is_not",
                        "icontains",
                        "not_icontains",
                        "starts_with",
                        "not_starts_with",
                        "ends_with",
                        "not_ends_with",
                        "regex",
                        "not_regex",
                        "gt",
                        "lt",
                        "gte",
                        "lte",
                        "is_set",
                        "is_not_set",
                        "is_date_exact",
                        "is_date_after",
                        "is_date_before",
                        "in",
                        "not_in",
                      ],
                      type: "string",
                    },
                    { enum: [""] },
                    { type: "null" },
                  ],
                },
                type: {
                  default: "event",
                  oneOf: [
                    {
                      description: "* `event` - event",
                      enum: [
                        "event",
                        "event_metadata",
                        "feature",
                        "person",
                        "person_metadata",
                        "cohort",
                        "element",
                        "static-cohort",
                        "dynamic-cohort",
                        "precalculated-cohort",
                        "group",
                        "recording",
                        "log_entry",
                        "behavioral",
                        "session",
                        "hogql",
                        "data_warehouse",
                        "data_warehouse_person_property",
                        "error_tracking_issue",
                        "log",
                        "log_attribute",
                        "log_resource_attribute",
                        "metric_attribute",
                        "span",
                        "span_attribute",
                        "span_resource_attribute",
                        "revenue_analytics",
                        "account_custom_property",
                        "flag",
                        "workflow_variable",
                      ],
                      type: "string",
                    },
                    { enum: [""] },
                  ],
                },
                value: {
                  description: "Value of your filter.",
                  oneOf: [
                    { type: "string" },
                    { type: "number" },
                    { type: "boolean" },
                    {
                      items: {
                        oneOf: [{ type: "string" }, { type: "number" }],
                      },
                      type: "array",
                    },
                  ],
                },
              },
              required: ["key", "value"],
              type: "object",
            },
            type: "array",
          },
          filterTestAccounts: {
            default: true,
            description:
              "When true, exclude internal/test account data from results.",
            type: "boolean",
          },
          fingerprint: {
            description:
              "Filter by exact exception fingerprint hash, not fuzzy search.",
            oneOf: [
              { type: "string" },
              { items: { type: "string" }, minItems: 1, type: "array" },
            ],
          },
          firstSeenAfter: {
            description:
              "Only include issues first seen strictly after this ISO timestamp or relative date, such as -24h or -7d.",
            type: "string",
          },
          library: {
            description:
              "Filter by SDK/library value from event $lib, for example posthog-js.",
            oneOf: [
              { type: "string" },
              { items: { type: "string" }, minItems: 1, type: "array" },
            ],
          },
          limit: {
            default: 10,
            description: "Page size.",
            maximum: 100,
            minimum: 1,
            type: "integer",
          },
          offset: {
            default: 0,
            description: "Pagination offset.",
            minimum: 0,
            type: "integer",
          },
          orderBy: {
            allOf: [
              {
                description: "* `last_seen` - last_seen",
                enum: [
                  "last_seen",
                  "first_seen",
                  "occurrences",
                  "users",
                  "sessions",
                  "severity",
                ],
                type: "string",
              },
            ],
            default: "occurrences",
            description: "Field used to sort issues.",
          },
          orderDirection: {
            allOf: [
              {
                description: "* `ASC` - ASC",
                enum: ["ASC", "DESC"],
                type: "string",
              },
            ],
            default: "DESC",
            description: "Sort direction.",
          },
          personId: {
            description: "Filter by exact PostHog person UUID.",
            format: "uuid",
            type: "string",
          },
          release: {
            description:
              "Filter by exact release ID, version, or git commit ID captured in $exception_release.",
            maxLength: 500,
            type: "string",
          },
          searchQuery: {
            description:
              "Free-text search across exception types, values, stack frames, and email fields.",
            maxLength: 500,
            type: "string",
          },
          status: {
            allOf: [
              {
                description: "* `archived` - archived",
                enum: [
                  "archived",
                  "active",
                  "resolved",
                  "pending_release",
                  "suppressed",
                  "all",
                ],
                type: "string",
              },
            ],
            default: "active",
            description: "Filter by issue status.",
          },
          url: {
            description: "Filter by current URL substring.",
            maxLength: 1000,
            type: "string",
          },
          user: {
            description: "Search user/email text.",
            maxLength: 500,
            type: "string",
          },
          volumeResolution: {
            default: 0,
            description:
              "Integer count of equal-width time buckets across dateRange, from 0 to 200.",
            maximum: 200,
            minimum: 0,
            type: "integer",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_releases_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/releases/",
    summary: "error_tracking_releases_list",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project",
        in: "query",
        required: false,
        schema: {
          description: "Exact release name (app or service name).",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "version",
        in: "query",
        required: false,
        schema: {
          description: "Exact release version.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_releases_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/releases/",
    summary: "error_tracking_releases_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          hash_id: {
            description: "Optional client-supplied release hash (e.g.",
            maxLength: 128,
            type: ["string", "null"],
          },
          metadata: {
            additionalProperties: true,
            description:
              "Optional free-form metadata object stored alongside the release.",
            type: ["object", "null"],
          },
          project: {
            description: "Identifier of the project this release belongs to.",
            type: "string",
          },
          version: {
            description: "Human-readable release version, e.g.",
            type: "string",
          },
        },
        required: ["project", "version"],
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_releases_hash_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/releases/hash/{hash_id}/",
    summary: "error_tracking_releases_hash_retrieve",
    parameters: [
      {
        name: "hash_id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_releases_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/releases/{id}/",
    summary: "error_tracking_releases_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_releases_update",
    method: "PUT",
    path: "/api/projects/{project_id}/error_tracking/releases/{id}/",
    summary: "error_tracking_releases_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          hash_id: {
            description: "Release hash (e.g.",
            maxLength: 128,
            type: ["string", "null"],
          },
          metadata: {
            additionalProperties: true,
            description: "Free-form metadata object.",
            type: ["object", "null"],
          },
          project: {
            description: "Project identifier.",
            type: ["string", "null"],
          },
          version: {
            description: "Human-readable release version.",
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_releases_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/error_tracking/releases/{id}/",
    summary: "error_tracking_releases_partial_update",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          hash_id: {
            description: "Release hash (e.g.",
            maxLength: 128,
            type: ["string", "null"],
          },
          metadata: {
            additionalProperties: true,
            description: "Free-form metadata object.",
            type: ["object", "null"],
          },
          project: {
            description: "Project identifier.",
            type: ["string", "null"],
          },
          version: {
            description: "Human-readable release version.",
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_releases_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/releases/{id}/",
    summary: "error_tracking_releases_destroy",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_spike_events_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/spike_events/",
    summary: "error_tracking_spike_events_list",
    parameters: [
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Include spikes detected at or after this time.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "Include spikes detected at or before this time.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "issue_ids",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated issue UUIDs to include.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "order_by",
        in: "query",
        required: false,
        schema: { description: "Field to order by.", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_stack_frames_list",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/stack_frames/",
    summary: "error_tracking_stack_frames_list",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_stack_frames_batch_get_create",
    method: "POST",
    path: "/api/projects/{project_id}/error_tracking/stack_frames/batch_get/",
    summary: "error_tracking_stack_frames_batch_get_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          raw_ids: {
            description:
              "Raw frame IDs in 'hash/part' format to resolve in a single request.",
            items: { type: "string" },
            type: "array",
          },
          symbol_set: {
            description:
              "Symbol set reference to scope the lookup to a single symbol set.",
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "error_tracking_stack_frames_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/error_tracking/stack_frames/{id}/",
    summary: "error_tracking_stack_frames_retrieve",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "error_tracking_stack_frames_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/error_tracking/stack_frames/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "event_definitions_list",
    method: "GET",
    path: "/api/projects/{project_id}/event_definitions/",
    summary: "List the event definitions of a project.",
    parameters: [
      {
        name: "event_type",
        in: "query",
        required: false,
        schema: {
          description:
            "`event_custom` keeps only names without a `$` prefix and `event_posthog` only names with one.",
          enum: ["event", "event_custom", "event_posthog"],
          type: "string",
        },
      },
      {
        name: "exclude_hidden",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, omit events that have been explicitly hidden by a team admin (Enterprise only).",
          type: "boolean",
        },
      },
      {
        name: "exclude_stale",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, omit events whose last ingested occurrence is older than 30 days.",
          type: "boolean",
        },
      },
      {
        name: "excluded_properties",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded list of event names to omit.",
          type: "string",
        },
      },
      {
        name: "fuzzy_search",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, find similar event names only if the filtered search has no matches.",
          type: "boolean",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Extra data to compute for each definition.",
          items: { enum: ["query_usage"], type: "string" },
          type: "array",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Number of results to return per page.",
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "names",
        in: "query",
        required: false,
        schema: {
          description: "Return exact matches for these event names.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "The initial index from which to return the results.",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "only_stale",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, keep only events last ingested more than 30 days ago.",
          type: "boolean",
        },
      },
      {
        name: "ordering",
        in: "query",
        required: false,
        schema: {
          description: "Sort keys, prefixed with `-` for descending.",
          items: {
            enum: [
              "-created_at",
              "-created_at::date",
              "-last_seen_at",
              "-last_seen_at::date",
              "-name",
              "-query_usage",
              "created_at",
              "created_at::date",
              "last_seen_at",
              "last_seen_at::date",
              "name",
              "query_usage",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Case-insensitive match on the event name.",
          type: "string",
        },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded list of tag names.",
          type: "string",
        },
      },
      {
        name: "verified",
        in: "query",
        required: false,
        schema: {
          description:
            "When true, keep only verified events and core PostHog events.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "event_definitions_by_name_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/event_definitions/by_name/",
    summary: "Get event definition by exact name",
    parameters: [
      {
        name: "name",
        in: "query",
        required: true,
        schema: {
          description: "The exact event name to look up",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "event_definitions_primary_properties_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/event_definitions/primary_properties/",
    summary:
      "Resolve team-configured primary properties for event definitions.",
    parameters: [
      {
        name: "names",
        in: "query",
        required: false,
        schema: {
          description: "Optional: restrict the response to these event names.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "event_definitions_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/event_definitions/{id}/",
    summary: "event_definitions_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this event definition.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Extra data to compute for each definition.",
          items: { enum: ["query_usage"], type: "string" },
          type: "array",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "event_definitions_metrics_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/event_definitions/{id}/metrics/",
    summary: "event_definitions_metrics_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this event definition.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "events_list",
    method: "GET",
    path: "/api/projects/{project_id}/events/",
    summary: "This endpoint allows you to list and filter events.",
    parameters: [
      {
        name: "after",
        in: "query",
        required: false,
        schema: {
          description: "Only return events with a timestamp after this time.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "before",
        in: "query",
        required: false,
        schema: {
          description: "Only return events with a timestamp before this time.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "distinct_id",
        in: "query",
        required: false,
        schema: { description: "Filter list by distinct id.", type: "integer" },
      },
      {
        name: "event",
        in: "query",
        required: false,
        schema: { description: "Filter list by event.", type: "string" },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "include_person",
        in: "query",
        required: false,
        schema: {
          description: "Include person details for each event.",
          type: "boolean",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "The maximum number of results to return",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "Allows to skip first offset rows.",
          type: "integer",
        },
      },
      {
        name: "person_id",
        in: "query",
        required: false,
        schema: { description: "Filter list by person id.", type: "integer" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter events by event property, person property, cohort, groups and more.",
          items: {
            properties: {
              type: {
                allOf: [{ enum: ["AND", "OR"], type: "string" }],
                default: "AND",
                description: "You can use a simplified version:",
              },
              values: {
                items: {
                  properties: {
                    key: {
                      description: "Key of the property you're filtering on.",
                      type: "string",
                    },
                    operator: {
                      default: "exact",
                      oneOf: [
                        {
                          description: "* `exact` - exact",
                          enum: [
                            "exact",
                            "is_not",
                            "icontains",
                            "not_icontains",
                            "starts_with",
                            "not_starts_with",
                            "ends_with",
                            "not_ends_with",
                            "regex",
                            "not_regex",
                            "gt",
                            "lt",
                            "gte",
                            "lte",
                            "is_set",
                            "is_not_set",
                            "is_date_exact",
                            "is_date_after",
                            "is_date_before",
                            "in",
                            "not_in",
                          ],
                          type: "string",
                        },
                        { enum: [""] },
                        { type: "null" },
                      ],
                    },
                    type: {
                      default: "event",
                      oneOf: [
                        {
                          description: "* `event` - event",
                          enum: [
                            "event",
                            "event_metadata",
                            "feature",
                            "person",
                            "person_metadata",
                            "cohort",
                            "element",
                            "static-cohort",
                            "dynamic-cohort",
                            "precalculated-cohort",
                            "group",
                            "recording",
                            "log_entry",
                            "behavioral",
                            "session",
                            "hogql",
                            "data_warehouse",
                            "data_warehouse_person_property",
                            "error_tracking_issue",
                            "log",
                            "log_attribute",
                            "log_resource_attribute",
                            "metric_attribute",
                            "span",
                            "span_attribute",
                            "span_resource_attribute",
                            "revenue_analytics",
                            "account_custom_property",
                            "flag",
                            "workflow_variable",
                          ],
                          type: "string",
                        },
                        { enum: [""] },
                      ],
                    },
                    value: {
                      description: "Value of your filter.",
                      oneOf: [
                        { type: "string" },
                        { type: "number" },
                        { type: "boolean" },
                        {
                          items: {
                            oneOf: [{ type: "string" }, { type: "number" }],
                          },
                          type: "array",
                        },
                      ],
                    },
                  },
                  required: ["key", "value"],
                  type: "object",
                },
                type: "array",
              },
            },
            required: ["values"],
            type: "object",
          },
          type: "array",
        },
      },
      {
        name: "select",
        in: "query",
        required: false,
        schema: {
          description:
            "(Experimental) JSON-serialized array of HogQL expressions to return",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "where",
        in: "query",
        required: false,
        schema: {
          description:
            "(Experimental) JSON-serialized array of HogQL expressions that must pass",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "events_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/events/values/",
    summary: "List values of an event property from recent events.",
    parameters: [
      {
        name: "event_name",
        in: "query",
        required: false,
        schema: {
          description: "Only read values from events with these names.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "is_column",
        in: "query",
        required: false,
        schema: {
          description: "Read 'key' as an events table column, not a property.",
          type: "boolean",
        },
      },
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description: "The property to list values for.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return values that contain this text, ignoring case.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "events_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/events/{id}/",
    summary: "events_retrieve",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      { name: "id", in: "path", required: true, schema: { type: "string" } },
      {
        name: "include_person",
        in: "query",
        required: false,
        schema: {
          description: "Include person details for the event.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_list",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "active",
        in: "query",
        required: false,
        schema: {
          description:
            "'true' and 'false' filter on serving state, the flag's `active` column.",
          enum: ["STALE", "false", "true"],
          type: "string",
        },
      },
      {
        name: "archived",
        in: "query",
        required: false,
        schema: {
          description: "Filter by archived state.",
          enum: ["false", "true"],
          type: "string",
        },
      },
      {
        name: "created_by_id",
        in: "query",
        required: false,
        schema: {
          description: "Filter by the user(s) who created the feature flag.",
          type: "string",
        },
      },
      {
        name: "deleted",
        in: "query",
        required: false,
        schema: {
          description:
            "Pass `true` to list only soft-deleted flags, which can be restored, archived or not.",
          enum: ["false", "true"],
          type: "string",
        },
      },
      {
        name: "eligible_for_experiment",
        in: "query",
        required: false,
        schema: {
          description:
            "When 'true', only return flags that can back an experiment: multivariate with 2-20 variants, or, for a flag with rules, an experiment rule with 2-20 variants.",
          enum: ["true"],
          type: "string",
        },
      },
      {
        name: "evaluation_runtime",
        in: "query",
        required: false,
        schema: {
          description: "Filter feature flags by their evaluation runtime.",
          enum: ["all", "client", "server"],
          type: "string",
        },
      },
      {
        name: "excluded_properties",
        in: "query",
        required: false,
        schema: {
          description:
            "JSON-encoded list of feature flag keys to exclude from the results.",
          type: "string",
        },
      },
      {
        name: "excluded_tags",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded list of tag names to exclude.",
          type: "string",
        },
      },
      {
        name: "has_evaluation_contexts",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter feature flags by presence of evaluation contexts.",
          enum: ["false", "true"],
          type: "string",
        },
      },
      {
        name: "ids",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated flag IDs, at most 200.",
          type: "string",
        },
      },
      {
        name: "key",
        in: "query",
        required: false,
        schema: {
          description: "Filter by exact feature flag key match.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Search by feature flag key or name.",
          type: "string",
        },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description:
            "JSON-encoded list of tag names to filter feature flags by.",
          type: "string",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          enum: ["boolean", "experiment", "multivariant", "remote_config"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          active: {
            description: "Whether the feature flag is active.",
            type: "boolean",
          },
          archived: {
            description: "Whether the flag is archived.",
            type: "boolean",
          },
          bucketing_identifier: {
            description:
              "Identifier used to bucket users into rollout percentages and variants: 'distinct_id' (user ID, the default) or 'device_id'.",
            oneOf: [
              {
                description: "* `distinct_id` - User ID (default)",
                enum: ["distinct_id", "device_id"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          ensure_experience_continuity: {
            description:
              "Whether to persist a user's flag value across the anonymous-to-identified transition (the 'persist across authentication steps' option).",
            type: ["boolean", "null"],
          },
          evaluation_contexts: {
            description:
              "Evaluation contexts that control where this flag evaluates at runtime.",
            items: { type: "string" },
            type: "array",
          },
          evaluation_runtime: {
            description:
              "Where this flag is allowed to evaluate: 'server' (server-side SDKs only), 'client' (client-side SDKs only), or 'all' (both).",
            oneOf: [
              {
                description: "* `server` - Server",
                enum: ["server", "client", "all"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          filters: {
            allOf: [
              {
                properties: {
                  aggregation_group_type_index: {
                    description:
                      "Group type index for group-based feature flags.",
                    type: ["integer", "null"],
                  },
                  early_exit: {
                    default: false,
                    description:
                      "When true, condition evaluation stops at the first matching condition set rather than continuing to evaluate subsequent groups.",
                    type: "boolean",
                  },
                  feature_enrollment: {
                    description:
                      "Whether this flag has early access feature enrollment enabled.",
                    type: ["boolean", "null"],
                  },
                  groups: {
                    description:
                      "Release condition groups for the feature flag.",
                    items: {
                      properties: {
                        aggregation_group_type_index: {
                          description:
                            "Group type index for this condition set.",
                          type: ["integer", "null"],
                        },
                        description: {
                          description:
                            "Display-only name for this release condition group.",
                          type: ["string", "null"],
                        },
                        properties: {
                          description:
                            "Property conditions for this release condition group.",
                          items: {
                            oneOf: [
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Operator used to compare the property value.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "Comparison value for the property filter.",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Existence operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: { description: "Optional value." },
                                },
                                required: ["key", "operator"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Date comparison operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "Date value in ISO format or relative date expression.",
                                    type: "string",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Semantic version comparison operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description: "Semantic version string.",
                                    type: "string",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Multi-contains operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "List of strings to evaluate against.",
                                    items: { type: "string" },
                                    type: "array",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_deleted: {
                                    description:
                                      "Set to true in responses when the cohort is deleted or does not exist.",
                                    type: "boolean",
                                  },
                                  cohort_missing: {
                                    description:
                                      "Set to true in responses when no cohort with this id exists in the project, so it cannot be restored.",
                                    type: "boolean",
                                  },
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Membership operator for cohort properties.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description:
                                      "Cohort property type required for in/not_in operators.",
                                  },
                                  value: {
                                    description:
                                      "Cohort comparison value (single or list, depending on usage).",
                                  },
                                },
                                required: ["key", "operator", "type", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Operator for feature flag dependency evaluation.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description:
                                      "Flag property type required for flag dependency checks.",
                                  },
                                  value: {
                                    description:
                                      "Value to compare flag evaluation against.",
                                  },
                                },
                                required: ["key", "operator", "type", "value"],
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        rollout_percentage: {
                          description:
                            "Rollout percentage for this release condition group.",
                          format: "double",
                          type: "number",
                        },
                        variant: {
                          description:
                            "Variant key override for multivariate flags.",
                          type: ["string", "null"],
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  multivariate: {
                    description:
                      "Multivariate configuration for variant-based rollouts.",
                    oneOf: [
                      {
                        properties: {
                          variants: {
                            description:
                              "Variant definitions for multivariate feature flags.",
                            items: {
                              properties: {
                                key: {
                                  description: "Unique key for this variant.",
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "Human-readable name for this variant.",
                                  type: "string",
                                },
                                rollout_percentage: {
                                  description: "Variant rollout percentage.",
                                  format: "double",
                                  type: "number",
                                },
                              },
                              required: ["key", "rollout_percentage"],
                              type: "object",
                            },
                            type: "array",
                          },
                        },
                        required: ["variants"],
                        type: "object",
                      },
                      { type: "null" },
                    ],
                  },
                  payloads: {
                    additionalProperties: { type: "string" },
                    description:
                      "Optional payload values keyed by variant key.",
                    type: "object",
                  },
                },
                type: "object",
              },
            ],
            description: "Feature flag targeting configuration.",
          },
          is_remote_configuration: {
            description:
              "Whether this flag is a remote configuration flag that delivers a payload rather than gating a feature.",
            type: ["boolean", "null"],
          },
          key: { description: "Feature flag key.", type: "string" },
          name: {
            description:
              "Feature flag description (stored in the `name` field for backwards compatibility).",
            type: "string",
          },
          tags: {
            description: "Organizational tags for this feature flag.",
            items: { type: "string" },
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_all_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/activity/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Number of items per page, at most 1000",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 1,
          description: "Page number",
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_evaluation_reasons_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/evaluation_reasons/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "distinct_id",
        in: "query",
        required: true,
        schema: {
          description: "User distinct ID",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "flag_keys",
        in: "query",
        required: false,
        schema: {
          description: "Optional list of flag keys to scope the response to.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "groups",
        in: "query",
        required: false,
        schema: {
          default: "{}",
          description:
            "Groups for feature flag evaluation (JSON object string)",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_matching_ids_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/matching_ids/",
    summary: "Get IDs of all feature flags matching the current filters.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_my_flags_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/my_flags/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "flag_keys",
        in: "query",
        required: false,
        schema: {
          description: "Optional list of flag keys to scope the response to.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "groups",
        in: "query",
        required: false,
        schema: {
          default: "{}",
          description:
            "Groups for feature flag evaluation (JSON object string)",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_user_blast_radius_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/user_blast_radius/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          condition: {
            additionalProperties: true,
            description: "The release condition to evaluate",
            type: "object",
          },
          group_type_index: {
            description:
              "Group type index for group-based flags (null for person-based flags)",
            type: ["integer", "null"],
          },
        },
        required: ["condition"],
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_update",
    method: "PUT",
    path: "/api/projects/{project_id}/feature_flags/{id}/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Serializer mixin that handles tags for objects.",
        properties: {
          _create_in_folder: { type: "string" },
          active: { type: "boolean" },
          analytics_dashboards: { items: { type: "integer" }, type: "array" },
          archived: {
            description: "Whether the flag is archived.",
            type: "boolean",
          },
          bucketing_identifier: {
            description:
              "Identifier used for bucketing users into rollout and variants",
            oneOf: [
              {
                description: "* `distinct_id` - User ID (default)",
                enum: ["distinct_id", "device_id"],
                type: "string",
              },
              { enum: [""] },
              { type: "null" },
            ],
          },
          creation_context: {
            allOf: [
              {
                description: "* `feature_flags` - feature_flags",
                enum: [
                  "feature_flags",
                  "experiments",
                  "surveys",
                  "early_access_features",
                  "web_experiments",
                  "product_tours",
                ],
                type: "string",
              },
            ],
            description: "Indicates the origin product of the feature flag.",
          },
          deleted: { type: "boolean" },
          ensure_experience_continuity: { type: ["boolean", "null"] },
          evaluation_contexts: { items: {}, type: "array" },
          evaluation_runtime: {
            description:
              "Specifies where this feature flag should be evaluated",
            oneOf: [
              {
                description: "* `server` - Server",
                enum: ["server", "client", "all"],
                type: "string",
              },
              { enum: [""] },
              { type: "null" },
            ],
          },
          filters: { additionalProperties: true, type: "object" },
          has_encrypted_payloads: { type: ["boolean", "null"] },
          has_enriched_analytics: { type: ["boolean", "null"] },
          is_remote_configuration: { type: ["boolean", "null"] },
          key: { maxLength: 400, type: "string" },
          name: {
            description:
              "contains the description for the flag (field name `name` is kept for backwards-compatibility)",
            type: "string",
          },
          tags: { items: {}, type: "array" },
          version: { default: 0, type: "integer" },
        },
        required: ["key"],
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/feature_flags/{id}/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          active: {
            description: "Whether the feature flag is active.",
            type: "boolean",
          },
          archived: {
            description: "Whether the flag is archived.",
            type: "boolean",
          },
          ask_rollback_reason: {
            default: false,
            description:
              "When true, the edit lowers the flag's exposure, and the request sends no `rollback_reason`, the flag is not saved and the response is a 409 with the code `rollback_reason_required`.",
            type: "boolean",
          },
          bucketing_identifier: {
            description:
              "Identifier used to bucket users into rollout percentages and variants: 'distinct_id' (user ID, the default) or 'device_id'.",
            oneOf: [
              {
                description: "* `distinct_id` - User ID (default)",
                enum: ["distinct_id", "device_id"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          ensure_experience_continuity: {
            description:
              "Whether to persist a user's flag value across the anonymous-to-identified transition (the 'persist across authentication steps' option).",
            type: ["boolean", "null"],
          },
          evaluation_contexts: {
            description:
              "Evaluation contexts that control where this flag evaluates at runtime.",
            items: { type: "string" },
            type: "array",
          },
          evaluation_runtime: {
            description:
              "Where this flag is allowed to evaluate: 'server' (server-side SDKs only), 'client' (client-side SDKs only), or 'all' (both).",
            oneOf: [
              {
                description: "* `server` - Server",
                enum: ["server", "client", "all"],
                type: "string",
              },
              { type: "null" },
            ],
          },
          filters: {
            allOf: [
              {
                properties: {
                  aggregation_group_type_index: {
                    description:
                      "Group type index for group-based feature flags.",
                    type: ["integer", "null"],
                  },
                  early_exit: {
                    default: false,
                    description:
                      "When true, condition evaluation stops at the first matching condition set rather than continuing to evaluate subsequent groups.",
                    type: "boolean",
                  },
                  feature_enrollment: {
                    description:
                      "Whether this flag has early access feature enrollment enabled.",
                    type: ["boolean", "null"],
                  },
                  groups: {
                    description:
                      "Release condition groups for the feature flag.",
                    items: {
                      properties: {
                        aggregation_group_type_index: {
                          description:
                            "Group type index for this condition set.",
                          type: ["integer", "null"],
                        },
                        description: {
                          description:
                            "Display-only name for this release condition group.",
                          type: ["string", "null"],
                        },
                        properties: {
                          description:
                            "Property conditions for this release condition group.",
                          items: {
                            oneOf: [
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Operator used to compare the property value.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "Comparison value for the property filter.",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Existence operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: { description: "Optional value." },
                                },
                                required: ["key", "operator"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Date comparison operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "Date value in ISO format or relative date expression.",
                                    type: "string",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Semantic version comparison operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description: "Semantic version string.",
                                    type: "string",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description: "Multi-contains operator.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description: "Property filter type.",
                                  },
                                  value: {
                                    description:
                                      "List of strings to evaluate against.",
                                    items: { type: "string" },
                                    type: "array",
                                  },
                                },
                                required: ["key", "operator", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_deleted: {
                                    description:
                                      "Set to true in responses when the cohort is deleted or does not exist.",
                                    type: "boolean",
                                  },
                                  cohort_missing: {
                                    description:
                                      "Set to true in responses when no cohort with this id exists in the project, so it cannot be restored.",
                                    type: "boolean",
                                  },
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Membership operator for cohort properties.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description:
                                      "Cohort property type required for in/not_in operators.",
                                  },
                                  value: {
                                    description:
                                      "Cohort comparison value (single or list, depending on usage).",
                                  },
                                },
                                required: ["key", "operator", "type", "value"],
                                type: "object",
                              },
                              {
                                properties: {
                                  cohort_name: {
                                    description:
                                      "Resolved cohort name for cohort-type filters.",
                                    type: ["string", "null"],
                                  },
                                  group_type_index: {
                                    description:
                                      "Group type index a `group` filter reads properties from.",
                                    type: ["integer", "null"],
                                  },
                                  key: {
                                    description:
                                      "Property key used in this feature flag condition.",
                                    type: "string",
                                  },
                                  operator: {
                                    allOf: [{}],
                                    description:
                                      "Operator for feature flag dependency evaluation.",
                                  },
                                  type: {
                                    allOf: [{}],
                                    description:
                                      "Flag property type required for flag dependency checks.",
                                  },
                                  value: {
                                    description:
                                      "Value to compare flag evaluation against.",
                                  },
                                },
                                required: ["key", "operator", "type", "value"],
                                type: "object",
                              },
                            ],
                          },
                          type: "array",
                        },
                        rollout_percentage: {
                          description:
                            "Rollout percentage for this release condition group.",
                          format: "double",
                          type: "number",
                        },
                        variant: {
                          description:
                            "Variant key override for multivariate flags.",
                          type: ["string", "null"],
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  multivariate: {
                    description:
                      "Multivariate configuration for variant-based rollouts.",
                    oneOf: [
                      {
                        properties: {
                          variants: {
                            description:
                              "Variant definitions for multivariate feature flags.",
                            items: {
                              properties: {
                                key: {
                                  description: "Unique key for this variant.",
                                  type: "string",
                                },
                                name: {
                                  description:
                                    "Human-readable name for this variant.",
                                  type: "string",
                                },
                                rollout_percentage: {
                                  description: "Variant rollout percentage.",
                                  format: "double",
                                  type: "number",
                                },
                              },
                              required: ["key", "rollout_percentage"],
                              type: "object",
                            },
                            type: "array",
                          },
                        },
                        required: ["variants"],
                        type: "object",
                      },
                      { type: "null" },
                    ],
                  },
                  payloads: {
                    additionalProperties: { type: "string" },
                    description:
                      "Optional payload values keyed by variant key.",
                    type: "object",
                  },
                },
                type: "object",
              },
            ],
            description: "Feature flag targeting configuration.",
          },
          is_remote_configuration: {
            description:
              "Whether this flag is a remote configuration flag that delivers a payload rather than gating a feature.",
            type: ["boolean", "null"],
          },
          key: { description: "Feature flag key.", type: "string" },
          name: {
            description:
              "Feature flag description (stored in the `name` field for backwards compatibility).",
            type: "string",
          },
          rollback_reason: {
            description:
              "Why this edit lowers the flag's exposure, for example a rollback after errors.",
            oneOf: [
              {
                description: "* `errors` - Errors or bugs",
                enum: [
                  "errors",
                  "metrics",
                  "planned",
                  "wrong_configuration",
                  "other",
                ],
                type: "string",
              },
              { type: "null" },
            ],
          },
          rollback_reason_note: {
            description: "A free-text note for `rollback_reason`.",
            maxLength: 1000,
            type: ["string", "null"],
          },
          tags: {
            description: "Organizational tags for this feature flag.",
            items: { type: "string" },
            type: "array",
          },
          version: {
            description:
              "The `version` from your most recent read of this flag.",
            minimum: 0,
            type: "integer",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/feature_flags/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/activity/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Number of items per page, at most 1000",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 1,
          description: "Page number",
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_analyze_code_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/analyze_code/",
    summary:
      "Start a read-only analysis of where the project's GitHub repository checks this flag.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          repository: {
            description:
              "GitHub repository to analyze, as `organization/repository`.",
            maxLength: 255,
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_archive_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/archive/",
    summary: "Archive a feature flag, hiding it from the default flag list.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_code_analysis_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/code_analysis/",
    summary:
      "The latest code analysis of this flag: where the project's GitHub repository checks the flag, and",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_code_analysis_target_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/code_analysis_target/",
    summary: "Repository a code analysis of this flag would read.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "repository",
        in: "query",
        required: false,
        schema: {
          description: "Repository to check, as `organization/repository`.",
          maxLength: 255,
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_create_static_cohort_for_flag_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/create_static_cohort_for_flag/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_dependent_flags_list",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/dependent_flags/",
    summary: "Get other active flags that depend on this flag.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_disable_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/disable/",
    summary: "Disable a feature flag.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          version: {
            description:
              "The `version` from your most recent read of this flag.",
            minimum: 0,
            type: ["integer", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_enable_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/enable/",
    summary: "Enable a feature flag.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          version: {
            description:
              "The `version` from your most recent read of this flag.",
            minimum: 0,
            type: ["integer", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_open_cleanup_pr_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/open_cleanup_pr/",
    summary:
      "Open a draft pull request that removes this stale flag's checks from the code.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          keep_outcome: {
            description:
              "Outcome whose code to keep: `enabled`, `disabled`, or a variant key from `cleanup.outcome_options`.",
            maxLength: 400,
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_remote_config_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/remote_config/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_roll_out_to_everyone_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/roll_out_to_everyone/",
    summary: "Serve a feature flag to every user.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          variant_key: {
            description: "The variant every user gets.",
            type: ["string", "null"],
          },
          version: {
            description:
              "The `version` from your most recent read of this flag.",
            minimum: 0,
            type: ["integer", "null"],
          },
        },
        required: ["version"],
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_set_release_condition_rollout_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/set_release_condition_rollout/",
    summary:
      "Set what percentage of one release condition's audience a feature flag is served to.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          condition_index: {
            description:
              "Zero-based position of the release condition in `filters.groups`, counted from the read that produced `version`.",
            minimum: 0,
            type: "integer",
          },
          rollout_percentage: {
            description:
              "Percentage of the users matching that condition who are served the flag, 0 through 100.",
            format: "double",
            maximum: 100,
            minimum: 0,
            type: "number",
          },
          version: {
            description:
              "The `version` from your most recent read of this flag.",
            minimum: 0,
            type: ["integer", "null"],
          },
        },
        required: ["condition_index", "rollout_percentage", "version"],
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_status_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/status/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_test_evaluation_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/test_evaluation/",
    summary:
      "Test feature flag evaluation against a specific user at an optional point in time.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          distinct_id: {
            description:
              "User distinct ID to test against (mutually exclusive with person_id)",
            type: "string",
          },
          groups: {
            description:
              "Groups for feature flag evaluation (JSON object, defaults to empty dict)",
          },
          person_id: {
            description:
              "Person ID to test against (mutually exclusive with distinct_id)",
            type: "string",
          },
          timestamp: {
            description:
              "Optional point-in-time to evaluate the flag against — both flag conditions and person properties are reconstructed as they existed at that timestamp.",
            format: "date-time",
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "feature_flags_unarchive_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/unarchive/",
    summary: "Restore an archived feature flag to the default flag list.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "feature_flags_versions_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/feature_flags/{id}/versions/{version_number}/",
    summary: "Create, read, update and delete feature flags.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "version_number",
        in: "path",
        required: true,
        schema: {
          description: "The version number to reconstruct.",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "feature_flags_versions_restore_create",
    method: "POST",
    path: "/api/projects/{project_id}/feature_flags/{id}/versions/{version_number}/restore/",
    summary: "Restore a past version of a feature flag.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this feature flag.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "version_number",
        in: "path",
        required: true,
        schema: {
          description: "The past version to restore.",
          type: "integer",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          ask_rollback_reason: {
            default: false,
            description:
              "When true, the edit lowers the flag's exposure, and the request sends no `rollback_reason`, the flag is not saved and the response is a 409 with the code `rollback_reason_required`.",
            type: "boolean",
          },
          rollback_reason: {
            description:
              "Why this edit lowers the flag's exposure, for example a rollback after errors.",
            oneOf: [
              {
                description: "* `errors` - Errors or bugs",
                enum: [
                  "errors",
                  "metrics",
                  "planned",
                  "wrong_configuration",
                  "other",
                ],
                type: "string",
              },
              { type: "null" },
            ],
          },
          rollback_reason_note: {
            description: "A free-text note for `rollback_reason`.",
            maxLength: 1000,
            type: ["string", "null"],
          },
          version: {
            description:
              "The flag's current `version`, from your most recent read of it.",
            minimum: 0,
            type: ["integer", "null"],
          },
        },
        required: ["version"],
        type: "object",
      },
    },
  },
  {
    id: "health_issues_list",
    method: "GET",
    path: "/api/projects/{project_id}/health_issues/",
    summary: "List health issues",
    parameters: [
      {
        name: "dismissed",
        in: "query",
        required: false,
        schema: { description: "Filter by dismissed state.", type: "boolean" },
      },
      {
        name: "kind",
        in: "query",
        required: false,
        schema: {
          description: "Only return issues from this check kind (e.g.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 250,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "severity",
        in: "query",
        required: false,
        schema: {
          description: "Only return issues with this severity.",
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description: "Only return issues with this status.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "health_issues_refresh_create",
    method: "POST",
    path: "/api/projects/{project_id}/health_issues/refresh/",
    summary: "health_issues_refresh_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "health_issues_summary_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/health_issues/summary/",
    summary: "Summarize active health issues",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "health_issues_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/health_issues/{id}/",
    summary: "Get a health issue",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this health issue.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "health_issues_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/health_issues/{id}/",
    summary: "health_issues_partial_update",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this health issue.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          dismissed: {
            description:
              "Whether a user has dismissed this issue from the Health UI.",
            type: "boolean",
          },
          snoozed_until: {
            description:
              "When the issue's snooze ends, or null if it isn't snoozed.",
            type: ["string", "null"],
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "health_issues_resolve_create",
    method: "POST",
    path: "/api/projects/{project_id}/health_issues/{id}/resolve/",
    summary: "health_issues_resolve_create",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this health issue.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          dismissed: {
            description:
              "Whether a user has dismissed this issue from the Health UI.",
            type: "boolean",
          },
          snoozed_until: {
            description:
              "When the issue's snooze ends, or null if it isn't snoozed.",
            type: ["string", "null"],
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "insights_list",
    method: "GET",
    path: "/api/projects/{project_id}/insights/",
    summary: "insights_list",
    parameters: [
      {
        name: "basic",
        in: "query",
        required: false,
        schema: {
          description:
            "Return basic insight metadata only (no results, faster).",
          type: "boolean",
        },
      },
      {
        name: "created_by",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded array of user IDs.",
          type: "string",
        },
      },
      {
        name: "created_date_from",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `created_at > created_date_from`.",
          type: "string",
        },
      },
      {
        name: "created_date_to",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `created_at < created_date_to`.",
          type: "string",
        },
      },
      {
        name: "dashboards",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded array of dashboard IDs.",
          type: "string",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `last_modified_at > date_from`.",
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `last_modified_at < date_to`.",
          type: "string",
        },
      },
      {
        name: "display",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated chart types, e.g.",
          type: "string",
        },
      },
      {
        name: "exclude_bi",
        in: "query",
        required: false,
        schema: {
          description:
            "Exclude Business intelligence worksheets from the insight list.",
          type: "boolean",
        },
      },
      {
        name: "favorited",
        in: "query",
        required: false,
        schema: {
          description:
            "Include this parameter (any value) to restrict results to insights marked as favorited.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "insight",
        in: "query",
        required: false,
        schema: {
          description: "Restrict to a single insight type.",
          enum: [
            "BI",
            "FUNNELS",
            "JOURNEYS",
            "JSON",
            "LIFECYCLE",
            "PATHS",
            "RETENTION",
            "SQL",
            "STICKINESS",
            "TRENDS",
          ],
          type: "string",
        },
      },
      {
        name: "last_viewed_date_from",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `last_viewed_at > last_viewed_date_from`.",
          type: "string",
        },
      },
      {
        name: "last_viewed_date_to",
        in: "query",
        required: false,
        schema: {
          description: "Filter by `last_viewed_at < last_viewed_date_to`.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "order",
        in: "query",
        required: false,
        schema: {
          description:
            "Sort by an insight field, with a leading minus for descending order.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "refresh",
        in: "query",
        required: false,
        schema: {
          default: "force_cache",
          description:
            "Whether to refresh the retrieved insights, how aggressively, and if sync or async:",
          enum: [
            "async",
            "async_except_on_cache_miss",
            "blocking",
            "force_async",
            "force_blocking",
            "force_cache",
            "lazy_async",
          ],
          type: "string",
        },
      },
      {
        name: "saved",
        in: "query",
        required: false,
        schema: {
          description:
            "When truthy, restricts results to insights that are saved (or attached to a visible dashboard).",
          type: "boolean",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description:
            "Search term matched across name, derived_name, description, and tag names.",
          type: "string",
        },
      },
      {
        name: "short_id",
        in: "query",
        required: false,
        schema: { type: "string" },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded array of tag names.",
          type: "string",
        },
      },
      {
        name: "user",
        in: "query",
        required: false,
        schema: {
          description:
            "Include this parameter (any value) to restrict results to insights created by the authenticated user.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "insights_all_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/activity/",
    summary:
      "Project-wide audit trail across all insights the current user can view — who created, edited, deleted, or restored insights, what changed (with before/after diffs), and when.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: { description: "Page size.", type: "integer" },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: { description: "1-indexed page number.", type: "integer" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_my_last_viewed_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/my_last_viewed/",
    summary:
      "Returns basic details about the last 5 insights viewed by this user.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_trending_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/trending/",
    summary:
      "Returns insights ranked by view count over the last N days (default 7), highest first.",
    parameters: [
      {
        name: "days",
        in: "query",
        required: false,
        schema: {
          description: "Time window in days to compute view counts over.",
          type: "integer",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Maximum number of insights to return.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_viewed_create",
    method: "POST",
    path: "/api/projects/{project_id}/insights/viewed/",
    summary:
      "Record that the current user has just viewed one or more insights.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          insight_ids: {
            description:
              "Insight IDs that were just viewed by the current user.",
            items: { type: "integer" },
            maxItems: 2500,
            type: "array",
          },
        },
        required: ["insight_ids"],
        type: "object",
      },
    },
  },
  {
    id: "insights_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/{id}/",
    summary: "insights_retrieve",
    parameters: [
      {
        name: "filters_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override the insight's filters for this request only (not persisted).",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "from_dashboard",
        in: "query",
        required: false,
        schema: {
          description:
            "Only if loading an insight in the context of a dashboard: The relevant dashboard's ID.",
          type: "integer",
        },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description:
            "Numeric primary key or 8-character `short_id` (for example `AaVQ8Ijw`) identifying the insight.",
          oneOf: [{ type: "integer" }, { type: "string" }],
        },
      },
      {
        name: "include_dashboards",
        in: "query",
        required: false,
        schema: {
          description:
            "Opt in to receiving the deprecated `dashboards` field in insight payloads.",
          type: "boolean",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "refresh",
        in: "query",
        required: false,
        schema: {
          default: "force_cache",
          description:
            "Whether to refresh the insight, how aggresively, and if sync or async:",
          enum: [
            "async",
            "async_except_on_cache_miss",
            "blocking",
            "force_async",
            "force_blocking",
            "force_cache",
            "lazy_async",
          ],
          type: "string",
        },
      },
      {
        name: "variables_override",
        in: "query",
        required: false,
        schema: {
          description:
            "Object (or pre-encoded JSON string) to override the insight's HogQL variables for this request only (not persisted).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/insights/{id}/",
    summary: "Hard delete of this model is not allowed.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description:
            "Numeric primary key or 8-character `short_id` (for example `AaVQ8Ijw`) identifying the insight.",
          oneOf: [{ type: "integer" }, { type: "string" }],
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/{id}/activity/",
    summary:
      "Audit trail for a single insight — every change made to it, by whom, and when.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this insight.",
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: { description: "Page size.", type: "integer" },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: { description: "1-indexed page number.", type: "integer" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_thresholds_list",
    method: "GET",
    path: "/api/projects/{project_id}/insights/{insight_id}/thresholds/",
    summary: "The insight's thresholds, each with the alerts that use it.",
    parameters: [
      {
        name: "insight_id",
        in: "path",
        required: true,
        schema: { type: "integer" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "insights_thresholds_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/insights/{insight_id}/thresholds/{id}/",
    summary: "One of the insight's thresholds, with the alerts that use it.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this threshold.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "insight_id",
        in: "path",
        required: true,
        schema: { type: "integer" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_alerts_list",
    method: "GET",
    path: "/api/projects/{project_id}/logs/alerts/",
    summary: "logs_alerts_list",
    parameters: [
      {
        name: "created_by",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return log alerts created by the user with this UUID.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_alerts_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/logs/alerts/{id}/",
    summary: "logs_alerts_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description:
            "A UUID string identifying this logs alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_alerts_events_list",
    method: "GET",
    path: "/api/projects/{project_id}/logs/alerts/{id}/events/",
    summary: "Paginated event history for this alert, newest first.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description:
            "A UUID string identifying this logs alert configuration.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_anomalies_scan_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/anomalies/scan/",
    summary: "Scan a service's logs for volume anomalies",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the evaluation window (ISO 8601).",
                    format: "date-time",
                    type: "string",
                  },
                  date_to: {
                    description:
                      "End of the evaluation window (ISO 8601), clamped to now.",
                    format: "date-time",
                    type: "string",
                  },
                },
                required: ["date_from", "date_to"],
                type: "object",
              },
            ],
            description: "Evaluation window to scan for anomalies.",
          },
          serviceName: {
            description: "Service to scan (the log record's service_name).",
            type: "string",
          },
        },
        required: ["dateRange", "serviceName"],
        type: "object",
      },
    },
  },
  {
    id: "logs_anomalies_series_bands_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/anomalies/series_bands/",
    summary: "Per-series log volume with expected bands",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the window.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "End of the window.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Window to chart.",
          },
          intervalMinutes: {
            description: "Display grain in minutes for buckets and bands.",
            oneOf: [
              {
                description: "* `5` - 5",
                enum: [5, 15, 30, 60],
                type: "integer",
              },
              { type: "null" },
            ],
          },
          serviceName: {
            description:
              "Service whose per-series volume to chart (the log record's service_name).",
            type: "string",
          },
        },
        required: ["serviceName"],
        type: "object",
      },
    },
  },
  {
    id: "logs_attributes_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/logs/attributes/",
    summary: "logs_attributes_retrieve",
    parameters: [
      {
        name: "attribute_type",
        in: "query",
        required: false,
        schema: {
          description:
            'Type of attributes: "log" for log attributes, "resource" for resource attributes.',
          enum: ["log", "resource"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "dateRange",
        in: "query",
        required: false,
        schema: {
          properties: {
            date_from: {
              description: "Start of the date range.",
              type: ["string", "null"],
            },
            date_to: {
              description: "End of the date range.",
              type: ["string", "null"],
            },
          },
          type: "object",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Start of the range as a top-level parameter.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "End of the range as a top-level parameter.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "filterGroup",
        in: "query",
        required: false,
        schema: {
          default: [],
          description:
            "Property filters to narrow which logs are scanned for attributes.",
          items: {
            properties: {
              key: { description: "Attribute key.", type: "string" },
              operator: {
                allOf: [
                  {
                    description: "* `exact` - exact",
                    enum: [
                      "exact",
                      "is_not",
                      "icontains",
                      "not_icontains",
                      "starts_with",
                      "not_starts_with",
                      "ends_with",
                      "not_ends_with",
                      "regex",
                      "not_regex",
                      "gt",
                      "lt",
                      "is_date_exact",
                      "is_date_before",
                      "is_date_after",
                      "is_set",
                      "is_not_set",
                    ],
                    type: "string",
                  },
                ],
                description: "Comparison operator.",
              },
              type: {
                allOf: [
                  {
                    description: "* `log` - log",
                    enum: ["log", "log_attribute", "log_resource_attribute"],
                    type: "string",
                  },
                ],
                description: '"log" filters the log body/message.',
              },
              value: { description: "Value to compare against." },
            },
            required: ["key", "operator", "type"],
            type: "object",
          },
          type: "array",
        },
      },
      {
        name: "keys",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated list of attribute keys.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Max results (default: 100)",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "Pagination offset (default: 0)",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Search filter for attribute names",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "search_values",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "When true, the search query also matches attribute values (not just keys).",
          type: "boolean",
        },
      },
      {
        name: "serviceNames",
        in: "query",
        required: false,
        schema: {
          default: [],
          description:
            "Filter attributes to those appearing in logs from these services.",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "logs_context_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/context/",
    summary: "logs_context_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  after: {
                    description:
                      "`next_cursor` of a previous call with the same anchor.",
                    type: "string",
                  },
                  anchor: {
                    allOf: [
                      {
                        properties: {
                          around: {
                            description: "ISO 8601 time hint.",
                            format: "date-time",
                            type: "string",
                          },
                          attribute: {
                            allOf: [
                              {
                                properties: {
                                  key: {
                                    description: "Log attribute key, e.g.",
                                    type: "string",
                                  },
                                  value: {
                                    description:
                                      "Exact attribute value to follow.",
                                    type: "string",
                                  },
                                },
                                required: ["key", "value"],
                                type: "object",
                              },
                            ],
                            description:
                              "Follow every log with this attribute value.",
                          },
                          logUuid: {
                            description: "uuid of one log line.",
                            type: "string",
                          },
                          timestamp: {
                            description:
                              "ISO 8601 timestamp of the `logUuid` log line.",
                            format: "date-time",
                            type: "string",
                          },
                          traceId: {
                            description:
                              "Trace id, 32 hex characters or base64.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Exactly one anchor: a log line, a trace, or an attribute value.",
                  },
                  include: {
                    description:
                      '"spans" adds spans_summary for a trace anchor.',
                    items: {
                      description: "* `spans` - Spans",
                      enum: ["spans"],
                      type: "string",
                    },
                    type: "array",
                  },
                  limit: {
                    default: 100,
                    description: "Maximum timeline rows.",
                    maximum: 500,
                    minimum: 1,
                    type: "integer",
                  },
                  padding: {
                    description:
                      'Time on each side of the anchor: "30s", "5m", "1h" (max 6h).',
                    type: "string",
                  },
                  serviceNames: {
                    description: "Restrict the timeline to these services.",
                    items: { type: "string" },
                    type: "array",
                  },
                  severityLevels: {
                    description: "Keep only these severities in the timeline.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                required: ["anchor"],
                type: "object",
              },
            ],
            description: "The context query.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_count_ranges_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/count-ranges/",
    summary: "logs_count_ranges_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Window to bucket.",
                  },
                  filterGroup: {
                    description: "Property filters applied before bucketing.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  searchTerm: {
                    description: "Full-text search across log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                  targetBuckets: {
                    default: 10,
                    description: "Approximate number of buckets to return.",
                    maximum: 100,
                    minimum: 1,
                    type: "integer",
                  },
                },
                type: "object",
              },
            ],
            description: "The bucketed-count query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_count_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/count/",
    summary: "logs_count_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the count.",
                  },
                  filterGroup: {
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The count query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_explainLogWithAI_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/explainLogWithAI/",
    summary: "Explain a log entry using AI.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          force_refresh: {
            default: false,
            description: "Force regenerate explanation, bypassing cache",
            type: "boolean",
          },
          timestamp: {
            description:
              "Timestamp of the log entry (used for efficient lookup)",
            format: "date-time",
            type: "string",
          },
          uuid: {
            description: "UUID of the log entry to explain",
            type: "string",
          },
        },
        required: ["timestamp", "uuid"],
        type: "object",
      },
    },
  },
  {
    id: "logs_export_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/export/",
    summary: "logs_export_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_facet_values_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/facet_values/",
    summary: "logs_facet_values_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range.",
                  },
                  facetAttribute: {
                    description: "Log attribute key to facet on (e.g.",
                    type: ["string", "null"],
                  },
                  facetField: {
                    description: "Top-level column to facet on.",
                    oneOf: [
                      {
                        description: "* `severity_text` - severity_text",
                        enum: ["severity_text", "service_name"],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  facetResourceAttribute: {
                    description: "Resource attribute key to facet on (e.g.",
                    type: ["string", "null"],
                  },
                  facetSearch: {
                    description:
                      "Type-ahead filter over the faceted field's own values (case-insensitive substring match).",
                    type: "string",
                  },
                  filterGroup: {
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  personId: {
                    description:
                      "Scope counts to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    description:
                      "Filter by service names (ignored when faceting on service_name).",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope counts to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    description:
                      "Filter by log severity levels (ignored when faceting on severity_text).",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The facet values query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_group_by_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/group-by/",
    summary: "logs_group_by_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range to aggregate over.",
                  },
                  filterGroup: {
                    description: "Property filters applied before grouping.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  groupBy: {
                    description:
                      "The key to group logs by — an attribute key (e.g.",
                    type: "string",
                  },
                  groupBySource: {
                    allOf: [
                      {
                        description: "* `log` - log",
                        enum: ["log", "resource", "column", "body"],
                        type: "string",
                      },
                    ],
                    default: "log",
                    description:
                      'Where the grouping key lives: "log" for log-level attributes, "resource" for resource-level attributes, "column" for top-level log fields, "body" for a JSON path into the body.',
                  },
                  groupBys: {
                    description:
                      "Ordered group-by dimensions to combine (a group is one combination of per-dimension values), up to 4.",
                    items: {
                      properties: {
                        key: {
                          description:
                            "The key this dimension groups by — an attribute key (e.g.",
                          type: "string",
                        },
                        source: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: ["log", "resource", "column", "body"],
                              type: "string",
                            },
                          ],
                          default: "log",
                          description:
                            'Where this dimension\'s key lives: "log" for log-level attributes, "resource" for resource-level attributes, "column" for top-level log fields, "body" for a JSON path into the body.',
                        },
                      },
                      required: ["key"],
                      type: "object",
                    },
                    maxItems: 4,
                    minItems: 1,
                    type: "array",
                  },
                  limit: {
                    default: 100,
                    description:
                      "Maximum number of groups to return (top-N by orderGroupsBy).",
                    maximum: 500,
                    minimum: 1,
                    type: "integer",
                  },
                  orderGroupsBy: {
                    allOf: [
                      {
                        description: "* `log_count` - log_count",
                        enum: ["log_count", "error_count", "last_seen"],
                        type: "string",
                      },
                    ],
                    default: "log_count",
                    description:
                      'Aggregate to rank groups by (descending): "log_count" for the noisiest groups, "error_count" for the most failing, "last_seen" for the most recent.',
                  },
                  personId: {
                    description:
                      "Scope grouping to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description:
                      "Full-text search term to filter log bodies before grouping.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Restrict grouping to these service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope grouping to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    description:
                      "Filter by log severity levels before grouping.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The group-by query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_has_logs_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/logs/has_logs/",
    summary: "logs_has_logs_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "logs_impact_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/impact/",
    summary: "logs_impact_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the count.",
                  },
                  filterGroup: {
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The impact query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_natural_language_query_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/natural_language_query/",
    summary:
      "Turn a plain-language request into ranked log viewer filter candidates.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the date range.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "End of the date range.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "The viewer's current date range.",
          },
          query: {
            description:
              "The plain-language request, for example 'error logs from checkout in the last 2 hours'.",
            maxLength: 500,
            type: "string",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_patterns_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/patterns/",
    summary: "logs_patterns_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range to mine patterns from.",
                  },
                  filterGroup: {
                    description: "Property filters applied before mining.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  personId: {
                    description:
                      "Scope mining to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description:
                      "Full-text search term to filter log bodies before mining.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Restrict mining to these service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope mining to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels before mining.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The patterns query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_patterns_diff_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/patterns_diff/",
    summary: "logs_patterns_diff_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          baselineDateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the date range.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "End of the date range.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Baseline window to compare against.",
          },
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range to mine patterns from.",
                  },
                  filterGroup: {
                    description: "Property filters applied before mining.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  limit: {
                    description:
                      "Return at most this many entries, most interesting first.",
                    maximum: 500,
                    minimum: 1,
                    type: ["integer", "null"],
                  },
                  personId: {
                    description:
                      "Scope mining to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description:
                      "Full-text search term to filter log bodies before mining.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Restrict mining to these service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope mining to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels before mining.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description:
              "The patterns query for the current (foreground) window: date range plus any severity/service/search/property filters.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_query_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/query/",
    summary: "logs_query_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  after: {
                    description: "Pagination cursor from previous response.",
                    type: "string",
                  },
                  customColumns: {
                    default: [],
                    description:
                      "Custom column expressions evaluated per log row.",
                    items: { type: "string" },
                    type: "array",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the query.",
                  },
                  excludeAttributes: {
                    default: false,
                    description:
                      "Omit the per-log attributes and resource_attributes maps from results to keep payloads compact.",
                    type: "boolean",
                  },
                  filterGroup: {
                    allOf: [
                      {
                        oneOf: [
                          {
                            items: {
                              properties: {
                                key: {
                                  description: "Attribute key.",
                                  type: "string",
                                },
                                operator: {
                                  allOf: [
                                    {
                                      description: "* `exact` - exact",
                                      enum: [
                                        "exact",
                                        "is_not",
                                        "icontains",
                                        "not_icontains",
                                        "starts_with",
                                        "not_starts_with",
                                        "ends_with",
                                        "not_ends_with",
                                        "regex",
                                        "not_regex",
                                        "gt",
                                        "lt",
                                        "is_date_exact",
                                        "is_date_before",
                                        "is_date_after",
                                        "is_set",
                                        "is_not_set",
                                      ],
                                      type: "string",
                                    },
                                  ],
                                  description: "Comparison operator.",
                                },
                                type: {
                                  allOf: [
                                    {
                                      description: "* `log` - log",
                                      enum: [
                                        "log",
                                        "log_attribute",
                                        "log_resource_attribute",
                                      ],
                                      type: "string",
                                    },
                                  ],
                                  description:
                                    '"log" filters the log body/message.',
                                },
                                value: {
                                  description: "Value to compare against.",
                                },
                              },
                              required: ["key", "operator", "type"],
                              type: "object",
                            },
                            type: "array",
                          },
                          {
                            properties: {
                              type: {
                                allOf: [
                                  { enum: ["AND", "OR"], type: "string" },
                                ],
                                description:
                                  "How to combine the groups in `values`.",
                              },
                              values: {
                                description: "Groups of property filters.",
                                items: {
                                  properties: {
                                    type: {
                                      allOf: [{}],
                                      description:
                                        "How to combine the filters in `values`.",
                                    },
                                    values: {
                                      description:
                                        "Property filters in this group.",
                                      items: {},
                                      type: "array",
                                    },
                                  },
                                  required: ["type", "values"],
                                  type: "object",
                                },
                                type: "array",
                              },
                            },
                            required: ["type", "values"],
                            type: "object",
                          },
                        ],
                      },
                    ],
                    description: "Property filters for the query.",
                  },
                  limit: {
                    default: 100,
                    description: "Max results.",
                    minimum: 1,
                    type: "integer",
                  },
                  orderBy: {
                    allOf: [
                      {
                        description: "* `latest` - latest",
                        enum: ["latest", "earliest"],
                        type: "string",
                      },
                    ],
                    description: "Order results by timestamp.",
                  },
                  personId: {
                    description:
                      "Scope results to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    default: [],
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope results to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    default: [],
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The logs query to execute.",
          },
          trigger: {
            allOf: [
              {
                description: "* `initial_load` - initial_load",
                enum: [
                  "initial_load",
                  "filter_change",
                  "filters_restored",
                  "sort_change",
                  "column_change",
                  "scope_change",
                  "refresh",
                ],
                type: "string",
              },
            ],
            description: "What caused the PostHog app to run this query.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_services_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/services/",
    summary: "logs_services_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          baselineDateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the date range.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "End of the date range.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Explicit baseline window.",
          },
          query: {
            allOf: [
              {
                properties: {
                  compare: {
                    allOf: [
                      {
                        description: "* `none` - No baseline",
                        enum: [
                          "none",
                          "previous_period",
                          "previous_day",
                          "previous_week",
                        ],
                        type: "string",
                      },
                    ],
                    default: "none",
                    description:
                      "Baseline window for per-service status: the window just before, the same window a day or a week earlier, or none.",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the services aggregation.",
                  },
                  environment: {
                    description:
                      "Deployment environment, matched without case against the first set resource attribute of deployment.environment.name, deployment.environment and env.",
                    maxLength: 200,
                    type: "string",
                  },
                  filterGroup: {
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_date_exact",
                                "is_date_before",
                                "is_date_after",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `log` - log",
                              enum: [
                                "log",
                                "log_attribute",
                                "log_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"log" filters the log body/message.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNameSearch: {
                    description:
                      "Case-insensitive substring match on service name, applied before aggregation.",
                    maxLength: 200,
                    type: "string",
                  },
                  serviceNames: {
                    description:
                      "Restrict the aggregation to these service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  severityLevels: {
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The services aggregation query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_sparkline_create",
    method: "POST",
    path: "/api/projects/{project_id}/logs/sparkline/",
    summary: "logs_sparkline_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the sparkline.",
                  },
                  filterGroup: {
                    allOf: [
                      {
                        oneOf: [
                          {
                            items: {
                              properties: {
                                key: {
                                  description: "Attribute key.",
                                  type: "string",
                                },
                                operator: {
                                  allOf: [
                                    {
                                      description: "* `exact` - exact",
                                      enum: [
                                        "exact",
                                        "is_not",
                                        "icontains",
                                        "not_icontains",
                                        "starts_with",
                                        "not_starts_with",
                                        "ends_with",
                                        "not_ends_with",
                                        "regex",
                                        "not_regex",
                                        "gt",
                                        "lt",
                                        "is_date_exact",
                                        "is_date_before",
                                        "is_date_after",
                                        "is_set",
                                        "is_not_set",
                                      ],
                                      type: "string",
                                    },
                                  ],
                                  description: "Comparison operator.",
                                },
                                type: {
                                  allOf: [
                                    {
                                      description: "* `log` - log",
                                      enum: [
                                        "log",
                                        "log_attribute",
                                        "log_resource_attribute",
                                      ],
                                      type: "string",
                                    },
                                  ],
                                  description:
                                    '"log" filters the log body/message.',
                                },
                                value: {
                                  description: "Value to compare against.",
                                },
                              },
                              required: ["key", "operator", "type"],
                              type: "object",
                            },
                            type: "array",
                          },
                          {
                            properties: {
                              type: {
                                allOf: [
                                  { enum: ["AND", "OR"], type: "string" },
                                ],
                                description:
                                  "How to combine the groups in `values`.",
                              },
                              values: {
                                description: "Groups of property filters.",
                                items: {
                                  properties: {
                                    type: {
                                      allOf: [{}],
                                      description:
                                        "How to combine the filters in `values`.",
                                    },
                                    values: {
                                      description:
                                        "Property filters in this group.",
                                      items: {},
                                      type: "array",
                                    },
                                  },
                                  required: ["type", "values"],
                                  type: "object",
                                },
                                type: "array",
                              },
                            },
                            required: ["type", "values"],
                            type: "object",
                          },
                        ],
                      },
                    ],
                    description: "Property filters for the query.",
                  },
                  personId: {
                    description:
                      "Scope results to one person (UUID or numeric ID).",
                    type: "string",
                  },
                  searchTerm: {
                    description: "Full-text search term to filter log bodies.",
                    type: "string",
                  },
                  serviceNames: {
                    default: [],
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description: "Scope results to one session ID.",
                    type: "string",
                  },
                  severityLevels: {
                    default: [],
                    description: "Filter by log severity levels.",
                    items: {
                      description: "* `trace` - trace",
                      enum: [
                        "trace",
                        "debug",
                        "info",
                        "warn",
                        "error",
                        "fatal",
                      ],
                      type: "string",
                    },
                    type: "array",
                  },
                  sparklineBreakdownBy: {
                    allOf: [
                      {
                        description: "* `severity` - severity",
                        enum: ["severity", "service"],
                        type: "string",
                      },
                    ],
                    description:
                      'Break down sparkline by "severity" (default) or "service".',
                  },
                  sparklineRankBy: {
                    allOf: [
                      {
                        description: "* `count` - count",
                        enum: ["count", "bytes"],
                        type: "string",
                      },
                    ],
                    description:
                      'Rank breakdown values by "count" (default) or "bytes" before collapsing the tail into "other".',
                  },
                },
                type: "object",
              },
            ],
            description: "The sparkline query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "logs_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/logs/values/",
    summary: "logs_values_retrieve",
    parameters: [
      {
        name: "attribute_type",
        in: "query",
        required: false,
        schema: {
          description: 'Type of attribute: "log" or "resource".',
          enum: ["log", "resource"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "dateRange",
        in: "query",
        required: false,
        schema: {
          properties: {
            date_from: {
              description: "Start of the date range.",
              type: ["string", "null"],
            },
            date_to: {
              description: "End of the date range.",
              type: ["string", "null"],
            },
          },
          type: "object",
        },
      },
      {
        name: "filterGroup",
        in: "query",
        required: false,
        schema: {
          default: [],
          description:
            "Property filters to narrow which logs are scanned for values.",
          items: {
            properties: {
              key: { description: "Attribute key.", type: "string" },
              operator: {
                allOf: [
                  {
                    description: "* `exact` - exact",
                    enum: [
                      "exact",
                      "is_not",
                      "icontains",
                      "not_icontains",
                      "starts_with",
                      "not_starts_with",
                      "ends_with",
                      "not_ends_with",
                      "regex",
                      "not_regex",
                      "gt",
                      "lt",
                      "is_date_exact",
                      "is_date_before",
                      "is_date_after",
                      "is_set",
                      "is_not_set",
                    ],
                    type: "string",
                  },
                ],
                description: "Comparison operator.",
              },
              type: {
                allOf: [
                  {
                    description: "* `log` - log",
                    enum: ["log", "log_attribute", "log_resource_attribute"],
                    type: "string",
                  },
                ],
                description: '"log" filters the log body/message.',
              },
              value: { description: "Value to compare against." },
            },
            required: ["key", "operator", "type"],
            type: "object",
          },
          type: "array",
        },
      },
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description: "The attribute key to get values for",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "serviceNames",
        in: "query",
        required: false,
        schema: {
          default: [],
          description:
            "Filter values to those appearing in logs from these services.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          description: "Search filter for attribute values.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_attribute_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/attribute_values/",
    summary:
      "Observed values for one metric attribute key, most frequent first.",
    parameters: [
      {
        name: "dateFrom",
        in: "query",
        required: false,
        schema: {
          description:
            "Lower bound (inclusive) of the window values are suggested from.",
          format: "date-time",
          type: ["string", "null"],
        },
      },
      {
        name: "dateTo",
        in: "query",
        required: false,
        schema: {
          description: "Upper bound (exclusive) of the window.",
          format: "date-time",
          type: ["string", "null"],
        },
      },
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description: "Attribute key to list values for (e.g.",
          maxLength: 255,
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max number of values to return.",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "metricName",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "Exact metric name to limit values to.",
          maxLength: 255,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "Substring filter (case-insensitive) applied to values.",
          maxLength: 1024,
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_attributes_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/attributes/",
    summary: "Attribute keys ordered by distinct series count, from highest to",
    parameters: [
      {
        name: "dateFrom",
        in: "query",
        required: false,
        schema: {
          description:
            "Lower bound (inclusive) of the window keys are suggested from.",
          format: "date-time",
          type: ["string", "null"],
        },
      },
      {
        name: "dateTo",
        in: "query",
        required: false,
        schema: {
          description: "Upper bound (exclusive) of the window.",
          format: "date-time",
          type: ["string", "null"],
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max number of keys to return.",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "metricName",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "Exact metric name to limit attribute keys to.",
          maxLength: 255,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Substring filter (case-insensitive) applied to attribute keys.",
          maxLength: 255,
          type: "string",
        },
      },
      {
        name: "search_values",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Also list keys whose values contain the search term, on searches of 4 or more characters.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "metrics_characterize_create",
    method: "POST",
    path: "/api/projects/{project_id}/metrics/characterize/",
    summary:
      "Characterize a metric anomaly: compare an anomaly window against a",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  aggregation: {
                    description: "Aggregation to characterize.",
                    oneOf: [
                      {
                        description: "* `sum` - sum",
                        enum: [
                          "sum",
                          "avg",
                          "count",
                          "min",
                          "max",
                          "p95",
                          "rate",
                          "increase",
                          "histogram_quantile",
                          "count_rate",
                          "count_increase",
                        ],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  anomalyFrom: {
                    description: "Start of the suspicious window (inclusive).",
                    format: "date-time",
                    type: "string",
                  },
                  anomalyTo: {
                    description: "End of the suspicious window (exclusive).",
                    format: "date-time",
                    type: "string",
                  },
                  baselineFrom: {
                    description: "Start of the healthy comparison window.",
                    format: "date-time",
                    type: "string",
                  },
                  baselineTo: {
                    description: "End of the healthy comparison window.",
                    format: "date-time",
                    type: "string",
                  },
                  candidateKeys: {
                    description:
                      "Label keys to drill into when finding which label values moved.",
                    items: { maxLength: 255, type: "string" },
                    type: "array",
                  },
                  filters: {
                    description:
                      "Label predicates narrowing which series are characterized.",
                    items: {
                      properties: {
                        key: {
                          description:
                            "Attribute name to filter on, without any type-tag suffix (e.g.",
                          maxLength: 255,
                          type: "string",
                        },
                        op: {
                          allOf: [
                            {
                              description: "* `eq` - eq",
                              enum: ["eq", "neq", "regex", "not_regex"],
                              type: "string",
                            },
                          ],
                          default: "eq",
                          description: "Comparison operator.",
                        },
                        scope: {
                          allOf: [
                            {
                              description: "* `resource` - resource",
                              enum: ["resource", "attribute", "auto"],
                              type: "string",
                            },
                          ],
                          default: "auto",
                          description:
                            "Where the attribute lives: 'resource' = per-target resource attributes (k8s.pod.name, service.version), 'attribute' = per-datapoint attributes (http.method, path), 'auto' = resource first with per-da…",
                        },
                        value: {
                          description: "Value to compare against.",
                          maxLength: 1024,
                          type: "string",
                        },
                      },
                      required: ["key", "value"],
                      type: "object",
                    },
                    type: "array",
                  },
                  metricName: {
                    description: "Exact metric name to characterize (e.g.",
                    maxLength: 255,
                    type: "string",
                  },
                  quantile: {
                    description: "Quantile for histogram_quantile.",
                    format: "double",
                    maximum: 1,
                    minimum: 0,
                    type: ["number", "null"],
                  },
                },
                required: ["anomalyFrom", "metricName"],
                type: "object",
              },
            ],
            description: "The anomaly characterization to run.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "metrics_error_spikes_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/error_spikes/",
    summary:
      "Error Tracking issue spikes detected in a time window — backs the",
    parameters: [
      {
        name: "dateFrom",
        in: "query",
        required: true,
        schema: {
          description: "Lower bound (inclusive) for the spike window.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "dateTo",
        in: "query",
        required: false,
        schema: {
          description: "Upper bound (exclusive) for the spike window.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_has_metrics_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/has_metrics/",
    summary: "metrics_has_metrics_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_names_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/names/",
    summary:
      "Distinct metric names for the viewer picker, without sparklines or caching.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max number of names to return.",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "service",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated services to narrow the list to, e.g.",
          maxLength: 1024,
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          default: "",
          description:
            "Substring filter (case-insensitive) applied to metric names.",
          maxLength: 255,
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_overview_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/overview/",
    summary: "Ingestion rollup for the overview page: freshness of the newest",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_query_create",
    method: "POST",
    path: "/api/projects/{project_id}/metrics/query/",
    summary: "metrics_query_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  aggregation: {
                    allOf: [
                      {
                        description: "* `none` - none",
                        enum: [
                          "none",
                          "sum",
                          "avg",
                          "count",
                          "min",
                          "max",
                          "p95",
                          "rate",
                          "increase",
                          "histogram_quantile",
                          "count_rate",
                          "count_increase",
                        ],
                        type: "string",
                      },
                    ],
                    description: "Defaults to 'sum'.",
                  },
                  apdexThresholdMs: {
                    description:
                      "Apdex threshold T in milliseconds for 'posthog.derived.spans.apdex': a request is satisfied at or under T and tolerating up to 4T.",
                    format: "double",
                    minimum: 0.001,
                    type: ["number", "null"],
                  },
                  clauses: {
                    description:
                      "Full multi-clause form: each clause is an independent metric selection sharing the request's time grid (maximum 10).",
                    items: {
                      properties: {
                        aggregation: {
                          allOf: [
                            {
                              description: "* `none` - none",
                              enum: [
                                "none",
                                "sum",
                                "avg",
                                "count",
                                "min",
                                "max",
                                "p95",
                                "rate",
                                "increase",
                                "histogram_quantile",
                                "count_rate",
                                "count_increase",
                              ],
                              type: "string",
                            },
                          ],
                          default: "sum",
                          description:
                            "Aggregation applied per time bucket; same semantics as the top-level aggregation.",
                        },
                        apdexThresholdMs: {
                          description:
                            "Apdex threshold T in milliseconds for 'posthog.derived.spans.apdex': a request is satisfied at or under T and tolerating up to 4T.",
                          format: "double",
                          minimum: 0.001,
                          type: ["number", "null"],
                        },
                        filters: {
                          description:
                            "Label predicates ANDed together for this clause.",
                          items: {
                            properties: {
                              key: {
                                description:
                                  "Attribute name to filter on, without any type-tag suffix (e.g.",
                                maxLength: 255,
                                type: "string",
                              },
                              op: {
                                allOf: [
                                  {
                                    description: "* `eq` - eq",
                                    enum: ["eq", "neq", "regex", "not_regex"],
                                    type: "string",
                                  },
                                ],
                                default: "eq",
                                description: "Comparison operator.",
                              },
                              scope: {
                                allOf: [
                                  {
                                    description: "* `resource` - resource",
                                    enum: ["resource", "attribute", "auto"],
                                    type: "string",
                                  },
                                ],
                                default: "auto",
                                description:
                                  "Where the attribute lives: 'resource' = per-target resource attributes (k8s.pod.name, service.version), 'attribute' = per-datapoint attributes (http.method, path), 'auto' = resource first with per-da…",
                              },
                              value: {
                                description: "Value to compare against.",
                                maxLength: 1024,
                                type: "string",
                              },
                            },
                            required: ["key", "value"],
                            type: "object",
                          },
                          type: "array",
                        },
                        groupBy: {
                          description:
                            "Labels to split this clause into separate series by.",
                          items: {
                            properties: {
                              key: {
                                description:
                                  "Attribute name to split series by (e.g.",
                                maxLength: 255,
                                type: "string",
                              },
                              scope: {
                                allOf: [
                                  {
                                    description: "* `resource` - resource",
                                    enum: ["resource", "attribute", "auto"],
                                    type: "string",
                                  },
                                ],
                                default: "auto",
                                description:
                                  "Where the attribute lives; same semantics as filter scope.",
                              },
                            },
                            required: ["key"],
                            type: "object",
                          },
                          type: "array",
                        },
                        metricName: {
                          description: "Exact metric name this clause queries.",
                          maxLength: 255,
                          type: "string",
                        },
                        metricType: {
                          description:
                            "Constrain the query to one metric type.",
                          oneOf: [
                            {
                              description: "* `gauge` - gauge",
                              enum: [
                                "gauge",
                                "sum",
                                "histogram",
                                "exponential_histogram",
                                "summary",
                              ],
                              type: "string",
                            },
                            { type: "null" },
                          ],
                        },
                        name: {
                          description: "Clause name a formula refers to (e.g.",
                          maxLength: 64,
                          type: "string",
                        },
                        quantile: {
                          description:
                            "Quantile in (0, 1) for 'histogram_quantile'.",
                          format: "double",
                          maximum: 1,
                          minimum: 0,
                          type: ["number", "null"],
                        },
                        rangeFunction: {
                          description:
                            "Counter-aware transform applied to each series before the aggregation: 'rate' (per-second) or 'increase'.",
                          oneOf: [
                            {
                              description: "* `rate` - rate",
                              enum: ["rate", "increase"],
                              type: "string",
                            },
                            { type: "null" },
                          ],
                        },
                      },
                      required: ["metricName", "name"],
                      type: "object",
                    },
                    type: "array",
                  },
                  dateFrom: {
                    description: "Lower bound (inclusive) for the query range.",
                    type: "string",
                  },
                  dateTo: {
                    description: "Upper bound (exclusive) for the query range.",
                    type: "string",
                  },
                  dropEmptySeries: {
                    description:
                      "Leave out series whose every point is zero or null, and count them in 'omitted_empty_series'.",
                    type: ["boolean", "null"],
                  },
                  filters: {
                    description: "Label predicates ANDed together.",
                    items: {
                      properties: {
                        key: {
                          description:
                            "Attribute name to filter on, without any type-tag suffix (e.g.",
                          maxLength: 255,
                          type: "string",
                        },
                        op: {
                          allOf: [
                            {
                              description: "* `eq` - eq",
                              enum: ["eq", "neq", "regex", "not_regex"],
                              type: "string",
                            },
                          ],
                          default: "eq",
                          description: "Comparison operator.",
                        },
                        scope: {
                          allOf: [
                            {
                              description: "* `resource` - resource",
                              enum: ["resource", "attribute", "auto"],
                              type: "string",
                            },
                          ],
                          default: "auto",
                          description:
                            "Where the attribute lives: 'resource' = per-target resource attributes (k8s.pod.name, service.version), 'attribute' = per-datapoint attributes (http.method, path), 'auto' = resource first with per-da…",
                        },
                        value: {
                          description: "Value to compare against.",
                          maxLength: 1024,
                          type: "string",
                        },
                      },
                      required: ["key", "value"],
                      type: "object",
                    },
                    type: "array",
                  },
                  formula: {
                    description:
                      "Arithmetic over clause names evaluated server-side per grid point, e.g.",
                    maxLength: 512,
                    type: ["string", "null"],
                  },
                  groupBy: {
                    description:
                      "Labels to split the result into separate series by.",
                    items: {
                      properties: {
                        key: {
                          description:
                            "Attribute name to split series by (e.g.",
                          maxLength: 255,
                          type: "string",
                        },
                        scope: {
                          allOf: [
                            {
                              description: "* `resource` - resource",
                              enum: ["resource", "attribute", "auto"],
                              type: "string",
                            },
                          ],
                          default: "auto",
                          description:
                            "Where the attribute lives; same semantics as filter scope.",
                        },
                      },
                      required: ["key"],
                      type: "object",
                    },
                    type: "array",
                  },
                  instant: {
                    description:
                      "Return one value per series instead of a time series.",
                    type: "boolean",
                  },
                  interval: {
                    description: "Bucket size for the shared time grid.",
                    oneOf: [
                      {
                        description: "* `second_15` - second_15",
                        enum: [
                          "second_15",
                          "second_30",
                          "minute",
                          "minute_5",
                          "minute_15",
                          "minute_30",
                          "hour",
                          "hour_6",
                          "day",
                          "week",
                        ],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  limit: {
                    description:
                      "Return at most this many series, the ones with the largest summed absolute value, and count the rest in 'omitted_by_limit'.",
                    maximum: 100,
                    minimum: 1,
                    type: ["integer", "null"],
                  },
                  metricName: {
                    description: "Exact metric name to query (e.g.",
                    maxLength: 255,
                    type: "string",
                  },
                  metricType: {
                    description: "Constrain the query to one metric type.",
                    oneOf: [
                      {
                        description: "* `gauge` - gauge",
                        enum: [
                          "gauge",
                          "sum",
                          "histogram",
                          "exponential_histogram",
                          "summary",
                        ],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  output: {
                    allOf: [
                      {
                        description: "* `points` - points",
                        enum: ["points", "summary"],
                        type: "string",
                      },
                    ],
                    description: "'points' (default) returns every point.",
                  },
                  promql: {
                    description:
                      "PromQL expression, run as a range query over the request's time grid, e.g.",
                    maxLength: 8192,
                    type: ["string", "null"],
                  },
                  quantile: {
                    description:
                      "Quantile in (0, 1) for 'histogram_quantile' (e.g.",
                    format: "double",
                    maximum: 1,
                    minimum: 0,
                    type: ["number", "null"],
                  },
                  rangeFunction: {
                    description:
                      "Counter-aware transform applied to each series before the aggregation: 'rate' (per-second) or 'increase'.",
                    oneOf: [
                      {
                        description: "* `rate` - rate",
                        enum: ["rate", "increase"],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  time: {
                    description:
                      "Evaluation time of an instant query: ISO 8601 or a relative offset like dateFrom.",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "The metric query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "metrics_query_counts_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/query_counts/",
    summary: "How often queries read each metric of the team.",
    parameters: [
      {
        name: "days",
        in: "query",
        required: false,
        schema: {
          default: 30,
          description: "Number of UTC days to count, today included.",
          maximum: 90,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Maximum number of metrics to return.",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_samples_create",
    method: "POST",
    path: "/api/projects/{project_id}/metrics/samples/",
    summary: "Raw individual emissions for a metric (the events model), newest",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateFrom: {
                    description:
                      "Lower bound (inclusive) for the sample window.",
                    format: "date-time",
                    type: "string",
                  },
                  dateTo: {
                    description:
                      "Upper bound (exclusive) for the sample window.",
                    format: "date-time",
                    type: "string",
                  },
                  filters: {
                    description:
                      "Label predicates ANDed together, matched against each emission's series.",
                    items: {
                      properties: {
                        key: {
                          description:
                            "Attribute name to filter on, without any type-tag suffix (e.g.",
                          maxLength: 255,
                          type: "string",
                        },
                        op: {
                          allOf: [
                            {
                              description: "* `eq` - eq",
                              enum: ["eq", "neq", "regex", "not_regex"],
                              type: "string",
                            },
                          ],
                          default: "eq",
                          description: "Comparison operator.",
                        },
                        scope: {
                          allOf: [
                            {
                              description: "* `resource` - resource",
                              enum: ["resource", "attribute", "auto"],
                              type: "string",
                            },
                          ],
                          default: "auto",
                          description:
                            "Where the attribute lives: 'resource' = per-target resource attributes (k8s.pod.name, service.version), 'attribute' = per-datapoint attributes (http.method, path), 'auto' = resource first with per-da…",
                        },
                        value: {
                          description: "Value to compare against.",
                          maxLength: 1024,
                          type: "string",
                        },
                      },
                      required: ["key", "value"],
                      type: "object",
                    },
                    type: "array",
                  },
                  limit: {
                    default: 100,
                    description: "Max emissions to return, newest first.",
                    maximum: 1000,
                    minimum: 1,
                    type: "integer",
                  },
                  metricName: {
                    description:
                      "Exact metric name to list raw emissions for (e.g.",
                    maxLength: 255,
                    type: "string",
                  },
                  metricType: {
                    description: "Constrain the emissions to one metric type.",
                    oneOf: [
                      {
                        description: "* `gauge` - gauge",
                        enum: [
                          "gauge",
                          "sum",
                          "histogram",
                          "exponential_histogram",
                          "summary",
                        ],
                        type: "string",
                      },
                      { type: "null" },
                    ],
                  },
                  spanId: {
                    description:
                      "Restrict to emissions recorded on this span (hex span id).",
                    maxLength: 255,
                    type: "string",
                  },
                  traceId: {
                    description:
                      "Restrict to emissions on this trace (hex trace id, as the tracing product uses) — the reverse metric->trace pivot.",
                    maxLength: 255,
                    type: "string",
                  },
                },
                required: ["dateFrom"],
                type: "object",
              },
            ],
            description: "The raw-emissions query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "metrics_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/metrics/values/",
    summary: "Distinct metric names for the team.",
    parameters: [
      {
        name: "first_seen",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Add `first_seen`: the earliest hour each name arrived in, within retention.",
          type: "boolean",
        },
      },
      {
        name: "fold_histograms",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Fold a Prometheus classic histogram's `<name>_bucket`, `<name>_sum` and `<name>_count` into one `<name>_bucket` entry with `classic_histogram` set.",
          type: "boolean",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max number of names to return.",
          maximum: 1000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "match",
        in: "query",
        required: false,
        schema: {
          default: "substring",
          description: "How `value` matches a name.",
          enum: ["substring", "prefix", "regex"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "series_stats",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Add `series_count` and `tag_key_count` for each name, over the last 24 hours.",
          type: "boolean",
        },
      },
      {
        name: "service",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated services to narrow the list to, e.g.",
          maxLength: 1024,
          type: "string",
        },
      },
      {
        name: "sparklines",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Attach a 24-point sparkline of the last 6 hours to each name.",
          type: "boolean",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "Filter applied to metric names; `match` decides how.",
          maxLength: 255,
          type: "string",
        },
      },
    ],
  },
  {
    id: "metrics_values_create",
    method: "POST",
    path: "/api/projects/{project_id}/metrics/values/",
    summary: "Distinct metric names for the team.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          limit: {
            default: 100,
            description: "Max number of names to return.",
            maximum: 1000,
            minimum: 1,
            type: "integer",
          },
          names: {
            description: "Exact metric names to load as a batch.",
            items: { maxLength: 255, type: "string" },
            maxItems: 20,
            minItems: 1,
            type: "array",
          },
          service: {
            description: "Comma-separated services to narrow the list to, e.g.",
            maxLength: 1024,
            type: "string",
          },
          value: {
            default: "",
            description:
              "Substring filter (case-insensitive) applied to metric names.",
            maxLength: 255,
            type: "string",
          },
        },
        required: ["names"],
        type: "object",
      },
    },
  },
  {
    id: "metrics_variable_options_create",
    method: "POST",
    path: "/api/projects/{project_id}/metrics/variable_options/",
    summary:
      "The options of one dashboard variable, for the variable selects on dashboards.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          customValues: {
            description: "The options when `source` is `custom`.",
            items: { maxLength: 1024, type: "string" },
            maxItems: 1000,
            type: ["array", "null"],
          },
          dateFrom: {
            description:
              "Start of the window that options come from, as in a dashboard date filter: ISO 8601 or a relative date such as '-7d'.",
            maxLength: 64,
            type: ["string", "null"],
          },
          dateTo: {
            description:
              "End of the window that options come from, in the same format as dateFrom.",
            maxLength: 64,
            type: ["string", "null"],
          },
          query: {
            description:
              "The options query when `source` is `promql` or `sql`.",
            maxLength: 10000,
            type: ["string", "null"],
          },
          regex: {
            description:
              "A regex that filters the options of a query, as `pattern` or `/pattern/flags`.",
            maxLength: 1024,
            type: ["string", "null"],
          },
          source: {
            allOf: [
              {
                description: "* `custom` - custom",
                enum: ["custom", "promql", "sql", "textbox"],
                type: "string",
              },
            ],
            description:
              "Where the options come from: a static list, a PromQL query, a SQL query, or free text.",
          },
          variables: {
            description:
              "The current selection of the other dashboard variables that the query can refer to.",
            items: {
              properties: {
                all: {
                  default: false,
                  description: "True when the variable is set to All.",
                  type: "boolean",
                },
                allValue: {
                  description: "The text that All puts in a PromQL query.",
                  maxLength: 1024,
                  type: ["string", "null"],
                },
                name: {
                  description: "Variable name.",
                  maxLength: 128,
                  pattern: "^[A-Za-z_][A-Za-z0-9_]*$",
                  type: "string",
                },
                values: {
                  description: "The selected values.",
                  items: { maxLength: 1024, type: "string" },
                  maxItems: 1000,
                  type: "array",
                },
              },
              required: ["name", "values"],
              type: "object",
            },
            type: "array",
          },
        },
        required: ["source"],
        type: "object",
      },
    },
  },
  {
    id: "persons_list",
    method: "GET",
    path: "/api/projects/{project_id}/persons/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "client_query_id",
        in: "query",
        required: false,
        schema: {
          description: "Names the ClickHouse query this request runs.",
          type: "string",
        },
      },
      {
        name: "distinct_id",
        in: "query",
        required: false,
        schema: { description: "Filter list by distinct id.", type: "string" },
      },
      {
        name: "email",
        in: "query",
        required: false,
        schema: {
          description: "Filter persons by email (exact match)",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "include_matched_fields",
        in: "query",
        required: false,
        schema: {
          description:
            "Tag each search result with `matched_fields`, the searched fields the term was found in.",
          type: "boolean",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description: "Filter Persons by person properties.",
          items: {
            properties: {
              type: {
                allOf: [{ enum: ["AND", "OR"], type: "string" }],
                default: "AND",
                description: "You can use a simplified version:",
              },
              values: {
                items: {
                  properties: {
                    key: {
                      description: "Key of the property you're filtering on.",
                      type: "string",
                    },
                    operator: {
                      default: "exact",
                      oneOf: [
                        {
                          description: "* `exact` - exact",
                          enum: [
                            "exact",
                            "is_not",
                            "icontains",
                            "not_icontains",
                            "starts_with",
                            "not_starts_with",
                            "ends_with",
                            "not_ends_with",
                            "regex",
                            "not_regex",
                            "gt",
                            "lt",
                            "gte",
                            "lte",
                            "is_set",
                            "is_not_set",
                            "is_date_exact",
                            "is_date_after",
                            "is_date_before",
                            "in",
                            "not_in",
                          ],
                          type: "string",
                        },
                        { enum: [""] },
                        { type: "null" },
                      ],
                    },
                    type: {
                      default: "event",
                      oneOf: [
                        {
                          description: "* `event` - event",
                          enum: [
                            "event",
                            "event_metadata",
                            "feature",
                            "person",
                            "person_metadata",
                            "cohort",
                            "element",
                            "static-cohort",
                            "dynamic-cohort",
                            "precalculated-cohort",
                            "group",
                            "recording",
                            "log_entry",
                            "behavioral",
                            "session",
                            "hogql",
                            "data_warehouse",
                            "data_warehouse_person_property",
                            "error_tracking_issue",
                            "log",
                            "log_attribute",
                            "log_resource_attribute",
                            "metric_attribute",
                            "span",
                            "span_attribute",
                            "span_resource_attribute",
                            "revenue_analytics",
                            "account_custom_property",
                            "flag",
                            "workflow_variable",
                          ],
                          type: "string",
                        },
                        { enum: [""] },
                      ],
                    },
                    value: {
                      description: "Value of your filter.",
                      oneOf: [
                        { type: "string" },
                        { type: "number" },
                        { type: "boolean" },
                        {
                          items: {
                            oneOf: [{ type: "string" }, { type: "number" }],
                          },
                          type: "array",
                        },
                      ],
                    },
                  },
                  required: ["key", "value"],
                  type: "object",
                },
                type: "array",
              },
            },
            required: ["values"],
            type: "object",
          },
          type: "array",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description:
            "Search persons by email, name, person ID, or distinct ID.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_all_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/activity/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_batch_by_distinct_ids_create",
    method: "POST",
    path: "/api/projects/{project_id}/persons/batch_by_distinct_ids/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          properties: {
            description:
              "Key-value map of person properties set via $set and $set_once operations.",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "persons_batch_by_uuids_create",
    method: "POST",
    path: "/api/projects/{project_id}/persons/batch_by_uuids/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          properties: {
            description:
              "Key-value map of person properties set via $set and $set_once operations.",
          },
        },
        required: [],
        type: "object",
      },
    },
  },
  {
    id: "persons_cohorts_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/cohorts/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "person_id",
        in: "query",
        required: true,
        schema: {
          description: "The person ID or UUID to get cohorts for.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_deletion_status_list",
    method: "GET",
    path: "/api/projects/{project_id}/persons/deletion_status/",
    summary: "List the status of queued event deletions for persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "person_uuid",
        in: "query",
        required: false,
        schema: {
          description: "Filter by a specific person UUID.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter by deletion status: 'pending', 'completed', or 'all'.",
          enum: ["all", "completed", "pending"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_properties_at_time_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/properties_at_time/",
    summary:
      "Get person properties as they existed at a specific point in time.",
    parameters: [
      {
        name: "distinct_id",
        in: "query",
        required: false,
        schema: {
          description:
            "The distinct_id of the person (mutually exclusive with person_id)",
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "include_set_once",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to handle $set_once operations (default: false)",
          type: "boolean",
        },
      },
      {
        name: "person_id",
        in: "query",
        required: false,
        schema: {
          description:
            "The person_id (UUID) to build properties for (mutually exclusive with distinct_id)",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "timestamp",
        in: "query",
        required: true,
        schema: {
          description:
            "ISO datetime string for the point in time (e.g., '2023-06-15T14:30:00Z')",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/values/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description:
            "The person property key to get values for (e.g., 'email', 'plan', 'role').",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          description:
            "Optional search string to filter values (case-insensitive substring match).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/{id}/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique value identifying this person.",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_activity_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/persons/{id}/activity/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this person.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_emails_list",
    method: "GET",
    path: "/api/projects/{project_id}/persons/{id}/emails/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "after",
        in: "query",
        required: false,
        schema: {
          default: "-30d",
          description: "Start of the time range, matched on sent time.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "before",
        in: "query",
        required: false,
        schema: {
          description: "End of the time range, matched on sent time.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this person.",
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description:
            "Maximum number of assets to return (1-500, default 50).",
          maximum: 500,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Number of assets to skip, for pagination.",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "persons_push_notifications_list",
    method: "GET",
    path: "/api/projects/{project_id}/persons/{id}/push_notifications/",
    summary: "This endpoint is meant for reading and deleting persons.",
    parameters: [
      {
        name: "after",
        in: "query",
        required: false,
        schema: {
          default: "-30d",
          description: "Start of the time range, matched on sent time.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "before",
        in: "query",
        required: false,
        schema: {
          description: "End of the time range, matched on sent time.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: { enum: ["csv", "json"], type: "string" },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A unique integer value identifying this person.",
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description:
            "Maximum number of assets to return (1-500, default 50).",
          maximum: 500,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Number of assets to skip, for pagination.",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "property_definitions_list",
    method: "GET",
    path: "/api/projects/{project_id}/property_definitions/",
    summary: "property_definitions_list",
    parameters: [
      {
        name: "event_names",
        in: "query",
        required: false,
        schema: {
          description:
            "If sent, response value will have `is_seen_on_filtered_events` populated.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "exclude_core_properties",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to exclude core properties",
          type: "boolean",
        },
      },
      {
        name: "exclude_hidden",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to exclude properties marked as hidden",
          type: "boolean",
        },
      },
      {
        name: "exclude_restricted",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether to exclude properties that the current user does not have read access to via field-level access control",
          type: "boolean",
        },
      },
      {
        name: "excluded_properties",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded list of excluded properties",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "filter_by_event_names",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to return only properties for events in `event_names`.",
          type: ["boolean", "null"],
        },
      },
      {
        name: "group_type_index",
        in: "query",
        required: false,
        schema: {
          description: "What group type is the property for.",
          type: "integer",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Extra data to compute for each definition.",
          items: { enum: ["example_values", "query_usage"], type: "string" },
          type: "array",
        },
      },
      {
        name: "is_feature_flag",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to return only (or excluding) feature flag properties ($feature/*).",
          type: ["boolean", "null"],
        },
      },
      {
        name: "is_numerical",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether to return only (or excluding) numerical property definitions",
          type: ["boolean", "null"],
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "ordering",
        in: "query",
        required: false,
        schema: {
          description: "Sort by query usage in the last 30 days.",
          enum: ["-query_usage", "query_usage"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated list of properties to filter",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: { description: "Searches properties by name", type: "string" },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description:
            "JSON-encoded list of tag names, at most 100 names of up to 255 characters each.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          default: "event",
          description: "What property definitions to return",
          enum: ["event", "person", "group", "session"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "verified",
        in: "query",
        required: false,
        schema: {
          description: "Filter by verified status.",
          type: ["boolean", "null"],
        },
      },
    ],
  },
  {
    id: "property_definitions_seen_together_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/property_definitions/seen_together/",
    summary:
      "Allows a caller to provide a list of event names and a single property name",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "property_definitions_usage_metrics_create",
    method: "POST",
    path: "/api/projects/{project_id}/property_definitions/usage_metrics/",
    summary: "30-day query usage for a set of properties",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          properties: {
            description:
              "Properties to fetch 30-day query usage for, at most 100 per request.",
            items: {
              properties: {
                group_type_index: {
                  description: "Group type index of a group property.",
                  maximum: 4,
                  minimum: 0,
                  type: ["integer", "null"],
                },
                name: {
                  description: "Property name, for example `$current_url`.",
                  maxLength: 400,
                  type: "string",
                },
                type: {
                  allOf: [
                    {
                      enum: ["event", "person", "group", "session"],
                      type: "string",
                    },
                  ],
                  default: "event",
                  description: "Property definition type the name belongs to.",
                },
              },
              required: ["name"],
              type: "object",
            },
            type: "array",
          },
        },
        required: ["properties"],
        type: "object",
      },
    },
  },
  {
    id: "property_definitions_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/property_definitions/{id}/",
    summary: "property_definitions_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this property definition.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Extra data to compute for each definition.",
          items: { enum: ["query_usage"], type: "string" },
          type: "array",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_list",
    method: "GET",
    path: "/api/projects/{project_id}/releases/",
    summary: "List the releases of the project, oldest first.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of results to return per page.",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "The initial index from which to return the results.",
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_create",
    method: "POST",
    path: "/api/projects/{project_id}/releases/",
    summary: "Create a release.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          broadcast_ids: {
            description:
              "IDs of the broadcasts that announce the release, at most 100.",
            items: { format: "uuid", type: "string" },
            maxItems: 100,
            type: "array",
          },
          description: {
            description: "What changes for the people who get the release.",
            type: "string",
          },
          feature_flag_ids: {
            description:
              "IDs of the feature flags that control who gets the release, at most 100.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 100,
            type: "array",
          },
          insight_ids: {
            description:
              "IDs of the saved insights that measure the release, at most 100.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 100,
            type: "array",
          },
          metric_goals: {
            description:
              "Targets for the release's metrics, at most one per metric.",
            items: {
              properties: {
                direction: {
                  allOf: [
                    {
                      description: "* `at_least` - At least the target",
                      enum: ["at_least", "at_most"],
                      type: "string",
                    },
                  ],
                  description:
                    "at_least when the metric should reach the value, at_most when it should stay at or below it.",
                },
                insight_id: {
                  description: "ID of the metric insight the goal is for.",
                  maximum: 2147483647,
                  minimum: 1,
                  type: "integer",
                },
                value: {
                  description: "Target value of the metric.",
                  format: "double",
                  type: "number",
                },
              },
              required: ["direction", "insight_id", "value"],
              type: "object",
            },
            maxItems: 5,
            type: "array",
          },
          metric_insight_ids: {
            description:
              "IDs of the saved trends insights that are the release's metrics, at most 5.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 5,
            type: "array",
          },
          name: {
            description: "Name of the release.",
            maxLength: 255,
            type: "string",
          },
          owner_id: {
            description: "ID of the user who owns the release.",
            type: ["integer", "null"],
          },
          survey_ids: {
            description:
              "IDs of the surveys that collect feedback on the release, at most 100.",
            items: { format: "uuid", type: "string" },
            maxItems: 100,
            type: "array",
          },
        },
        required: ["name"],
        type: "object",
      },
    },
  },
  {
    id: "releases_broadcast_search_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/releases/broadcast_search/",
    summary:
      "Search the broadcasts a release can link, returning only their ID, name and status.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Part of the broadcast name to match.",
          maxLength: 200,
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_catalog_flags_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/releases/catalog_flags/",
    summary:
      "List the project's feature flags the caller can see, newest or oldest first, with only the fields a list shows.",
    parameters: [
      {
        name: "created_by",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated user IDs.",
          maxLength: 1000,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "How many flags to return, at most 100.",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "How many flags to skip.",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "order",
        in: "query",
        required: false,
        schema: {
          default: "-created_at",
          description:
            "Sort by creation time: -created_at for newest first, created_at for oldest first.",
          enum: ["-created_at", "created_at"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Part of the flag key or name to match.",
          maxLength: 200,
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_catalog_releases_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/releases/catalog_releases/",
    summary:
      "List the project's releases, newest or oldest first, with only the fields a list shows.",
    parameters: [
      {
        name: "cursor",
        in: "query",
        required: false,
        schema: {
          default: "",
          description: "next_cursor of the previous page.",
          maxLength: 100,
          type: "string",
        },
      },
      {
        name: "feature_flag_id",
        in: "query",
        required: false,
        schema: {
          description: "Only releases that link this feature flag.",
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 50,
          description: "How many releases to return, at most 100.",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "order",
        in: "query",
        required: false,
        schema: {
          default: "-created_at",
          description:
            "Sort by creation time: -created_at for newest first, created_at for oldest first.",
          enum: ["-created_at", "created_at"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "owner",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated user IDs.",
          maxLength: 1000,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Part of the release name to match.",
          maxLength: 200,
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_flag_suggestions_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/releases/flag_suggestions/",
    summary:
      "Find the releases a feature flag is in, and the existing releases it probably belongs to.",
    parameters: [
      {
        name: "feature_flag_id",
        in: "query",
        required: true,
        schema: {
          description: "ID of the feature flag to find releases for.",
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_import_all_create",
    method: "POST",
    path: "/api/projects/{project_id}/releases/import_all/",
    summary: "Set up releases for the whole project once: one per active flag.",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/releases/{id}/",
    summary:
      "Get one release with its linked flags, broadcasts, surveys and insights.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { format: "uuid", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/releases/{id}/",
    summary:
      "Change the name, description, owner or linked flags, broadcasts, surveys and insights of a release.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { format: "uuid", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          broadcast_ids: {
            description:
              "IDs of the broadcasts that announce the release, at most 100.",
            items: { format: "uuid", type: "string" },
            maxItems: 100,
            type: "array",
          },
          description: {
            description: "What changes for the people who get the release.",
            type: "string",
          },
          feature_flag_ids: {
            description:
              "IDs of the feature flags that control who gets the release, at most 100.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 100,
            type: "array",
          },
          insight_ids: {
            description:
              "IDs of the saved insights that measure the release, at most 100.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 100,
            type: "array",
          },
          metric_goals: {
            description:
              "Targets for the release's metrics, at most one per metric.",
            items: {
              properties: {
                direction: {
                  allOf: [
                    {
                      description: "* `at_least` - At least the target",
                      enum: ["at_least", "at_most"],
                      type: "string",
                    },
                  ],
                  description:
                    "at_least when the metric should reach the value, at_most when it should stay at or below it.",
                },
                insight_id: {
                  description: "ID of the metric insight the goal is for.",
                  maximum: 2147483647,
                  minimum: 1,
                  type: "integer",
                },
                value: {
                  description: "Target value of the metric.",
                  format: "double",
                  type: "number",
                },
              },
              required: ["direction", "insight_id", "value"],
              type: "object",
            },
            maxItems: 5,
            type: "array",
          },
          metric_insight_ids: {
            description:
              "IDs of the saved trends insights that are the release's metrics, at most 5.",
            items: { maximum: 2147483647, minimum: 1, type: "integer" },
            maxItems: 5,
            type: "array",
          },
          name: {
            description: "Name of the release.",
            maxLength: 255,
            type: "string",
          },
          owner_id: {
            description: "ID of the user who owns the release.",
            type: ["integer", "null"],
          },
          survey_ids: {
            description:
              "IDs of the surveys that collect feedback on the release, at most 100.",
            items: { format: "uuid", type: "string" },
            maxItems: 100,
            type: "array",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "releases_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/releases/{id}/",
    summary: "Delete a release.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { format: "uuid", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "releases_merge_create",
    method: "POST",
    path: "/api/projects/{project_id}/releases/{id}/merge/",
    summary: "Merge other releases into this one.",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: { format: "uuid", type: "string" },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          name: {
            description: "New name for the merged release.",
            maxLength: 255,
            type: "string",
          },
          release_ids: {
            description: "IDs of the releases to merge into this one.",
            items: { format: "uuid", type: "string" },
            maxItems: 100,
            minItems: 1,
            type: "array",
          },
        },
        required: ["release_ids"],
        type: "object",
      },
    },
  },
  {
    id: "session_recordings_list",
    method: "GET",
    path: "/api/projects/{project_id}/session_recordings/",
    summary: "session_recordings_list",
    parameters: [
      {
        name: "actions",
        in: "query",
        required: false,
        schema: {
          description: "Action filters, as a list of action filter objects.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "add_events_to_property_queries",
        in: "query",
        required: false,
        schema: {
          description:
            "'1' to also match person and session property filters against event properties.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "after",
        in: "query",
        required: false,
        schema: {
          description:
            "Cursor from a previous response's `next_cursor`, to load the next page.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "comment_text",
        in: "query",
        required: false,
        schema: {
          description:
            "Only recordings with a comment matching this recording property filter.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "console_log_filters",
        in: "query",
        required: false,
        schema: {
          description:
            "Console log filters, as a list of log entry property filters.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description:
            "Only recordings that started at or after this time: an ISO 8601 timestamp or a relative offset like '-7d'.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description:
            "Only recordings that started at or before this time: an ISO 8601 timestamp or a relative offset.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "distinct_ids",
        in: "query",
        required: false,
        schema: {
          description:
            "Only recordings of these distinct IDs, a list of strings.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "event_match_scope",
        in: "query",
        required: false,
        schema: {
          description:
            "Where event filters must match: 'session' (default) matches events anywhere in the session, 'recording' only matches events from one minute before the recording starts until one minute after it ends.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "events",
        in: "query",
        required: false,
        schema: {
          description: "Event filters, as a list of event filter objects.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "experiment_exposure",
        in: "query",
        required: false,
        schema: {
          description:
            "Only recordings of people exposed to an experiment, as an object.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "filter_session_ids_by_date",
        in: "query",
        required: false,
        schema: {
          description: "'1' to apply the date range to `session_ids` too.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "filter_test_accounts",
        in: "query",
        required: false,
        schema: {
          description:
            "Leave out recordings from the project's internal and test users.",
          type: "boolean",
        },
      },
      {
        name: "having_predicates",
        in: "query",
        required: false,
        schema: {
          description:
            "Filters on aggregated session values, a list of property filter objects.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "hide_viewed_recordings",
        in: "query",
        required: false,
        schema: {
          description:
            "Leave out viewed recordings: 'current-user' for recordings the requesting user watched, or 'any-user' for recordings anyone watched.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "kind",
        in: "query",
        required: false,
        schema: {
          description: "Always 'RecordingsQuery'.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Number of recordings to return.",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description: "Number of recordings to skip.",
          type: "integer",
        },
      },
      {
        name: "operand",
        in: "query",
        required: false,
        schema: {
          description: "How the filters combine: 'AND' (default) or 'OR'.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "order",
        in: "query",
        required: false,
        schema: {
          description:
            "Field to sort by, such as 'start_time' (default), 'duration', 'active_seconds' or 'console_error_count'.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "order_direction",
        in: "query",
        required: false,
        schema: {
          description: "'DESC' (default) or 'ASC'.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "person_uuid",
        in: "query",
        required: false,
        schema: {
          description: "Only recordings of this person.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "properties",
        in: "query",
        required: false,
        schema: {
          description:
            "Property filters the recordings must match, as a list of property filter objects.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "session_ids",
        in: "query",
        required: false,
        schema: {
          description: "Only these session IDs, as a list of strings.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "session_recording_id",
        in: "query",
        required: false,
        schema: {
          description:
            "Keep this recording in the results even when the filters exclude it.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "user_modified_filters",
        in: "query",
        required: false,
        schema: {
          description:
            "The filters the user changed from the defaults, for analytics.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "session_recordings_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/session_recordings/{id}/",
    summary: "session_recordings_retrieve",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this session recording.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "session_recordings_update",
    method: "PUT",
    path: "/api/projects/{project_id}/session_recordings/{id}/",
    summary: "Mark a session recording as viewed or analyzed",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this session recording.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          analyzed: {
            description:
              "Record that the requesting user analyzed the recording, for product analytics.",
            type: "boolean",
          },
          player_metadata: {
            additionalProperties: {},
            description:
              "Player state at the time of the update, such as duration and snapshot source, sent with the analytics event.",
            type: "object",
          },
          viewed: {
            description: "Mark the recording as viewed by the requesting user.",
            type: "boolean",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "session_recordings_partial_update",
    method: "PATCH",
    path: "/api/projects/{project_id}/session_recordings/{id}/",
    summary: "Mark a session recording as viewed or analyzed",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this session recording.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          analyzed: {
            description:
              "Record that the requesting user analyzed the recording, for product analytics.",
            type: "boolean",
          },
          player_metadata: {
            additionalProperties: {},
            description:
              "Player state at the time of the update, such as duration and snapshot source, sent with the analytics event.",
            type: "object",
          },
          viewed: {
            description: "Mark the recording as viewed by the requesting user.",
            type: "boolean",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "session_recordings_destroy",
    method: "DELETE",
    path: "/api/projects/{project_id}/session_recordings/{id}/",
    summary: "session_recordings_destroy",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this session recording.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "session_recordings_console_logs_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/session_recordings/{id}/console_logs/",
    summary: "List console logs of a session recording",
    parameters: [
      {
        name: "after",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return entries at or after this ISO 8601 timestamp.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "before",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return entries at or before this ISO 8601 timestamp.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          description: "A UUID string identifying this session recording.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "level",
        in: "query",
        required: false,
        schema: {
          description: "Only return entries at this level.",
          enum: ["info", "warn", "error"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description:
            "Maximum number of entries to return (1-500, default 100).",
          maximum: 500,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Number of entries to skip.",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "tracing_spans_aggregate_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/aggregate/",
    summary: "tracing_spans_aggregate_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  compareFilter: {
                    allOf: [
                      {
                        properties: {
                          compare: {
                            default: false,
                            description:
                              "When true, also fetch results for a comparison window and return them under `compare`.",
                            type: "boolean",
                          },
                          compare_to: {
                            description:
                              "Relative date offset for the comparison window (e.g.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Optional comparison-window configuration.",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the primary window.",
                  },
                  filterGroup: {
                    default: [],
                    description:
                      "Property filters applied to spans in both windows.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  groupByEndpoint: {
                    default: false,
                    description:
                      "Group HTTP server spans by `METHOD route` (from `http.route`) in place of the span name, so raw paths like `/users/1` and `/users/2` fold into one row.",
                    type: "boolean",
                  },
                  includeHealth: {
                    default: false,
                    description:
                      "Also return `health_status` and `health_reason` per row, comparing each row with the same row in the comparison window, or in the previous period when `compareFilter` is off.",
                    type: "boolean",
                  },
                  includeImpact: {
                    default: false,
                    description:
                      "Also return the sessions and people behind each operation.",
                    type: "boolean",
                  },
                  limit: {
                    description:
                      "Max rows to return, ordered by total_duration_nano DESC.",
                    maximum: 5000,
                    minimum: 1,
                    type: "integer",
                  },
                  offset: {
                    description: "Row offset for pagination.",
                    minimum: 0,
                    type: "integer",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "The span aggregation query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_attribute_breakdown_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/attribute-breakdown/",
    summary: "tracing_spans_attribute_breakdown_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  breakdownKey: {
                    description: "Attribute key to group by (e.g.",
                    type: "string",
                  },
                  breakdownType: {
                    allOf: [
                      {
                        description: "* `span` - span",
                        enum: [
                          "span",
                          "span_attribute",
                          "span_resource_attribute",
                        ],
                        type: "string",
                      },
                    ],
                    description:
                      'Where the key lives: "span" for allowlisted top-level span columns, "span_attribute" for span-level attributes, "span_resource_attribute" for resource-level attributes.',
                  },
                  compareFilter: {
                    allOf: [
                      {
                        properties: {
                          compare: {
                            default: false,
                            description:
                              "When true, also fetch results for a comparison window and return them under `compare`.",
                            type: "boolean",
                          },
                          compare_to: {
                            description:
                              "Relative date offset for the comparison window (e.g.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Optional comparison-window configuration.",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the primary window.",
                  },
                  excludeBreakdownFilter: {
                    default: false,
                    description:
                      "Drop filters targeting the breakdown key itself (including serviceNames for a service_name breakdown), so a facet's value list stays complete while one of its values is selected.",
                    type: "boolean",
                  },
                  facetSearch: {
                    description:
                      "Type-ahead filter over the breakdown field's own values (case-insensitive substring match).",
                    type: "string",
                  },
                  filterGroup: {
                    default: [],
                    description:
                      "Property filters scoping the spans the breakdown runs over (e.g.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  orderBy: {
                    allOf: [
                      {
                        description: "* `count` - count",
                        enum: ["count", "error_count"],
                        type: "string",
                      },
                    ],
                    description:
                      "Order rows by span count or error count, descending.",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                },
                required: ["breakdownKey", "breakdownType"],
                type: "object",
              },
            ],
            description: "The attribute breakdown query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_attributes_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/attributes/",
    summary: "tracing_spans_attributes_retrieve",
    parameters: [
      {
        name: "attribute_type",
        in: "query",
        required: false,
        schema: {
          description:
            'Type of attributes: "span_attribute" for span-level attributes, "span_resource_attribute" for resource-level attributes.',
          enum: ["span_attribute", "span_resource_attribute"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "dateRange",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded date range object, e.g.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Range start: -1h, -7d or ISO 8601.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "Range end, same format.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max results (default: 100).",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Pagination offset (default: 0).",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Search filter for attribute names.",
          type: "string",
        },
      },
      {
        name: "search_values",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "When true, the search query also matches attribute values (not just keys), so a value such as a trace_id finds the key holding it.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "tracing_spans_count_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/count/",
    summary: "tracing_spans_count_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the count.",
                  },
                  filterGroup: {
                    description: "Property filters for the count.",
                    oneOf: [
                      {
                        description:
                          "A flat list of filters, combined with AND.",
                        items: {
                          properties: {
                            key: {
                              description: "Attribute key.",
                              type: "string",
                            },
                            operator: {
                              allOf: [
                                {
                                  description: "* `exact` - exact",
                                  enum: [
                                    "exact",
                                    "is_not",
                                    "icontains",
                                    "not_icontains",
                                    "starts_with",
                                    "not_starts_with",
                                    "ends_with",
                                    "not_ends_with",
                                    "regex",
                                    "not_regex",
                                    "gt",
                                    "lt",
                                    "is_set",
                                    "is_not_set",
                                  ],
                                  type: "string",
                                },
                              ],
                              description: "Comparison operator.",
                            },
                            type: {
                              allOf: [
                                {
                                  description: "* `span` - span",
                                  enum: [
                                    "span",
                                    "span_attribute",
                                    "span_resource_attribute",
                                  ],
                                  type: "string",
                                },
                              ],
                              description:
                                '"span" filters built-in span fields.',
                            },
                            value: { description: "Value to compare against." },
                          },
                          required: ["key", "operator", "type"],
                          type: "object",
                        },
                        type: "array",
                      },
                      {
                        description:
                          "A nested group of filter groups, as the UI filter editor builds it.",
                        properties: {
                          type: {
                            description: "How the inner groups combine.",
                            enum: ["AND", "OR"],
                            type: "string",
                          },
                          values: {
                            description: "The inner filter groups.",
                            items: {
                              properties: {
                                type: {
                                  description:
                                    "How the filters in this group combine.",
                                  enum: ["AND", "OR"],
                                  type: "string",
                                },
                                values: {
                                  description:
                                    "The property filters in this group.",
                                  items: {
                                    properties: {
                                      key: {
                                        description: "Attribute key.",
                                        type: "string",
                                      },
                                      operator: {
                                        allOf: [
                                          {
                                            description: "* `exact` - exact",
                                            enum: [
                                              "exact",
                                              "is_not",
                                              "icontains",
                                              "not_icontains",
                                              "starts_with",
                                              "not_starts_with",
                                              "ends_with",
                                              "not_ends_with",
                                              "regex",
                                              "not_regex",
                                              "gt",
                                              "lt",
                                              "is_set",
                                              "is_not_set",
                                            ],
                                            type: "string",
                                          },
                                        ],
                                        description: "Comparison operator.",
                                      },
                                      type: {
                                        allOf: [
                                          {
                                            description: "* `span` - span",
                                            enum: [
                                              "span",
                                              "span_attribute",
                                              "span_resource_attribute",
                                            ],
                                            type: "string",
                                          },
                                        ],
                                        description:
                                          '"span" filters built-in span fields.',
                                      },
                                      value: {
                                        description:
                                          "Value to compare against.",
                                      },
                                    },
                                    required: ["key", "operator", "type"],
                                    type: "object",
                                  },
                                  type: "array",
                                },
                              },
                              required: ["type", "values"],
                              type: "object",
                            },
                            type: "array",
                          },
                        },
                        required: ["type", "values"],
                        type: "object",
                      },
                    ],
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The span count query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_duration_histogram_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/duration-histogram/",
    summary: "tracing_spans_duration_histogram_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the query.",
                  },
                  filterGroup: {
                    default: [],
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  rootSpans: {
                    default: true,
                    description:
                      "When true (default), bucket root-span durations only — a distribution of traces.",
                    type: "boolean",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The duration-histogram query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_error_counts_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/error-counts/",
    summary:
      "Count the exceptions the spans in view hit, by trace, by span and by session, for the",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          dateFrom: {
            description: "Start of the window the exceptions must fall in.",
            format: "date-time",
            type: "string",
          },
          dateTo: {
            description: "End of the window the exceptions must fall in.",
            format: "date-time",
            type: "string",
          },
          sessionIds: {
            description: "Session IDs to count exceptions for.",
            items: { type: "string" },
            maxItems: 200,
            type: "array",
          },
          spanIds: {
            description:
              "Hex span IDs to count exceptions for, matched against the exception's `$span_id` property.",
            items: { type: "string" },
            maxItems: 200,
            type: "array",
          },
          traceIds: {
            description:
              "Hex trace IDs to count exceptions for, matched against the exception's `$trace_id` property.",
            items: { type: "string" },
            maxItems: 200,
            type: "array",
          },
        },
        required: ["dateFrom", "dateTo"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_has_spans_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/has_spans/",
    summary: "tracing_spans_has_spans_retrieve",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "tracing_spans_impact_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/impact/",
    summary: "tracing_spans_impact_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the count.",
                  },
                  filterGroup: {
                    description: "Property filters for the count.",
                    oneOf: [
                      {
                        description:
                          "A flat list of filters, combined with AND.",
                        items: {
                          properties: {
                            key: {
                              description: "Attribute key.",
                              type: "string",
                            },
                            operator: {
                              allOf: [
                                {
                                  description: "* `exact` - exact",
                                  enum: [
                                    "exact",
                                    "is_not",
                                    "icontains",
                                    "not_icontains",
                                    "starts_with",
                                    "not_starts_with",
                                    "ends_with",
                                    "not_ends_with",
                                    "regex",
                                    "not_regex",
                                    "gt",
                                    "lt",
                                    "is_set",
                                    "is_not_set",
                                  ],
                                  type: "string",
                                },
                              ],
                              description: "Comparison operator.",
                            },
                            type: {
                              allOf: [
                                {
                                  description: "* `span` - span",
                                  enum: [
                                    "span",
                                    "span_attribute",
                                    "span_resource_attribute",
                                  ],
                                  type: "string",
                                },
                              ],
                              description:
                                '"span" filters built-in span fields.',
                            },
                            value: { description: "Value to compare against." },
                          },
                          required: ["key", "operator", "type"],
                          type: "object",
                        },
                        type: "array",
                      },
                      {
                        description:
                          "A nested group of filter groups, as the UI filter editor builds it.",
                        properties: {
                          type: {
                            description: "How the inner groups combine.",
                            enum: ["AND", "OR"],
                            type: "string",
                          },
                          values: {
                            description: "The inner filter groups.",
                            items: {
                              properties: {
                                type: {
                                  description:
                                    "How the filters in this group combine.",
                                  enum: ["AND", "OR"],
                                  type: "string",
                                },
                                values: {
                                  description:
                                    "The property filters in this group.",
                                  items: {
                                    properties: {
                                      key: {
                                        description: "Attribute key.",
                                        type: "string",
                                      },
                                      operator: {
                                        allOf: [
                                          {
                                            description: "* `exact` - exact",
                                            enum: [
                                              "exact",
                                              "is_not",
                                              "icontains",
                                              "not_icontains",
                                              "starts_with",
                                              "not_starts_with",
                                              "ends_with",
                                              "not_ends_with",
                                              "regex",
                                              "not_regex",
                                              "gt",
                                              "lt",
                                              "is_set",
                                              "is_not_set",
                                            ],
                                            type: "string",
                                          },
                                        ],
                                        description: "Comparison operator.",
                                      },
                                      type: {
                                        allOf: [
                                          {
                                            description: "* `span` - span",
                                            enum: [
                                              "span",
                                              "span_attribute",
                                              "span_resource_attribute",
                                            ],
                                            type: "string",
                                          },
                                        ],
                                        description:
                                          '"span" filters built-in span fields.',
                                      },
                                      value: {
                                        description:
                                          "Value to compare against.",
                                      },
                                    },
                                    required: ["key", "operator", "type"],
                                    type: "object",
                                  },
                                  type: "array",
                                },
                              },
                              required: ["type", "values"],
                              type: "object",
                            },
                            type: "array",
                          },
                        },
                        required: ["type", "values"],
                        type: "object",
                      },
                    ],
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The impact query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_latency_heatmap_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/latency-heatmap/",
    summary: "tracing_spans_latency_heatmap_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the query.",
                  },
                  filterGroup: {
                    default: [],
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  rootSpans: {
                    default: true,
                    description:
                      "When true (default), bucket root-span durations only — a distribution of traces.",
                    type: "boolean",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The latency-heatmap query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_query_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/query/",
    summary: "tracing_spans_query_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  after: {
                    description:
                      "Keyset pagination cursor from a previous timestamp-ordered response.",
                    type: "string",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the query.",
                  },
                  excludeAttributes: {
                    default: false,
                    description:
                      "Omit the per-span attributes and resource attributes maps from results to keep payloads compact.",
                    type: "boolean",
                  },
                  filterGroup: {
                    default: [],
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  flatSpans: {
                    default: false,
                    description:
                      "Return the matching spans themselves, one row per span (root and child), instead of collapsing to traces.",
                    type: "boolean",
                  },
                  includeEvents: {
                    default: false,
                    description:
                      "Include each span's OpenTelemetry events, such as recorded exceptions.",
                    type: "boolean",
                  },
                  limit: {
                    default: 100,
                    description: "Max results (1-1000).",
                    type: "integer",
                  },
                  offset: {
                    description:
                      "Pagination offset, used when ordering by a column (e.g.",
                    minimum: 0,
                    type: "integer",
                  },
                  orderBy: {
                    allOf: [
                      {
                        description: "* `timestamp` - timestamp",
                        enum: ["timestamp", "duration"],
                        type: "string",
                      },
                    ],
                    description: "Column to order by.",
                  },
                  orderDirection: {
                    allOf: [
                      {
                        description: "* `ASC` - ASC",
                        enum: ["ASC", "DESC"],
                        type: "string",
                      },
                    ],
                    description: "Order direction.",
                  },
                  prefetchSpans: {
                    description:
                      "Number of child spans to prefetch per trace (1-100).",
                    type: "integer",
                  },
                  rootSpans: {
                    default: true,
                    description: "Filter to root spans only.",
                    type: "boolean",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                  traceId: {
                    description: "Filter to a specific trace ID (hex string).",
                    type: "string",
                  },
                },
                type: "object",
              },
            ],
            description: "The tracing spans query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_service_names_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/service-names/",
    summary: "tracing_spans_service_names_retrieve",
    parameters: [
      {
        name: "dateRange",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded date range object, e.g.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Range start: -1h, -7d or ISO 8601.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "Range end, same format.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "search",
        in: "query",
        required: false,
        schema: {
          description: "Search filter for service names.",
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "tracing_spans_service_health_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/service_health/",
    summary: "tracing_spans_service_health_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          baselineDateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Relative (-30m, -6h, -7d) or ISO 8601.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "Same format.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "An explicit baseline window.",
          },
          query: {
            allOf: [
              {
                properties: {
                  compare: {
                    allOf: [
                      {
                        description: "* `none` - None",
                        enum: [
                          "none",
                          "previous_period",
                          "previous_day",
                          "previous_week",
                        ],
                        type: "string",
                      },
                    ],
                    default: "previous_period",
                    description: "The baseline.",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description:
                              "Relative (-30m, -6h, -7d) or ISO 8601.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "Same format.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "The window to score.",
                  },
                  environment: {
                    description:
                      "Only this environment, matched without case on deployment.environment.name, then deployment.environment, then env.",
                    type: ["string", "null"],
                  },
                  limit: {
                    default: 25,
                    description: "Max service rows, 1-200.",
                    maximum: 200,
                    minimum: 1,
                    type: "integer",
                  },
                  orderBy: {
                    allOf: [
                      {
                        description: "* `status` - Status",
                        enum: [
                          "status",
                          "error_rate",
                          "p95",
                          "throughput",
                          "error_count",
                        ],
                        type: "string",
                      },
                    ],
                    default: "status",
                    description:
                      "status (default) puts silent, regressed and degraded first.",
                  },
                  serviceNames: {
                    description: "Only these services.",
                    items: { type: "string" },
                    maxItems: 100,
                    type: "array",
                  },
                  spanScope: {
                    allOf: [
                      {
                        description: "* `entry` - Entry",
                        enum: ["entry", "all"],
                        type: "string",
                      },
                    ],
                    default: "entry",
                    description:
                      "entry (default) counts root, server and consumer spans, one per request.",
                  },
                },
                type: "object",
              },
            ],
            description: "The service health query.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_sparkline_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/sparkline/",
    summary: "tracing_spans_sparkline_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the query.",
                  },
                  filterGroup: {
                    default: [],
                    description: "Property filters for the query.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  rootSpans: {
                    default: false,
                    description:
                      "When true, count only root spans (one per trace) so the bars reflect the Traces view.",
                    type: "boolean",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  statusCodes: {
                    description:
                      "Filter by OTel span status codes (0 Unset, 1 OK, 2 Error) — not HTTP status codes.",
                    items: { type: "integer" },
                    type: "array",
                  },
                },
                type: "object",
              },
            ],
            description: "The sparkline query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_stored_trace_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/stored_trace/",
    summary:
      "Resolve a trace id from another product to a trace that Tracing stores spans for, so a",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "query",
        required: true,
        schema: {
          description:
            "A trace id from another product, such as an `$ai_trace_id`.",
          maxLength: 255,
          minLength: 1,
          type: "string",
        },
      },
    ],
  },
  {
    id: "tracing_spans_symbol_stats_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/symbol-stats/",
    summary: "tracing_spans_symbol_stats_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description:
                      "Current period to aggregate over; the prior equal-length window is the comparison.",
                  },
                  filePath: {
                    description:
                      "Repo-relative path of the source file to aggregate (e.g.",
                    type: "string",
                  },
                  symbols: {
                    description:
                      "Optional symbol (function) line ranges, supplied by the client from its own AST/LSP.",
                    items: {
                      properties: {
                        endLine: {
                          description:
                            "Last line of the symbol's range, inclusive.",
                          minimum: 1,
                          type: "integer",
                        },
                        name: {
                          description: "Opaque identifier (e.g.",
                          type: ["string", "null"],
                        },
                        startLine: {
                          description:
                            "First line of the symbol's range, inclusive.",
                          minimum: 1,
                          type: "integer",
                        },
                      },
                      required: ["endLine", "startLine"],
                      type: "object",
                    },
                    type: "array",
                  },
                },
                required: ["filePath"],
                type: "object",
              },
            ],
            description:
              "The symbol-stats per-symbol aggregation query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_trace_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/trace/{trace_id}/",
    summary: "tracing_spans_trace_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "path",
        required: true,
        schema: { pattern: "^[a-zA-Z0-9]+$", type: "string" },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          dateRange: {
            allOf: [
              {
                properties: {
                  date_from: {
                    description: "Start of the date range.",
                    type: ["string", "null"],
                  },
                  date_to: {
                    description: "End of the date range.",
                    type: ["string", "null"],
                  },
                },
                type: "object",
              },
            ],
            description: "Date range for the query.",
          },
          excludeAttributes: {
            default: false,
            description:
              "Omit the per-span attributes, resource attributes and events from results to keep payloads compact.",
            type: "boolean",
          },
          offset: {
            description:
              "Pagination offset into the trace's spans (ordered by start time ascending).",
            minimum: 0,
            type: "integer",
          },
          summary: {
            default: false,
            description:
              "Return a compact digest of the trace in `summary` instead of every span (`results` comes back empty): duration, root span, span/service/error counts, the top spans by self time, the critical path fro…",
            type: "boolean",
          },
          summaryLimit: {
            default: 10,
            description:
              "With `summary`, how many entries each summary list keeps (1-50).",
            maximum: 50,
            minimum: 1,
            type: "integer",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_trace_ai_events_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/trace/{trace_id}/ai_events/",
    summary:
      "List the LLM analytics events whose `$ai_trace_id` is this trace's id, so the waterfall",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "trace_id",
        in: "path",
        required: true,
        schema: { pattern: "^[a-zA-Z0-9]+$", type: "string" },
      },
    ],
  },
  {
    id: "tracing_spans_tree_create",
    method: "POST",
    path: "/api/projects/{project_id}/tracing/spans/tree/",
    summary: "tracing_spans_tree_create",
    parameters: [
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          query: {
            allOf: [
              {
                properties: {
                  compareFilter: {
                    allOf: [
                      {
                        properties: {
                          compare: {
                            default: false,
                            description:
                              "When true, also fetch results for a comparison window and return them under `compare`.",
                            type: "boolean",
                          },
                          compare_to: {
                            description:
                              "Relative date offset for the comparison window (e.g.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Optional comparison-window configuration.",
                  },
                  dateRange: {
                    allOf: [
                      {
                        properties: {
                          date_from: {
                            description: "Start of the date range.",
                            type: ["string", "null"],
                          },
                          date_to: {
                            description: "End of the date range.",
                            type: ["string", "null"],
                          },
                        },
                        type: "object",
                      },
                    ],
                    description: "Date range for the primary window.",
                  },
                  filterGroup: {
                    default: [],
                    description:
                      "Additional property filters applied to spans in both windows.",
                    items: {
                      properties: {
                        key: { description: "Attribute key.", type: "string" },
                        operator: {
                          allOf: [
                            {
                              description: "* `exact` - exact",
                              enum: [
                                "exact",
                                "is_not",
                                "icontains",
                                "not_icontains",
                                "starts_with",
                                "not_starts_with",
                                "ends_with",
                                "not_ends_with",
                                "regex",
                                "not_regex",
                                "gt",
                                "lt",
                                "is_set",
                                "is_not_set",
                              ],
                              type: "string",
                            },
                          ],
                          description: "Comparison operator.",
                        },
                        type: {
                          allOf: [
                            {
                              description: "* `span` - span",
                              enum: [
                                "span",
                                "span_attribute",
                                "span_resource_attribute",
                              ],
                              type: "string",
                            },
                          ],
                          description: '"span" filters built-in span fields.',
                        },
                        value: { description: "Value to compare against." },
                      },
                      required: ["key", "operator", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  serviceName: {
                    description: "Service name that scopes the returned tree.",
                    type: "string",
                  },
                  serviceNames: {
                    description: "Filter by service names.",
                    items: { type: "string" },
                    type: "array",
                  },
                  sessionId: {
                    description:
                      "Only include spans whose session id equals this value, read from any of the project's session id attribute keys on span or resource attributes.",
                    maxLength: 200,
                    type: ["string", "null"],
                  },
                  spanName: {
                    description: "Span name to scope the matched trace set.",
                    type: "string",
                  },
                },
                required: ["serviceName", "spanName"],
                type: "object",
              },
            ],
            description: "The span call-tree aggregation query to execute.",
          },
        },
        required: ["query"],
        type: "object",
      },
    },
  },
  {
    id: "tracing_spans_values_retrieve",
    method: "GET",
    path: "/api/projects/{project_id}/tracing/spans/values/",
    summary: "tracing_spans_values_retrieve",
    parameters: [
      {
        name: "attribute_type",
        in: "query",
        required: false,
        schema: {
          description:
            'Type of attribute: "span" for built-in span fields (e.g.',
          enum: ["span", "span_attribute", "span_resource_attribute"],
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "dateRange",
        in: "query",
        required: false,
        schema: {
          description: "JSON-encoded date range object, e.g.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_from",
        in: "query",
        required: false,
        schema: {
          description: "Range start: -1h, -7d or ISO 8601.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "date_to",
        in: "query",
        required: false,
        schema: {
          description: "Range end, same format.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "key",
        in: "query",
        required: true,
        schema: {
          description: "The attribute key to get values for.",
          minLength: 1,
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Max results (default: 100).",
          maximum: 100,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Pagination offset (default: 0).",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "project_id",
        in: "path",
        required: true,
        schema: {
          description: "Project ID of the project you're trying to access.",
          type: "string",
        },
      },
      {
        name: "value",
        in: "query",
        required: false,
        schema: {
          description: "Search filter for attribute values.",
          type: "string",
        },
      },
    ],
  },
];
