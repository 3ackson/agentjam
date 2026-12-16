import type { ApiOperation } from "@agentjam/lib-harness";

export const DATADOG_V1_OPERATIONS: ApiOperation[] = [
  {
    id: "ListDashboards",
    method: "GET",
    path: "/api/v1/dashboard",
    summary: "Get all dashboards",
    parameters: [
      {
        name: "filter[shared]",
        in: "query",
        required: false,
        schema: {
          description:
            "When `true`, this query only returns shared custom created",
          type: "boolean",
        },
      },
      {
        name: "filter[deleted]",
        in: "query",
        required: false,
        schema: {
          description:
            "When `true`, this query returns only deleted custom-created",
          type: "boolean",
        },
      },
      {
        name: "count",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The maximum number of dashboards returned in the list.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "The specific offset to use as the beginning of the returned response.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "GetDashboard",
    method: "GET",
    path: "/api/v1/dashboard/{dashboard_id}",
    summary: "Get a dashboard",
    parameters: [
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the dashboard.", type: "string" },
      },
    ],
  },
  {
    id: "DeleteDashboard",
    method: "DELETE",
    path: "/api/v1/dashboard/{dashboard_id}",
    summary: "Delete a dashboard",
    parameters: [
      {
        name: "dashboard_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the dashboard.", type: "string" },
      },
    ],
  },
  {
    id: "MuteHost",
    method: "POST",
    path: "/api/v1/host/{host_name}/mute",
    summary: "Mute a host",
    parameters: [
      {
        name: "host_name",
        in: "path",
        required: true,
        schema: { description: "Name of the host to mute.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Combination of settings to mute a host.",
        properties: {
          end: {
            description: "POSIX timestamp in seconds when the host is unmuted.",
            format: "int64",
            type: "integer",
          },
          message: {
            description: "Message to associate with the muting of this host.",
            type: "string",
          },
          override: {
            description:
              "If true and the host is already muted, replaces existing host mute settings.",
            type: "boolean",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "UnmuteHost",
    method: "POST",
    path: "/api/v1/host/{host_name}/unmute",
    summary: "Unmute a host",
    parameters: [
      {
        name: "host_name",
        in: "path",
        required: true,
        schema: { description: "Name of the host to unmute.", type: "string" },
      },
    ],
  },
  {
    id: "ListHosts",
    method: "GET",
    path: "/api/v1/hosts",
    summary: "Get all hosts for your organization",
    parameters: [
      {
        name: "filter",
        in: "query",
        required: false,
        schema: {
          description: "String to filter search results.",
          type: "string",
        },
      },
      {
        name: "sort_field",
        in: "query",
        required: false,
        schema: { description: "Sort hosts by this field.", type: "string" },
      },
      {
        name: "sort_dir",
        in: "query",
        required: false,
        schema: { description: "Direction of sort.", type: "string" },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description:
            "Specify the starting point for the host search results.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "count",
        in: "query",
        required: false,
        schema: {
          description: "Number of hosts to return.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "from",
        in: "query",
        required: false,
        schema: {
          description:
            "Number of seconds since UNIX epoch from which you want to search your hosts.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "include_muted_hosts_data",
        in: "query",
        required: false,
        schema: {
          description:
            "Include information on the muted status of hosts and when the mute expires.",
          type: "boolean",
        },
      },
      {
        name: "include_hosts_metadata",
        in: "query",
        required: false,
        schema: {
          description:
            "Include additional metadata about the hosts (agent_version, machine, platform, processor, etc.).",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "GetHostTotals",
    method: "GET",
    path: "/api/v1/hosts/totals",
    summary: "Get the total number of active hosts",
    parameters: [
      {
        name: "from",
        in: "query",
        required: false,
        schema: {
          description:
            "Number of seconds from which you want to get total number of active hosts.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListActiveMetrics",
    method: "GET",
    path: "/api/v1/metrics",
    summary: "Get active metrics list",
    parameters: [
      {
        name: "from",
        in: "query",
        required: true,
        schema: {
          description: "Seconds since the Unix epoch.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "host",
        in: "query",
        required: false,
        schema: {
          description: "Hostname for filtering the list of metrics returned.",
          type: "string",
        },
      },
      {
        name: "tag_filter",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter metrics that have been submitted with the given tags.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "GetMetricMetadata",
    method: "GET",
    path: "/api/v1/metrics/{metric_name}",
    summary: "Get metric metadata",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: {
          description: "Name of the metric for which to get metadata.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "ListMonitors",
    method: "GET",
    path: "/api/v1/monitor",
    summary: "Get all monitors",
    parameters: [
      {
        name: "group_states",
        in: "query",
        required: false,
        schema: {
          description:
            "When specified, shows additional information about the group states.",
          type: "string",
        },
      },
      {
        name: "name",
        in: "query",
        required: false,
        schema: {
          description: "A string to filter monitors by name.",
          type: "string",
        },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list indicating what tags, if any, should be used to filter the list of monitors by scope.",
          type: "string",
        },
      },
      {
        name: "monitor_tags",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list indicating what service and/or custom tags, if any, should be used to filter the list of monitors.",
          type: "string",
        },
      },
      {
        name: "with_downtimes",
        in: "query",
        required: false,
        schema: {
          description:
            "If this argument is set to true, then the returned data includes all current active downtimes for each monitor.",
          type: "boolean",
        },
      },
      {
        name: "id_offset",
        in: "query",
        required: false,
        schema: {
          description:
            "Use this parameter for paginating through large sets of monitors.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          description: "The page to start paginating from.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page_size",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The number of monitors to return per page.",
          format: "int32",
          maximum: 1000,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "CreateMonitor",
    method: "POST",
    path: "/api/v1/monitor",
    summary: "Create a monitor",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Object describing a monitor.",
        properties: {
          assets: {
            description:
              "The list of monitor assets tied to a monitor, which represents key links for users to take action on monitor alerts (for example, runbooks).",
            items: {
              description:
                "Represents key links tied to a monitor to help users take action on alerts.",
              properties: {
                category: {
                  description:
                    "Indicates the type of asset this entity represents on a monitor.",
                  enum: ["runbook"],
                  type: "string",
                },
                name: {
                  description: "Name for the monitor asset",
                  type: "string",
                },
                resource_key: {
                  description:
                    "Represents the identifier of the internal Datadog resource that this asset represents.",
                  type: "string",
                },
                resource_type: {
                  description:
                    "Type of internal Datadog resource associated with a monitor asset.",
                  enum: ["notebook"],
                  type: "string",
                },
                url: { description: "URL link for the asset.", type: "string" },
              },
              required: ["name", "url", "category"],
              type: "object",
            },
            type: "array",
          },
          draft_status: {
            default: "published",
            description:
              "Indicates whether the monitor is in a draft or published state.",
            enum: ["draft", "published"],
            type: "string",
          },
          matching_downtimes: {
            description:
              "A list of active v1 downtimes that match this monitor.",
            items: {
              description:
                "Object describing a downtime that matches this monitor.",
              properties: {
                end: {
                  description: "POSIX timestamp to end the downtime.",
                  format: "int64",
                  nullable: true,
                  type: "integer",
                },
                scope: {
                  description: "The scope(s) to which the downtime applies.",
                  items: { description: "A scope.", type: "string" },
                  type: "array",
                },
                start: {
                  description: "POSIX timestamp to start the downtime.",
                  format: "int64",
                  type: "integer",
                },
              },
              required: [],
              type: "object",
            },
            type: "array",
          },
          message: {
            description:
              "A message to include with notifications for this monitor.",
            type: "string",
          },
          name: { description: "The monitor name.", type: "string" },
          options: {
            description: "List of options associated with your monitor.",
            properties: {
              enable_logs_sample: {
                description:
                  "Whether or not to send a log sample when the log monitor triggers.",
                type: "boolean",
              },
              enable_samples: {
                description:
                  "Whether or not to send a list of samples when the monitor triggers.",
                type: "boolean",
              },
              escalation_message: {
                description:
                  "We recommend using the [is_renotify](https://docs.datadoghq.com/monitors/notify/?tab=is_alert#renotify),",
                type: "string",
              },
              evaluation_delay: {
                description:
                  "Time (in seconds) to delay evaluation, as a non-negative integer.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              group_retention_duration: {
                description:
                  "The time span after which groups with missing data are dropped from the monitor state.",
                type: "string",
              },
              groupby_simple_monitor: {
                description:
                  "Whether the log alert monitor triggers a single alert or multiple alerts when any group breaches a threshold.",
                type: "boolean",
              },
              include_tags: {
                default: true,
                description:
                  "A Boolean indicating whether notifications from this monitor automatically inserts its triggering tags into the title.",
                type: "boolean",
              },
              locked: {
                description:
                  "Whether or not the monitor is locked (only editable by creator and admins).",
                type: "boolean",
              },
              min_failure_duration: {
                default: 0,
                description:
                  "How long the test should be in failure before alerting (integer, number of seconds, max 7200).",
                format: "int64",
                maximum: 7200,
                minimum: 0,
                nullable: true,
                type: "integer",
              },
              min_location_failed: {
                default: 1,
                description:
                  "The minimum number of locations in failure at the same time during",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              new_group_delay: {
                description:
                  "Time (in seconds) to skip evaluations for new groups.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              new_host_delay: {
                default: 300,
                description:
                  "Time (in seconds) to allow a host to boot and applications",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              no_data_timeframe: {
                description:
                  "The number of minutes before a monitor notifies after data stops reporting.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              notification_preset_name: {
                default: "show_all",
                description:
                  "Toggles the display of additional content sent in the monitor notification.",
                enum: [
                  "show_all",
                  "hide_query",
                  "hide_handles",
                  "hide_all",
                  "hide_query_and_handles",
                  "show_only_snapshot",
                  "hide_handles_and_footer",
                ],
                type: "string",
              },
              notify_audit: {
                default: false,
                description:
                  "A Boolean indicating whether tagged users is notified on changes to this monitor.",
                type: "boolean",
              },
              notify_by: {
                description: "Controls what granularity a monitor alerts on.",
                items: { description: "A grouping tag.", type: "string" },
                type: "array",
              },
              notify_no_data: {
                description:
                  "A Boolean indicating whether this monitor notifies when data stops reporting.",
                type: "boolean",
              },
              on_missing_data: {
                description:
                  "Controls how groups or monitors are treated if an evaluation does not return any data points.",
                enum: [
                  "default",
                  "show_no_data",
                  "show_and_notify_no_data",
                  "resolve",
                ],
                type: "string",
              },
              renotify_interval: {
                default: null,
                description:
                  "The number of minutes after the last notification before a monitor re-notifies on the current status.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              renotify_occurrences: {
                description:
                  "The number of times re-notification messages should be sent on the current status at the provided re-notification interval.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              renotify_statuses: {
                description:
                  "The types of monitor statuses for which re-notification messages are sent.",
                items: {
                  description:
                    "The different statuses for which renotification is supported.",
                  enum: ["alert", "warn", "no data"],
                  type: "string",
                },
                nullable: true,
                type: "array",
              },
              require_full_window: {
                description:
                  "A Boolean indicating whether this monitor needs a full window of data before it’s evaluated.",
                type: "boolean",
              },
              scheduling_options: {
                description: "Configuration options for scheduling.",
                properties: {
                  custom_schedule: {
                    description:
                      "Configuration options for the custom schedule.",
                    properties: {
                      recurrences: {
                        description: "Array of custom schedule recurrences.",
                        items: {
                          description:
                            "Configuration for a recurrence set on the monitor options for custom schedule.",
                          properties: {
                            rrule: {
                              description:
                                "Defines the recurrence rule (RRULE) for a given schedule.",
                              type: "string",
                            },
                            start: {
                              description:
                                "Defines the start date and time of the recurring schedule.",
                              type: "string",
                            },
                            timezone: {
                              description:
                                "Defines the timezone the schedule runs on.",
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
                  evaluation_window: {
                    description:
                      "Configuration options for the evaluation window.",
                    properties: {
                      day_starts: {
                        description:
                          "The time of the day at which a one day cumulative evaluation window starts.",
                        type: "string",
                      },
                      hour_starts: {
                        description:
                          "The minute of the hour at which a one hour cumulative evaluation window starts.",
                        format: "int32",
                        maximum: 59,
                        minimum: 0,
                        type: "integer",
                      },
                      month_starts: {
                        description:
                          "The day of the month at which a one month cumulative evaluation window starts.",
                        format: "int32",
                        maximum: 1,
                        minimum: 1,
                        type: "integer",
                      },
                      timezone: {
                        description:
                          "The timezone of the time of the day of the cumulative evaluation window start.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              silenced: {
                additionalProperties: {
                  description:
                    "UTC epoch timestamp in seconds when the downtime for the group expires.",
                  format: "int64",
                  nullable: true,
                  type: "integer",
                },
                description:
                  "Information about the downtime applied to the monitor.",
                type: "object",
              },
              synthetics_check_id: {
                description: "ID of the corresponding Synthetic check.",
                nullable: true,
                type: "string",
              },
              threshold_windows: {
                description: "Alerting time window options.",
                properties: {
                  recovery_window: {
                    description:
                      "Describes how long an anomalous metric must be normal before the alert recovers.",
                    nullable: true,
                    type: "string",
                  },
                  trigger_window: {
                    description:
                      "Describes how long a metric must be anomalous before an alert triggers.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
              thresholds: {
                description:
                  "List of the different monitor threshold available.",
                properties: {
                  critical: {
                    description: "The monitor `CRITICAL` threshold.",
                    format: "double",
                    type: "number",
                  },
                  critical_query: {
                    description:
                      "Query evaluated as a dynamic `CRITICAL` threshold.",
                    type: "string",
                  },
                  critical_recovery: {
                    description: "The monitor `CRITICAL` recovery threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  critical_recovery_query: {
                    description:
                      "Query evaluated as a dynamic `CRITICAL` recovery threshold.",
                    type: "string",
                  },
                  ok: {
                    description: "The monitor `OK` threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  unknown: {
                    description: "The monitor UNKNOWN threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  warning: {
                    description: "The monitor `WARNING` threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  warning_recovery: {
                    description: "The monitor `WARNING` recovery threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                },
                type: "object",
              },
              timeout_h: {
                default: null,
                description:
                  "The number of hours of the monitor not reporting data before it automatically resolves from a triggered state.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              variables: {
                description:
                  "List of requests that can be used in the monitor query.",
                items: {
                  description: "A formula and function query.",
                  oneOf: [
                    {
                      description: "A formula and functions events query.",
                      properties: {
                        compute: {
                          description: "Compute options.",
                          properties: {
                            aggregation: {},
                            interval: {
                              description: "A time interval in milliseconds.",
                              format: "int64",
                              type: "integer",
                            },
                            metric: {
                              description: "Measurable attribute to compute.",
                              type: "string",
                            },
                            name: {
                              description:
                                "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                              type: "string",
                            },
                            source: {
                              description:
                                "Source reference for composite query payloads.",
                              type: "string",
                            },
                          },
                          required: ["aggregation"],
                          type: "object",
                        },
                        data_source: {
                          description:
                            "Data source for event platform-based queries.",
                          enum: [
                            "rum",
                            "ci_pipelines",
                            "ci_tests",
                            "audit",
                            "events",
                            "logs",
                            "spans",
                            "database_queries",
                            "network",
                            "network_path",
                            "llm_observability",
                          ],
                          type: "string",
                        },
                        group_by: {
                          description: "Group by options.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        indexes: {
                          description:
                            "An array of index names to query in the stream.",
                          items: {
                            description:
                              "A log index set up for your organization.",
                            type: "string",
                          },
                          type: "array",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        search: {
                          description: "Search options.",
                          properties: {
                            query: {
                              description: "Events search string.",
                              type: "string",
                            },
                          },
                          required: ["query"],
                          type: "object",
                        },
                      },
                      required: ["data_source", "compute", "name"],
                      type: "object",
                    },
                    {
                      description: "A formula and functions cost query.",
                      properties: {
                        aggregator: {
                          description:
                            "Aggregation methods for metric queries.",
                          enum: [
                            "avg",
                            "sum",
                            "max",
                            "min",
                            "last",
                            "area",
                            "l2norm",
                            "percentile",
                            "stddev",
                          ],
                          type: "string",
                        },
                        data_source: {
                          description: "Data source for cost queries.",
                          enum: ["cloud_cost", "datadog_usage"],
                          type: "string",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query: {
                          description: "The monitor query.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "query"],
                      type: "object",
                    },
                    {
                      description:
                        "A formula and functions data quality query.",
                      properties: {
                        data_source: {
                          description: "Data source for data quality queries.",
                          enum: ["data_quality_metrics"],
                          type: "string",
                        },
                        filter: {
                          description:
                            "Filter expression used to match on data entities.",
                          type: "string",
                        },
                        group_by: {
                          description:
                            "Optional grouping fields for aggregation.",
                          items: {
                            description: "A field name to group results by.",
                            type: "string",
                          },
                          type: "array",
                        },
                        measure: {
                          description: "The data quality measure to query.",
                          type: "string",
                        },
                        monitor_options: {
                          description:
                            "Monitor configuration options for data quality queries.",
                          properties: {
                            consecutive_runs: {
                              description:
                                "Number of consecutive runs that must breach before the monitor alerts.",
                              format: "int64",
                              minimum: 1,
                              type: "integer",
                            },
                            crontab_override: {
                              description:
                                "Crontab expression to override the default schedule.",
                              type: "string",
                            },
                            custom_sql: {
                              description: "Custom SQL query for the monitor.",
                              type: "string",
                            },
                            custom_where: {
                              description: "Custom WHERE clause for the query.",
                              type: "string",
                            },
                            detection_type: {},
                            group_by_columns: {
                              description: "Columns to group results by.",
                              items: {
                                description:
                                  "A column name to group results by.",
                                type: "string",
                              },
                              type: "array",
                            },
                            model_configuration: {},
                            model_type_override: {},
                            platform_settings: {},
                            sensitivity: {
                              description:
                                "Sensitivity of the anomaly detection model, expressed as a multiplier on the width",
                              format: "double",
                              type: "number",
                            },
                            source_to_target_config: {},
                          },
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        run_filter: {
                          description:
                            "Optional filter on individual runs, using metrics filter syntax.",
                          type: "string",
                        },
                        schema_version: {
                          description:
                            "Schema version for the data quality query.",
                          type: "string",
                        },
                        scope: {
                          description:
                            "Optional scoping expression to further filter metrics.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "measure", "filter"],
                      type: "object",
                    },
                    {
                      description: "A formula and functions data jobs query.",
                      properties: {
                        job_type: {
                          description: "The type of job being monitored.",
                          type: "string",
                        },
                        jobs_query: {
                          description:
                            "Filter expression used to select the jobs to monitor.",
                          type: "string",
                        },
                        monitor_options: {
                          description:
                            "Monitor configuration options for data jobs queries.",
                          properties: {
                            alert_on_every_failure: {
                              description:
                                "Alert separately for each failed run instead of on the count of trailing failures.",
                              type: "boolean",
                            },
                          },
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query_dialect: {
                          description: "Query dialect for data jobs queries.",
                          type: "string",
                        },
                        run_filter: {
                          description:
                            "Optional filter on individual runs, using metrics filter syntax.",
                          type: "string",
                        },
                      },
                      required: [
                        "name",
                        "jobs_query",
                        "job_type",
                        "query_dialect",
                      ],
                      type: "object",
                    },
                    {
                      additionalProperties: false,
                      description:
                        "A formula and functions aggregate augmented query.",
                      properties: {
                        augment_query: {
                          description:
                            "Augment query for aggregate augmented queries.",
                          oneOf: [{}, {}],
                        },
                        base_query: {
                          description: "Base query for aggregate queries.",
                          oneOf: [{}, {}],
                        },
                        compute: {
                          description: "Compute options for the query.",
                          items: {
                            description: "Compute options.",
                            properties: {
                              aggregation: {},
                              interval: {
                                description: "A time interval in milliseconds.",
                                format: "int64",
                                type: "integer",
                              },
                              metric: {
                                description: "Measurable attribute to compute.",
                                type: "string",
                              },
                              name: {
                                description:
                                  "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                                type: "string",
                              },
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["aggregation"],
                            type: "object",
                          },
                          minItems: 1,
                          type: "array",
                        },
                        data_source: {
                          description:
                            "Data source for aggregate augmented queries.",
                          enum: ["aggregate_augmented_query"],
                          type: "string",
                        },
                        group_by: {
                          description: "Group by options for the query.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        join_condition: {
                          additionalProperties: false,
                          description:
                            "Join condition for aggregate augmented queries.",
                          properties: {
                            augment_attribute: {
                              description:
                                "Attribute from the augment query to join on.",
                              type: "string",
                            },
                            base_attribute: {
                              description:
                                "Attribute from the base query to join on.",
                              type: "string",
                            },
                            join_type: {},
                          },
                          required: [
                            "base_attribute",
                            "augment_attribute",
                            "join_type",
                          ],
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                      },
                      required: [
                        "data_source",
                        "base_query",
                        "augment_query",
                        "join_condition",
                        "compute",
                        "group_by",
                      ],
                      type: "object",
                    },
                    {
                      additionalProperties: false,
                      description:
                        "A formula and functions aggregate filtered query.",
                      properties: {
                        base_query: {
                          description: "Base query for aggregate queries.",
                          oneOf: [{}, {}],
                        },
                        compute: {
                          description: "Compute options for the query.",
                          items: {
                            description: "Compute options.",
                            properties: {
                              aggregation: {},
                              interval: {
                                description: "A time interval in milliseconds.",
                                format: "int64",
                                type: "integer",
                              },
                              metric: {
                                description: "Measurable attribute to compute.",
                                type: "string",
                              },
                              name: {
                                description:
                                  "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                                type: "string",
                              },
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["aggregation"],
                            type: "object",
                          },
                          type: "array",
                        },
                        data_source: {
                          description:
                            "Data source for aggregate filtered queries.",
                          enum: ["aggregate_filtered_query"],
                          type: "string",
                        },
                        filter_query: {
                          description:
                            "Filter query for aggregate filtered queries.",
                          oneOf: [{}, {}],
                        },
                        filters: {
                          description: "Filter conditions for the query.",
                          items: {
                            additionalProperties: false,
                            description:
                              "Filter definition for aggregate filtered queries.",
                            properties: {
                              base_attribute: {
                                description:
                                  "Attribute from the base query to filter on.",
                                type: "string",
                              },
                              exclude: {
                                default: false,
                                description:
                                  "Whether to exclude matching records instead of including them.",
                                type: "boolean",
                              },
                              filter_attribute: {
                                description:
                                  "Attribute from the filter query to match against.",
                                type: "string",
                              },
                            },
                            required: ["base_attribute", "filter_attribute"],
                            type: "object",
                          },
                          type: "array",
                        },
                        group_by: {
                          description: "Group by options for the query.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                      },
                      required: [
                        "data_source",
                        "base_query",
                        "filter_query",
                        "filters",
                      ],
                      type: "object",
                    },
                    {
                      description: "A formula and functions metrics query.",
                      properties: {
                        aggregator: {
                          description:
                            "Aggregation methods for metric queries.",
                          enum: [
                            "avg",
                            "sum",
                            "max",
                            "min",
                            "last",
                            "area",
                            "l2norm",
                            "percentile",
                            "stddev",
                          ],
                          type: "string",
                        },
                        data_source: {
                          description: "Data source for metrics queries.",
                          enum: ["metrics"],
                          type: "string",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query: {
                          description: "The metrics query definition.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "query"],
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
            },
            type: "object",
          },
          priority: {
            description:
              "Integer from 1 (high) to 5 (low) indicating alert severity.",
            format: "int64",
            nullable: true,
            type: "integer",
          },
          query: { description: "The monitor query.", type: "string" },
          restricted_roles: {
            description:
              "A list of unique role identifiers to define which roles are allowed to edit the monitor.",
            items: { description: "A role UUID.", type: "string" },
            nullable: true,
            type: "array",
          },
          tags: {
            description: "Tags associated to your monitor.",
            items: { description: "A Datadog tag.", type: "string" },
            type: "array",
          },
          type: {
            description: "The type of the monitor.",
            enum: [
              "composite",
              "event alert",
              "log alert",
              "metric alert",
              "process alert",
              "query alert",
              "rum alert",
              "service check",
              "synthetics alert",
              "trace-analytics alert",
              "slo alert",
              "event-v2 alert",
              "audit alert",
              "ci-pipelines alert",
              "ci-tests alert",
              "error-tracking alert",
              "database-monitoring alert",
              "network-performance alert",
              "cost alert",
              "data-quality alert",
              "network-path alert",
              "data-jobs alert",
              "llm-observability alert",
            ],
            type: "string",
          },
        },
        required: ["type", "query"],
        type: "object",
      },
    },
  },
  {
    id: "CheckCanDeleteMonitor",
    method: "GET",
    path: "/api/v1/monitor/can_delete",
    summary: "Check if a monitor can be deleted",
    parameters: [
      {
        name: "monitor_ids",
        in: "query",
        required: true,
        schema: {
          description: "The IDs of the monitor to check.",
          items: { format: "int64", type: "integer" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "SearchMonitorGroups",
    method: "GET",
    path: "/api/v1/monitor/groups/search",
    summary: "Monitors group search",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "After entering a search query on the [Triggered Monitors page][1], use the query parameter value in the",
          type: "string",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Page to start paginating from.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          default: 30,
          description: "Number of monitors to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description:
            "String for sort order, composed of field and sort order separate by a comma, for example `name,asc`.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "SearchMonitors",
    method: "GET",
    path: "/api/v1/monitor/search",
    summary: "Monitors search",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "After entering a search query in your [Manage Monitor page][1] use the query parameter value in the",
          type: "string",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Page to start paginating from.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "per_page",
        in: "query",
        required: false,
        schema: {
          default: 30,
          description: "Number of monitors to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description:
            "String for sort order, composed of field and sort order separate by a comma, for example `name,asc`.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "GetMonitor",
    method: "GET",
    path: "/api/v1/monitor/{monitor_id}",
    summary: "Get a monitor's details",
    parameters: [
      {
        name: "monitor_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the monitor",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "group_states",
        in: "query",
        required: false,
        schema: {
          description:
            "When specified, shows additional information about the group states.",
          type: "string",
        },
      },
      {
        name: "with_downtimes",
        in: "query",
        required: false,
        schema: {
          description:
            "If this argument is set to true, then the returned data includes all current active downtimes for the monitor.",
          type: "boolean",
        },
      },
      {
        name: "with_assets",
        in: "query",
        required: false,
        schema: {
          description:
            "If this argument is set to `true`, the returned data includes all assets tied to this monitor.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "UpdateMonitor",
    method: "PUT",
    path: "/api/v1/monitor/{monitor_id}",
    summary: "Edit a monitor",
    parameters: [
      {
        name: "monitor_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the monitor.",
          format: "int64",
          type: "integer",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Object describing a monitor update request.",
        properties: {
          assets: {
            description:
              "The list of monitor assets tied to a monitor, which represents key links for users to take action on monitor alerts (for example, runbooks).",
            items: {
              description:
                "Represents key links tied to a monitor to help users take action on alerts.",
              properties: {
                category: {
                  description:
                    "Indicates the type of asset this entity represents on a monitor.",
                  enum: ["runbook"],
                  type: "string",
                },
                name: {
                  description: "Name for the monitor asset",
                  type: "string",
                },
                resource_key: {
                  description:
                    "Represents the identifier of the internal Datadog resource that this asset represents.",
                  type: "string",
                },
                resource_type: {
                  description:
                    "Type of internal Datadog resource associated with a monitor asset.",
                  enum: ["notebook"],
                  type: "string",
                },
                url: { description: "URL link for the asset.", type: "string" },
              },
              required: ["name", "url", "category"],
              type: "object",
            },
            nullable: true,
            type: "array",
          },
          draft_status: {
            default: "published",
            description:
              "Indicates whether the monitor is in a draft or published state.",
            enum: ["draft", "published"],
            type: "string",
          },
          message: {
            description:
              "A message to include with notifications for this monitor.",
            type: "string",
          },
          name: { description: "The monitor name.", type: "string" },
          options: {
            description: "List of options associated with your monitor.",
            properties: {
              enable_logs_sample: {
                description:
                  "Whether or not to send a log sample when the log monitor triggers.",
                type: "boolean",
              },
              enable_samples: {
                description:
                  "Whether or not to send a list of samples when the monitor triggers.",
                type: "boolean",
              },
              escalation_message: {
                description:
                  "We recommend using the [is_renotify](https://docs.datadoghq.com/monitors/notify/?tab=is_alert#renotify),",
                type: "string",
              },
              evaluation_delay: {
                description:
                  "Time (in seconds) to delay evaluation, as a non-negative integer.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              group_retention_duration: {
                description:
                  "The time span after which groups with missing data are dropped from the monitor state.",
                type: "string",
              },
              groupby_simple_monitor: {
                description:
                  "Whether the log alert monitor triggers a single alert or multiple alerts when any group breaches a threshold.",
                type: "boolean",
              },
              include_tags: {
                default: true,
                description:
                  "A Boolean indicating whether notifications from this monitor automatically inserts its triggering tags into the title.",
                type: "boolean",
              },
              locked: {
                description:
                  "Whether or not the monitor is locked (only editable by creator and admins).",
                type: "boolean",
              },
              min_failure_duration: {
                default: 0,
                description:
                  "How long the test should be in failure before alerting (integer, number of seconds, max 7200).",
                format: "int64",
                maximum: 7200,
                minimum: 0,
                nullable: true,
                type: "integer",
              },
              min_location_failed: {
                default: 1,
                description:
                  "The minimum number of locations in failure at the same time during",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              new_group_delay: {
                description:
                  "Time (in seconds) to skip evaluations for new groups.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              new_host_delay: {
                default: 300,
                description:
                  "Time (in seconds) to allow a host to boot and applications",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              no_data_timeframe: {
                description:
                  "The number of minutes before a monitor notifies after data stops reporting.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              notification_preset_name: {
                default: "show_all",
                description:
                  "Toggles the display of additional content sent in the monitor notification.",
                enum: [
                  "show_all",
                  "hide_query",
                  "hide_handles",
                  "hide_all",
                  "hide_query_and_handles",
                  "show_only_snapshot",
                  "hide_handles_and_footer",
                ],
                type: "string",
              },
              notify_audit: {
                default: false,
                description:
                  "A Boolean indicating whether tagged users is notified on changes to this monitor.",
                type: "boolean",
              },
              notify_by: {
                description: "Controls what granularity a monitor alerts on.",
                items: { description: "A grouping tag.", type: "string" },
                type: "array",
              },
              notify_no_data: {
                description:
                  "A Boolean indicating whether this monitor notifies when data stops reporting.",
                type: "boolean",
              },
              on_missing_data: {
                description:
                  "Controls how groups or monitors are treated if an evaluation does not return any data points.",
                enum: [
                  "default",
                  "show_no_data",
                  "show_and_notify_no_data",
                  "resolve",
                ],
                type: "string",
              },
              renotify_interval: {
                default: null,
                description:
                  "The number of minutes after the last notification before a monitor re-notifies on the current status.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              renotify_occurrences: {
                description:
                  "The number of times re-notification messages should be sent on the current status at the provided re-notification interval.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              renotify_statuses: {
                description:
                  "The types of monitor statuses for which re-notification messages are sent.",
                items: {
                  description:
                    "The different statuses for which renotification is supported.",
                  enum: ["alert", "warn", "no data"],
                  type: "string",
                },
                nullable: true,
                type: "array",
              },
              require_full_window: {
                description:
                  "A Boolean indicating whether this monitor needs a full window of data before it’s evaluated.",
                type: "boolean",
              },
              scheduling_options: {
                description: "Configuration options for scheduling.",
                properties: {
                  custom_schedule: {
                    description:
                      "Configuration options for the custom schedule.",
                    properties: {
                      recurrences: {
                        description: "Array of custom schedule recurrences.",
                        items: {
                          description:
                            "Configuration for a recurrence set on the monitor options for custom schedule.",
                          properties: {
                            rrule: {
                              description:
                                "Defines the recurrence rule (RRULE) for a given schedule.",
                              type: "string",
                            },
                            start: {
                              description:
                                "Defines the start date and time of the recurring schedule.",
                              type: "string",
                            },
                            timezone: {
                              description:
                                "Defines the timezone the schedule runs on.",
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
                  evaluation_window: {
                    description:
                      "Configuration options for the evaluation window.",
                    properties: {
                      day_starts: {
                        description:
                          "The time of the day at which a one day cumulative evaluation window starts.",
                        type: "string",
                      },
                      hour_starts: {
                        description:
                          "The minute of the hour at which a one hour cumulative evaluation window starts.",
                        format: "int32",
                        maximum: 59,
                        minimum: 0,
                        type: "integer",
                      },
                      month_starts: {
                        description:
                          "The day of the month at which a one month cumulative evaluation window starts.",
                        format: "int32",
                        maximum: 1,
                        minimum: 1,
                        type: "integer",
                      },
                      timezone: {
                        description:
                          "The timezone of the time of the day of the cumulative evaluation window start.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              silenced: {
                additionalProperties: {
                  description:
                    "UTC epoch timestamp in seconds when the downtime for the group expires.",
                  format: "int64",
                  nullable: true,
                  type: "integer",
                },
                description:
                  "Information about the downtime applied to the monitor.",
                type: "object",
              },
              synthetics_check_id: {
                description: "ID of the corresponding Synthetic check.",
                nullable: true,
                type: "string",
              },
              threshold_windows: {
                description: "Alerting time window options.",
                properties: {
                  recovery_window: {
                    description:
                      "Describes how long an anomalous metric must be normal before the alert recovers.",
                    nullable: true,
                    type: "string",
                  },
                  trigger_window: {
                    description:
                      "Describes how long a metric must be anomalous before an alert triggers.",
                    nullable: true,
                    type: "string",
                  },
                },
                type: "object",
              },
              thresholds: {
                description:
                  "List of the different monitor threshold available.",
                properties: {
                  critical: {
                    description: "The monitor `CRITICAL` threshold.",
                    format: "double",
                    type: "number",
                  },
                  critical_query: {
                    description:
                      "Query evaluated as a dynamic `CRITICAL` threshold.",
                    type: "string",
                  },
                  critical_recovery: {
                    description: "The monitor `CRITICAL` recovery threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  critical_recovery_query: {
                    description:
                      "Query evaluated as a dynamic `CRITICAL` recovery threshold.",
                    type: "string",
                  },
                  ok: {
                    description: "The monitor `OK` threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  unknown: {
                    description: "The monitor UNKNOWN threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  warning: {
                    description: "The monitor `WARNING` threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                  warning_recovery: {
                    description: "The monitor `WARNING` recovery threshold.",
                    format: "double",
                    nullable: true,
                    type: "number",
                  },
                },
                type: "object",
              },
              timeout_h: {
                default: null,
                description:
                  "The number of hours of the monitor not reporting data before it automatically resolves from a triggered state.",
                format: "int64",
                nullable: true,
                type: "integer",
              },
              variables: {
                description:
                  "List of requests that can be used in the monitor query.",
                items: {
                  description: "A formula and function query.",
                  oneOf: [
                    {
                      description: "A formula and functions events query.",
                      properties: {
                        compute: {
                          description: "Compute options.",
                          properties: {
                            aggregation: {},
                            interval: {
                              description: "A time interval in milliseconds.",
                              format: "int64",
                              type: "integer",
                            },
                            metric: {
                              description: "Measurable attribute to compute.",
                              type: "string",
                            },
                            name: {
                              description:
                                "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                              type: "string",
                            },
                            source: {
                              description:
                                "Source reference for composite query payloads.",
                              type: "string",
                            },
                          },
                          required: ["aggregation"],
                          type: "object",
                        },
                        data_source: {
                          description:
                            "Data source for event platform-based queries.",
                          enum: [
                            "rum",
                            "ci_pipelines",
                            "ci_tests",
                            "audit",
                            "events",
                            "logs",
                            "spans",
                            "database_queries",
                            "network",
                            "network_path",
                            "llm_observability",
                          ],
                          type: "string",
                        },
                        group_by: {
                          description: "Group by options.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        indexes: {
                          description:
                            "An array of index names to query in the stream.",
                          items: {
                            description:
                              "A log index set up for your organization.",
                            type: "string",
                          },
                          type: "array",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        search: {
                          description: "Search options.",
                          properties: {
                            query: {
                              description: "Events search string.",
                              type: "string",
                            },
                          },
                          required: ["query"],
                          type: "object",
                        },
                      },
                      required: ["data_source", "compute", "name"],
                      type: "object",
                    },
                    {
                      description: "A formula and functions cost query.",
                      properties: {
                        aggregator: {
                          description:
                            "Aggregation methods for metric queries.",
                          enum: [
                            "avg",
                            "sum",
                            "max",
                            "min",
                            "last",
                            "area",
                            "l2norm",
                            "percentile",
                            "stddev",
                          ],
                          type: "string",
                        },
                        data_source: {
                          description: "Data source for cost queries.",
                          enum: ["cloud_cost", "datadog_usage"],
                          type: "string",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query: {
                          description: "The monitor query.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "query"],
                      type: "object",
                    },
                    {
                      description:
                        "A formula and functions data quality query.",
                      properties: {
                        data_source: {
                          description: "Data source for data quality queries.",
                          enum: ["data_quality_metrics"],
                          type: "string",
                        },
                        filter: {
                          description:
                            "Filter expression used to match on data entities.",
                          type: "string",
                        },
                        group_by: {
                          description:
                            "Optional grouping fields for aggregation.",
                          items: {
                            description: "A field name to group results by.",
                            type: "string",
                          },
                          type: "array",
                        },
                        measure: {
                          description: "The data quality measure to query.",
                          type: "string",
                        },
                        monitor_options: {
                          description:
                            "Monitor configuration options for data quality queries.",
                          properties: {
                            consecutive_runs: {
                              description:
                                "Number of consecutive runs that must breach before the monitor alerts.",
                              format: "int64",
                              minimum: 1,
                              type: "integer",
                            },
                            crontab_override: {
                              description:
                                "Crontab expression to override the default schedule.",
                              type: "string",
                            },
                            custom_sql: {
                              description: "Custom SQL query for the monitor.",
                              type: "string",
                            },
                            custom_where: {
                              description: "Custom WHERE clause for the query.",
                              type: "string",
                            },
                            detection_type: {},
                            group_by_columns: {
                              description: "Columns to group results by.",
                              items: {
                                description:
                                  "A column name to group results by.",
                                type: "string",
                              },
                              type: "array",
                            },
                            model_configuration: {},
                            model_type_override: {},
                            platform_settings: {},
                            sensitivity: {
                              description:
                                "Sensitivity of the anomaly detection model, expressed as a multiplier on the width",
                              format: "double",
                              type: "number",
                            },
                            source_to_target_config: {},
                          },
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        run_filter: {
                          description:
                            "Optional filter on individual runs, using metrics filter syntax.",
                          type: "string",
                        },
                        schema_version: {
                          description:
                            "Schema version for the data quality query.",
                          type: "string",
                        },
                        scope: {
                          description:
                            "Optional scoping expression to further filter metrics.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "measure", "filter"],
                      type: "object",
                    },
                    {
                      description: "A formula and functions data jobs query.",
                      properties: {
                        job_type: {
                          description: "The type of job being monitored.",
                          type: "string",
                        },
                        jobs_query: {
                          description:
                            "Filter expression used to select the jobs to monitor.",
                          type: "string",
                        },
                        monitor_options: {
                          description:
                            "Monitor configuration options for data jobs queries.",
                          properties: {
                            alert_on_every_failure: {
                              description:
                                "Alert separately for each failed run instead of on the count of trailing failures.",
                              type: "boolean",
                            },
                          },
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query_dialect: {
                          description: "Query dialect for data jobs queries.",
                          type: "string",
                        },
                        run_filter: {
                          description:
                            "Optional filter on individual runs, using metrics filter syntax.",
                          type: "string",
                        },
                      },
                      required: [
                        "name",
                        "jobs_query",
                        "job_type",
                        "query_dialect",
                      ],
                      type: "object",
                    },
                    {
                      additionalProperties: false,
                      description:
                        "A formula and functions aggregate augmented query.",
                      properties: {
                        augment_query: {
                          description:
                            "Augment query for aggregate augmented queries.",
                          oneOf: [{}, {}],
                        },
                        base_query: {
                          description: "Base query for aggregate queries.",
                          oneOf: [{}, {}],
                        },
                        compute: {
                          description: "Compute options for the query.",
                          items: {
                            description: "Compute options.",
                            properties: {
                              aggregation: {},
                              interval: {
                                description: "A time interval in milliseconds.",
                                format: "int64",
                                type: "integer",
                              },
                              metric: {
                                description: "Measurable attribute to compute.",
                                type: "string",
                              },
                              name: {
                                description:
                                  "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                                type: "string",
                              },
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["aggregation"],
                            type: "object",
                          },
                          minItems: 1,
                          type: "array",
                        },
                        data_source: {
                          description:
                            "Data source for aggregate augmented queries.",
                          enum: ["aggregate_augmented_query"],
                          type: "string",
                        },
                        group_by: {
                          description: "Group by options for the query.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        join_condition: {
                          additionalProperties: false,
                          description:
                            "Join condition for aggregate augmented queries.",
                          properties: {
                            augment_attribute: {
                              description:
                                "Attribute from the augment query to join on.",
                              type: "string",
                            },
                            base_attribute: {
                              description:
                                "Attribute from the base query to join on.",
                              type: "string",
                            },
                            join_type: {},
                          },
                          required: [
                            "base_attribute",
                            "augment_attribute",
                            "join_type",
                          ],
                          type: "object",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                      },
                      required: [
                        "data_source",
                        "base_query",
                        "augment_query",
                        "join_condition",
                        "compute",
                        "group_by",
                      ],
                      type: "object",
                    },
                    {
                      additionalProperties: false,
                      description:
                        "A formula and functions aggregate filtered query.",
                      properties: {
                        base_query: {
                          description: "Base query for aggregate queries.",
                          oneOf: [{}, {}],
                        },
                        compute: {
                          description: "Compute options for the query.",
                          items: {
                            description: "Compute options.",
                            properties: {
                              aggregation: {},
                              interval: {
                                description: "A time interval in milliseconds.",
                                format: "int64",
                                type: "integer",
                              },
                              metric: {
                                description: "Measurable attribute to compute.",
                                type: "string",
                              },
                              name: {
                                description:
                                  "The name assigned to this aggregation, when multiple aggregations are defined for a query.",
                                type: "string",
                              },
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["aggregation"],
                            type: "object",
                          },
                          type: "array",
                        },
                        data_source: {
                          description:
                            "Data source for aggregate filtered queries.",
                          enum: ["aggregate_filtered_query"],
                          type: "string",
                        },
                        filter_query: {
                          description:
                            "Filter query for aggregate filtered queries.",
                          oneOf: [{}, {}],
                        },
                        filters: {
                          description: "Filter conditions for the query.",
                          items: {
                            additionalProperties: false,
                            description:
                              "Filter definition for aggregate filtered queries.",
                            properties: {
                              base_attribute: {
                                description:
                                  "Attribute from the base query to filter on.",
                                type: "string",
                              },
                              exclude: {
                                default: false,
                                description:
                                  "Whether to exclude matching records instead of including them.",
                                type: "boolean",
                              },
                              filter_attribute: {
                                description:
                                  "Attribute from the filter query to match against.",
                                type: "string",
                              },
                            },
                            required: ["base_attribute", "filter_attribute"],
                            type: "object",
                          },
                          type: "array",
                        },
                        group_by: {
                          description: "Group by options for the query.",
                          items: {
                            description: "List of objects used to group by.",
                            properties: {
                              facet: {
                                description: "Event facet.",
                                type: "string",
                              },
                              limit: {
                                description: "Number of groups to return.",
                                format: "int64",
                                type: "integer",
                              },
                              sort: {},
                              source: {
                                description:
                                  "Source reference for composite query payloads.",
                                type: "string",
                              },
                            },
                            required: ["facet"],
                            type: "object",
                          },
                          type: "array",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                      },
                      required: [
                        "data_source",
                        "base_query",
                        "filter_query",
                        "filters",
                      ],
                      type: "object",
                    },
                    {
                      description: "A formula and functions metrics query.",
                      properties: {
                        aggregator: {
                          description:
                            "Aggregation methods for metric queries.",
                          enum: [
                            "avg",
                            "sum",
                            "max",
                            "min",
                            "last",
                            "area",
                            "l2norm",
                            "percentile",
                            "stddev",
                          ],
                          type: "string",
                        },
                        data_source: {
                          description: "Data source for metrics queries.",
                          enum: ["metrics"],
                          type: "string",
                        },
                        name: {
                          description: "Name of the query for use in formulas.",
                          type: "string",
                        },
                        query: {
                          description: "The metrics query definition.",
                          type: "string",
                        },
                      },
                      required: ["name", "data_source", "query"],
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
            },
            type: "object",
          },
          priority: {
            description:
              "Integer from 1 (high) to 5 (low) indicating alert severity.",
            format: "int64",
            nullable: true,
            type: "integer",
          },
          query: { description: "The monitor query.", type: "string" },
          restricted_roles: {
            description:
              "A list of unique role identifiers to define which roles are allowed to edit the monitor.",
            items: { description: "A role UUID.", type: "string" },
            nullable: true,
            type: "array",
          },
          tags: {
            description: "Tags associated to your monitor.",
            items: { description: "A Datadog tag.", type: "string" },
            type: "array",
          },
          type: {
            description: "The type of the monitor.",
            enum: [
              "composite",
              "event alert",
              "log alert",
              "metric alert",
              "process alert",
              "query alert",
              "rum alert",
              "service check",
              "synthetics alert",
              "trace-analytics alert",
              "slo alert",
              "event-v2 alert",
              "audit alert",
              "ci-pipelines alert",
              "ci-tests alert",
              "error-tracking alert",
              "database-monitoring alert",
              "network-performance alert",
              "cost alert",
              "data-quality alert",
              "network-path alert",
              "data-jobs alert",
              "llm-observability alert",
            ],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "DeleteMonitor",
    method: "DELETE",
    path: "/api/v1/monitor/{monitor_id}",
    summary: "Delete a monitor",
    parameters: [
      {
        name: "monitor_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the monitor.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "force",
        in: "query",
        required: false,
        schema: {
          description:
            "Delete the monitor even if it's referenced by other resources (for example SLO, composite monitor).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "ListNotebooks",
    method: "GET",
    path: "/api/v1/notebooks",
    summary: "Get all notebooks",
    parameters: [
      {
        name: "author_handle",
        in: "query",
        required: false,
        schema: {
          description: "Return notebooks created by the given `author_handle`.",
          type: "string",
        },
      },
      {
        name: "exclude_author_handle",
        in: "query",
        required: false,
        schema: {
          description:
            "Return notebooks not created by the given `author_handle`.",
          type: "string",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          description: "The index of the first notebook you want returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "count",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The number of notebooks to be returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "sort_field",
        in: "query",
        required: false,
        schema: {
          default: "modified",
          description: "Sort by field `modified`, `name`, or `created`.",
          type: "string",
        },
      },
      {
        name: "sort_dir",
        in: "query",
        required: false,
        schema: {
          default: "desc",
          description: "Sort by direction `asc` or `desc`.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description:
            "Return only notebooks with `query` string in notebook name or author handle.",
          type: "string",
        },
      },
      {
        name: "include_cells",
        in: "query",
        required: false,
        schema: {
          default: true,
          description:
            "Value of `false` excludes the `cells` and global `time` for each notebook.",
          type: "boolean",
        },
      },
      {
        name: "is_template",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "True value returns only template notebooks.",
          type: "boolean",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description:
            "If type is provided, returns only notebooks with that metadata type.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "CreateNotebook",
    method: "POST",
    path: "/api/v1/notebooks",
    summary: "Create a notebook",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "The description of a notebook create request.",
        properties: {
          data: {
            description: "The data for a notebook create request.",
            properties: {
              attributes: {
                description: "The data attributes of a notebook.",
                properties: {
                  cells: {
                    description: "List of cells to display in the notebook.",
                    items: {
                      additionalProperties: false,
                      description:
                        "The description of a notebook cell create request.",
                      properties: {
                        attributes: {
                          description:
                            "The attributes of a notebook cell in create cell request.",
                          oneOf: [{}, {}, {}, {}, {}, {}],
                        },
                        type: {
                          default: "notebook_cells",
                          description: "Type of the Notebook Cell resource.",
                          enum: ["notebook_cells"],
                          type: "string",
                        },
                      },
                      required: ["attributes", "type"],
                      type: "object",
                    },
                    type: "array",
                  },
                  metadata: {
                    description: "Metadata associated with the notebook.",
                    properties: {
                      is_template: {
                        default: false,
                        description:
                          "Whether or not the notebook is a template.",
                        type: "boolean",
                      },
                      take_snapshots: {
                        default: false,
                        description:
                          "Whether or not the notebook takes snapshot image backups of the notebook's fixed-time graphs.",
                        type: "boolean",
                      },
                      type: {
                        description: "Metadata type of the notebook.",
                        enum: [
                          "postmortem",
                          "runbook",
                          "investigation",
                          "documentation",
                          "report",
                        ],
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  name: {
                    description: "The name of the notebook.",
                    maxLength: 80,
                    minLength: 0,
                    type: "string",
                  },
                  status: {
                    default: "published",
                    description: "Publication status of the notebook.",
                    enum: ["published"],
                    type: "string",
                  },
                  template_variables: {
                    description:
                      "List of template variables for this notebook.",
                    items: {
                      additionalProperties: false,
                      description: "Notebook template variable.",
                      properties: {
                        available_values: {
                          description:
                            "The list of values that the template variable drop-down is limited to.",
                          items: {
                            description: "Template variable value.",
                            minLength: 1,
                            type: "string",
                          },
                          nullable: true,
                          type: "array",
                          uniqueItems: true,
                        },
                        available_values_query: {
                          description:
                            "Query used to dynamically populate the list of available values for the template variable.",
                          oneOf: [{}, {}],
                        },
                        data_source_mappings: {
                          additionalProperties: {
                            description: "The value for the given data source.",
                            type: "string",
                          },
                          description:
                            "Mapping of data source names to template variable values.",
                          type: "object",
                        },
                        default: {
                          description:
                            "(deprecated) The default value for the template variable on notebook load.",
                          nullable: true,
                          type: "string",
                        },
                        defaults: {
                          description:
                            "One or many default values for the template variable.",
                          items: {
                            description:
                              "A default value for the template variable.",
                            minLength: 1,
                            type: "string",
                          },
                          type: "array",
                          uniqueItems: true,
                        },
                        name: {
                          description: "The name of the variable.",
                          type: "string",
                        },
                        placement: {
                          description:
                            "The placement of the template variable in the notebook.",
                          type: "string",
                        },
                        prefix: {
                          description:
                            "The tag prefix associated with the variable.",
                          nullable: true,
                          type: "string",
                        },
                        type: {
                          description: "The type of the template variable.",
                          type: "string",
                        },
                      },
                      required: ["name"],
                      type: "object",
                    },
                    nullable: true,
                    type: "array",
                  },
                  time: {
                    description: "Notebook global timeframe.",
                    oneOf: [
                      {
                        description: "Relative timeframe.",
                        nullable: true,
                        properties: { live_span: {} },
                        required: ["live_span"],
                        type: "object",
                      },
                      {
                        description: "Absolute timeframe.",
                        properties: {
                          end: {
                            description: "The end time.",
                            format: "date-time",
                            type: "string",
                          },
                          live: {
                            description:
                              "Indicates whether the timeframe should be shifted to end at the current time.",
                            type: "boolean",
                          },
                          start: {
                            description: "The start time.",
                            format: "date-time",
                            type: "string",
                          },
                        },
                        required: ["start", "end"],
                        type: "object",
                      },
                    ],
                  },
                },
                required: ["name", "cells", "time"],
                type: "object",
              },
              type: {
                default: "notebooks",
                description: "Type of the Notebook resource.",
                enum: ["notebooks"],
                type: "string",
              },
            },
            required: ["type", "attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "GetNotebook",
    method: "GET",
    path: "/api/v1/notebooks/{notebook_id}",
    summary: "Get a notebook",
    parameters: [
      {
        name: "notebook_id",
        in: "path",
        required: true,
        schema: {
          description: "Unique ID, assigned when you create the notebook.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "UpdateNotebook",
    method: "PUT",
    path: "/api/v1/notebooks/{notebook_id}",
    summary: "Update a notebook",
    parameters: [
      {
        name: "notebook_id",
        in: "path",
        required: true,
        schema: {
          description: "Unique ID, assigned when you create the notebook.",
          format: "int64",
          type: "integer",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "The description of a notebook update request.",
        properties: {
          data: {
            description: "The data for a notebook update request.",
            properties: {
              attributes: {
                description: "The data attributes of a notebook.",
                properties: {
                  cells: {
                    description: "List of cells to display in the notebook.",
                    items: {
                      description:
                        "Updating a notebook can either insert new cell(s) or update existing cell(s) by including the cell `id`.",
                      oneOf: [
                        {
                          additionalProperties: false,
                          description:
                            "The description of a notebook cell create request.",
                          properties: { attributes: {}, type: {} },
                          required: ["attributes", "type"],
                          type: "object",
                        },
                        {
                          description:
                            "The description of a notebook cell update request.",
                          properties: {
                            attributes: {},
                            id: {
                              description: "Notebook cell ID.",
                              type: "string",
                            },
                            type: {},
                          },
                          required: ["id", "type", "attributes"],
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  metadata: {
                    description: "Metadata associated with the notebook.",
                    properties: {
                      is_template: {
                        default: false,
                        description:
                          "Whether or not the notebook is a template.",
                        type: "boolean",
                      },
                      take_snapshots: {
                        default: false,
                        description:
                          "Whether or not the notebook takes snapshot image backups of the notebook's fixed-time graphs.",
                        type: "boolean",
                      },
                      type: {
                        description: "Metadata type of the notebook.",
                        enum: [
                          "postmortem",
                          "runbook",
                          "investigation",
                          "documentation",
                          "report",
                        ],
                        nullable: true,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  name: {
                    description: "The name of the notebook.",
                    maxLength: 80,
                    minLength: 0,
                    type: "string",
                  },
                  status: {
                    default: "published",
                    description: "Publication status of the notebook.",
                    enum: ["published"],
                    type: "string",
                  },
                  template_variables: {
                    description:
                      "List of template variables for this notebook.",
                    items: {
                      additionalProperties: false,
                      description: "Notebook template variable.",
                      properties: {
                        available_values: {
                          description:
                            "The list of values that the template variable drop-down is limited to.",
                          items: {
                            description: "Template variable value.",
                            minLength: 1,
                            type: "string",
                          },
                          nullable: true,
                          type: "array",
                          uniqueItems: true,
                        },
                        available_values_query: {
                          description:
                            "Query used to dynamically populate the list of available values for the template variable.",
                          oneOf: [{}, {}],
                        },
                        data_source_mappings: {
                          additionalProperties: {
                            description: "The value for the given data source.",
                            type: "string",
                          },
                          description:
                            "Mapping of data source names to template variable values.",
                          type: "object",
                        },
                        default: {
                          description:
                            "(deprecated) The default value for the template variable on notebook load.",
                          nullable: true,
                          type: "string",
                        },
                        defaults: {
                          description:
                            "One or many default values for the template variable.",
                          items: {
                            description:
                              "A default value for the template variable.",
                            minLength: 1,
                            type: "string",
                          },
                          type: "array",
                          uniqueItems: true,
                        },
                        name: {
                          description: "The name of the variable.",
                          type: "string",
                        },
                        placement: {
                          description:
                            "The placement of the template variable in the notebook.",
                          type: "string",
                        },
                        prefix: {
                          description:
                            "The tag prefix associated with the variable.",
                          nullable: true,
                          type: "string",
                        },
                        type: {
                          description: "The type of the template variable.",
                          type: "string",
                        },
                      },
                      required: ["name"],
                      type: "object",
                    },
                    nullable: true,
                    type: "array",
                  },
                  time: {
                    description: "Notebook global timeframe.",
                    oneOf: [
                      {
                        description: "Relative timeframe.",
                        nullable: true,
                        properties: { live_span: {} },
                        required: ["live_span"],
                        type: "object",
                      },
                      {
                        description: "Absolute timeframe.",
                        properties: {
                          end: {
                            description: "The end time.",
                            format: "date-time",
                            type: "string",
                          },
                          live: {
                            description:
                              "Indicates whether the timeframe should be shifted to end at the current time.",
                            type: "boolean",
                          },
                          start: {
                            description: "The start time.",
                            format: "date-time",
                            type: "string",
                          },
                        },
                        required: ["start", "end"],
                        type: "object",
                      },
                    ],
                  },
                },
                required: ["name", "cells", "time"],
                type: "object",
              },
              type: {
                default: "notebooks",
                description: "Type of the Notebook resource.",
                enum: ["notebooks"],
                type: "string",
              },
            },
            required: ["type", "attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "DeleteNotebook",
    method: "DELETE",
    path: "/api/v1/notebooks/{notebook_id}",
    summary: "Delete a notebook",
    parameters: [
      {
        name: "notebook_id",
        in: "path",
        required: true,
        schema: {
          description: "Unique ID, assigned when you create the notebook.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "QueryMetrics",
    method: "GET",
    path: "/api/v1/query",
    summary: "Query timeseries points",
    parameters: [
      {
        name: "from",
        in: "query",
        required: true,
        schema: {
          description:
            "Start of the queried time period, seconds since the Unix epoch.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "to",
        in: "query",
        required: true,
        schema: {
          description:
            "End of the queried time period, seconds since the Unix epoch.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "query",
        in: "query",
        required: true,
        schema: { description: "Query string.", type: "string" },
      },
    ],
  },
  {
    id: "ListMetrics",
    method: "GET",
    path: "/api/v1/search",
    summary: "Search metrics",
    parameters: [
      {
        name: "q",
        in: "query",
        required: true,
        schema: {
          description: "Query string to search metrics upon.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "ListSLOs",
    method: "GET",
    path: "/api/v1/slo",
    summary: "Get all SLOs",
    parameters: [
      {
        name: "ids",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list of the IDs of the service level objectives objects.",
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "The query string to filter results based on SLO names.",
          type: "string",
        },
      },
      {
        name: "tags_query",
        in: "query",
        required: false,
        schema: {
          description:
            "The query string to filter results based on a single SLO tag.",
          type: "string",
        },
      },
      {
        name: "metrics_query",
        in: "query",
        required: false,
        schema: {
          description:
            "The query string to filter results based on SLO numerator and denominator.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 1000,
          description: "The number of SLOs to return in the response.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "offset",
        in: "query",
        required: false,
        schema: {
          description:
            "The specific offset to use as the beginning of the returned response.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "is_deleted",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether to return only deleted service level objective objects.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "CreateSLO",
    method: "POST",
    path: "/api/v1/slo",
    summary: "Create an SLO object",
    parameters: [],
    body: {
      required: true,
      schema: {
        description:
          "A service level objective object includes a service level indicator, thresholds",
        properties: {
          description: {
            description:
              "A user-defined description of the service level objective.",
            nullable: true,
            type: "string",
          },
          groups: {
            description:
              "A list of (up to 100) monitor groups that narrow the scope of a monitor service level objective.",
            items: {
              description: "A group name, for instance `env:prod`.",
              type: "string",
            },
            type: "array",
          },
          monitor_ids: {
            description:
              "A list of monitor IDs that defines the scope of a monitor service level",
            items: {
              description: "A monitor ID.",
              format: "int64",
              type: "integer",
            },
            type: "array",
          },
          name: {
            description: "The name of the service level objective object.",
            type: "string",
          },
          query: {
            description: "A count-based (metric) SLO query.",
            properties: {
              denominator: {
                description: "A Datadog metric query for total (valid) events.",
                type: "string",
              },
              numerator: {
                description: "A Datadog metric query for good events.",
                type: "string",
              },
            },
            required: ["numerator", "denominator"],
            type: "object",
          },
          sli_specification: {
            description: "A generic SLI specification.",
            oneOf: [
              {
                additionalProperties: false,
                description: "A time-slice SLI specification.",
                properties: {
                  time_slice: {
                    description:
                      "The time-slice condition, composed of 3 parts: 1.",
                    properties: {
                      comparator: {
                        description:
                          "The comparator used to compare the SLI value to the threshold.",
                        enum: [">", ">=", "<", "<="],
                        type: "string",
                      },
                      query: {
                        description:
                          "The queries and formula used to calculate the SLI value.",
                        properties: {
                          formulas: {
                            description:
                              "A list that contains exactly one formula, as only a single formula may be used in a time-slice SLO.",
                            items: {},
                            maxItems: 1,
                            minItems: 1,
                            type: "array",
                          },
                          queries: {
                            description:
                              "A list of queries that are used to calculate the SLI value.",
                            items: {},
                            type: "array",
                          },
                        },
                        required: ["formulas", "queries"],
                        type: "object",
                      },
                      query_interval_seconds: {
                        description:
                          "The interval used when querying data, which defines the size of a time slice.",
                        enum: [60, 300],
                        format: "int32",
                        type: "integer",
                      },
                      threshold: {
                        description:
                          "The threshold value to which each SLI value will be compared.",
                        format: "double",
                        type: "number",
                      },
                    },
                    required: ["comparator", "threshold", "query"],
                    type: "object",
                  },
                },
                required: ["time_slice"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "A metric SLI specification.",
                properties: {
                  count: {
                    description:
                      "A count-based (metric) SLI specification, composed of three parts: the good events formula,",
                    oneOf: [
                      {
                        additionalProperties: false,
                        description:
                          "SLO count definition using a total events formula alongside a good events formula.",
                        properties: {
                          good_events_formula: {},
                          queries: { items: {}, minItems: 1, type: "array" },
                          total_events_formula: {},
                        },
                        required: [
                          "good_events_formula",
                          "total_events_formula",
                          "queries",
                        ],
                        type: "object",
                      },
                      {
                        additionalProperties: false,
                        description:
                          "SLO count definition using a bad events formula alongside a good events formula.",
                        properties: {
                          bad_events_formula: {},
                          good_events_formula: {},
                          queries: { items: {}, minItems: 1, type: "array" },
                        },
                        required: [
                          "good_events_formula",
                          "bad_events_formula",
                          "queries",
                        ],
                        type: "object",
                      },
                    ],
                  },
                },
                required: ["count"],
                type: "object",
              },
            ],
          },
          tags: {
            description:
              "A list of tags associated with this service level objective.",
            items: {
              description: "A tag to apply to your SLO.",
              type: "string",
            },
            type: "array",
          },
          target_threshold: {
            description:
              "The target threshold such that when the service level indicator is above this",
            format: "double",
            type: "number",
          },
          thresholds: {
            description:
              "The thresholds (timeframes and associated targets) for this service level",
            items: {
              description:
                "SLO thresholds (target and optionally warning) for a single time window.",
              properties: {
                target: {
                  description:
                    "The target value for the service level indicator within the corresponding",
                  format: "double",
                  type: "number",
                },
                target_display: {
                  description:
                    "A string representation of the target that indicates its precision.",
                  type: "string",
                },
                timeframe: {
                  description: "The SLO time window options.",
                  enum: ["7d", "30d", "90d", "custom"],
                  type: "string",
                },
                warning: {
                  description:
                    "The warning value for the service level objective.",
                  format: "double",
                  type: "number",
                },
                warning_display: {
                  description:
                    "A string representation of the warning target (see the description of",
                  type: "string",
                },
              },
              required: ["timeframe", "target"],
              type: "object",
            },
            type: "array",
          },
          timeframe: {
            description: "The SLO time window options.",
            enum: ["7d", "30d", "90d", "custom"],
            type: "string",
          },
          type: {
            description: "The type of the service level objective.",
            enum: ["metric", "monitor", "time_slice"],
            type: "string",
          },
          warning_threshold: {
            description:
              "The optional warning threshold such that when the service level indicator is",
            format: "double",
            type: "number",
          },
        },
        required: ["name", "thresholds", "type"],
        type: "object",
      },
    },
  },
  {
    id: "CheckCanDeleteSLO",
    method: "GET",
    path: "/api/v1/slo/can_delete",
    summary: "Check if SLOs can be safely deleted",
    parameters: [
      {
        name: "ids",
        in: "query",
        required: true,
        schema: {
          description:
            "A comma separated list of the IDs of the service level objectives objects.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "SearchSLO",
    method: "GET",
    path: "/api/v1/slo/search",
    summary: "Search for SLOs",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: {
          description: "The query string to filter results based on SLO names.",
          type: "string",
        },
      },
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          description:
            "The number of files to return in the response `[default=10]`.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[number]",
        in: "query",
        required: false,
        schema: {
          description: "The identifier of the first page to return.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "include_facets",
        in: "query",
        required: false,
        schema: {
          description:
            "Whether or not to return facet information in the response `[default=false]`.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "GetSLO",
    method: "GET",
    path: "/api/v1/slo/{slo_id}",
    summary: "Get an SLO's details",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the service level objective object.",
          type: "string",
        },
      },
      {
        name: "with_configured_alert_ids",
        in: "query",
        required: false,
        schema: {
          description: "Get the IDs of SLO monitors that reference this SLO.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "UpdateSLO",
    method: "PUT",
    path: "/api/v1/slo/{slo_id}",
    summary: "Update an SLO",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the service level objective object.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "A service level objective object includes a service level indicator, thresholds",
        properties: {
          description: {
            description:
              "A user-defined description of the service level objective.",
            nullable: true,
            type: "string",
          },
          groups: {
            description:
              "A list of (up to 100) monitor groups that narrow the scope of a monitor service level objective.",
            items: {
              description: "A group name, for instance `env:prod`.",
              type: "string",
            },
            type: "array",
          },
          monitor_ids: {
            description:
              "A list of monitor ids that defines the scope of a monitor service level",
            items: {
              description: "A monitor ID.",
              format: "int64",
              type: "integer",
            },
            type: "array",
          },
          monitor_tags: {
            description:
              "The union of monitor tags for all monitors referenced by the `monitor_ids`",
            items: { description: "A monitor tag.", type: "string" },
            type: "array",
          },
          name: {
            description: "The name of the service level objective object.",
            type: "string",
          },
          query: {
            description: "A count-based (metric) SLO query.",
            properties: {
              denominator: {
                description: "A Datadog metric query for total (valid) events.",
                type: "string",
              },
              numerator: {
                description: "A Datadog metric query for good events.",
                type: "string",
              },
            },
            required: ["numerator", "denominator"],
            type: "object",
          },
          sli_specification: {
            description: "A generic SLI specification.",
            oneOf: [
              {
                additionalProperties: false,
                description: "A time-slice SLI specification.",
                properties: {
                  time_slice: {
                    description:
                      "The time-slice condition, composed of 3 parts: 1.",
                    properties: {
                      comparator: {
                        description:
                          "The comparator used to compare the SLI value to the threshold.",
                        enum: [">", ">=", "<", "<="],
                        type: "string",
                      },
                      query: {
                        description:
                          "The queries and formula used to calculate the SLI value.",
                        properties: {
                          formulas: {
                            description:
                              "A list that contains exactly one formula, as only a single formula may be used in a time-slice SLO.",
                            items: {},
                            maxItems: 1,
                            minItems: 1,
                            type: "array",
                          },
                          queries: {
                            description:
                              "A list of queries that are used to calculate the SLI value.",
                            items: {},
                            type: "array",
                          },
                        },
                        required: ["formulas", "queries"],
                        type: "object",
                      },
                      query_interval_seconds: {
                        description:
                          "The interval used when querying data, which defines the size of a time slice.",
                        enum: [60, 300],
                        format: "int32",
                        type: "integer",
                      },
                      threshold: {
                        description:
                          "The threshold value to which each SLI value will be compared.",
                        format: "double",
                        type: "number",
                      },
                    },
                    required: ["comparator", "threshold", "query"],
                    type: "object",
                  },
                },
                required: ["time_slice"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "A metric SLI specification.",
                properties: {
                  count: {
                    description:
                      "A count-based (metric) SLI specification, composed of three parts: the good events formula,",
                    oneOf: [
                      {
                        additionalProperties: false,
                        description:
                          "SLO count definition using a total events formula alongside a good events formula.",
                        properties: {
                          good_events_formula: {},
                          queries: { items: {}, minItems: 1, type: "array" },
                          total_events_formula: {},
                        },
                        required: [
                          "good_events_formula",
                          "total_events_formula",
                          "queries",
                        ],
                        type: "object",
                      },
                      {
                        additionalProperties: false,
                        description:
                          "SLO count definition using a bad events formula alongside a good events formula.",
                        properties: {
                          bad_events_formula: {},
                          good_events_formula: {},
                          queries: { items: {}, minItems: 1, type: "array" },
                        },
                        required: [
                          "good_events_formula",
                          "bad_events_formula",
                          "queries",
                        ],
                        type: "object",
                      },
                    ],
                  },
                },
                required: ["count"],
                type: "object",
              },
            ],
          },
          tags: {
            description:
              "A list of tags associated with this service level objective.",
            items: {
              description: "A tag to apply to your SLO.",
              type: "string",
            },
            type: "array",
          },
          target_threshold: {
            description:
              "The target threshold such that when the service level indicator is above this",
            format: "double",
            type: "number",
          },
          thresholds: {
            description:
              "The thresholds (timeframes and associated targets) for this service level",
            items: {
              description:
                "SLO thresholds (target and optionally warning) for a single time window.",
              properties: {
                target: {
                  description:
                    "The target value for the service level indicator within the corresponding",
                  format: "double",
                  type: "number",
                },
                target_display: {
                  description:
                    "A string representation of the target that indicates its precision.",
                  type: "string",
                },
                timeframe: {
                  description: "The SLO time window options.",
                  enum: ["7d", "30d", "90d", "custom"],
                  type: "string",
                },
                warning: {
                  description:
                    "The warning value for the service level objective.",
                  format: "double",
                  type: "number",
                },
                warning_display: {
                  description:
                    "A string representation of the warning target (see the description of",
                  type: "string",
                },
              },
              required: ["timeframe", "target"],
              type: "object",
            },
            type: "array",
          },
          timeframe: {
            description: "The SLO time window options.",
            enum: ["7d", "30d", "90d", "custom"],
            type: "string",
          },
          type: {
            description: "The type of the service level objective.",
            enum: ["metric", "monitor", "time_slice"],
            type: "string",
          },
          warning_threshold: {
            description:
              "The optional warning threshold such that when the service level indicator is",
            format: "double",
            type: "number",
          },
        },
        required: ["name", "thresholds", "type"],
        type: "object",
      },
    },
  },
  {
    id: "DeleteSLO",
    method: "DELETE",
    path: "/api/v1/slo/{slo_id}",
    summary: "Delete an SLO",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the service level objective.",
          type: "string",
        },
      },
      {
        name: "force",
        in: "query",
        required: false,
        schema: {
          description:
            "Delete the monitor even if it's referenced by other resources (for example SLO, composite monitor).",
          type: "string",
        },
      },
    ],
  },
  {
    id: "GetSLOCorrections",
    method: "GET",
    path: "/api/v1/slo/{slo_id}/corrections",
    summary: "Get Corrections For an SLO",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the service level objective object.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "GetSLOHistory",
    method: "GET",
    path: "/api/v1/slo/{slo_id}/history",
    summary: "Get an SLO's history",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: {
          description: "The ID of the service level objective object.",
          type: "string",
        },
      },
      {
        name: "from_ts",
        in: "query",
        required: true,
        schema: {
          description:
            "The `from` timestamp for the query window in epoch seconds.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "to_ts",
        in: "query",
        required: true,
        schema: {
          description:
            "The `to` timestamp for the query window in epoch seconds.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "target",
        in: "query",
        required: false,
        schema: {
          description: "The SLO target.",
          exclusiveMaximum: true,
          exclusiveMinimum: true,
          format: "double",
          maximum: 100,
          minimum: 0,
          type: "number",
        },
      },
      {
        name: "apply_correction",
        in: "query",
        required: false,
        schema: { description: "Defaults to `true`.", type: "boolean" },
      },
    ],
  },
  {
    id: "ListHostTags",
    method: "GET",
    path: "/api/v1/tags/hosts",
    summary: "Get All Host Tags",
    parameters: [
      {
        name: "source",
        in: "query",
        required: false,
        schema: { description: "Source to filter.", type: "string" },
      },
    ],
  },
  {
    id: "GetHostTags",
    method: "GET",
    path: "/api/v1/tags/hosts/{host_name}",
    summary: "Get Host Tags",
    parameters: [
      {
        name: "host_name",
        in: "path",
        required: true,
        schema: {
          description: "Name of the host to retrieve tags for",
          type: "string",
        },
      },
      {
        name: "source",
        in: "query",
        required: false,
        schema: { description: "Source to filter.", type: "string" },
      },
    ],
  },
];
