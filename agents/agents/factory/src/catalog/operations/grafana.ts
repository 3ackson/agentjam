import type { ApiOperation } from "@agentjam/lib-harness";

export const GRAFANA_OPERATIONS: ApiOperation[] = [
  {
    id: "getAnnotations",
    method: "GET",
    path: "/annotations",
    summary: "Find Annotations.",
    parameters: [
      {
        name: "from",
        in: "query",
        required: false,
        schema: {
          description:
            "Find annotations created after specific epoch datetime in milliseconds.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "to",
        in: "query",
        required: false,
        schema: {
          description:
            "Find annotations created before specific epoch datetime in milliseconds.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "userId",
        in: "query",
        required: false,
        schema: {
          description:
            "Limit response to annotations created by specific user.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "userUID",
        in: "query",
        required: false,
        schema: {
          description:
            "Limit response to annotations created by a specific user, identified by UID.",
          type: "string",
        },
      },
      {
        name: "alertUID",
        in: "query",
        required: false,
        schema: {
          description:
            "Find annotations for a specified alert rule by its UID.",
          type: "string",
        },
      },
      {
        name: "dashboardId",
        in: "query",
        required: false,
        schema: {
          description:
            "Find annotations that are scoped to a specific dashboard",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "dashboardUID",
        in: "query",
        required: false,
        schema: {
          description:
            "Find annotations that are scoped to a specific dashboard",
          type: "string",
        },
      },
      {
        name: "panelId",
        in: "query",
        required: false,
        schema: {
          description: "Find annotations that are scoped to a specific panel",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Max limit for results returned.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "tags",
        in: "query",
        required: false,
        schema: {
          description: "Use this to filter organization annotations.",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "Return alerts or user created annotations",
          enum: ["alert", "annotation"],
          type: "string",
        },
      },
      {
        name: "matchAny",
        in: "query",
        required: false,
        schema: { description: "Match any or all tags", type: "boolean" },
      },
    ],
  },
  {
    id: "postAnnotation",
    method: "POST",
    path: "/annotations",
    summary: "Create Annotation.",
    parameters: [],
    body: {
      required: true,
      schema: {
        properties: {
          dashboardId: { format: "int64", type: "integer" },
          dashboardUID: { type: "string" },
          data: { type: "object" },
          panelId: { format: "int64", type: "integer" },
          tags: { items: { type: "string" }, type: "array" },
          text: { type: "string" },
          time: { format: "int64", type: "integer" },
          timeEnd: { format: "int64", type: "integer" },
        },
        required: ["text"],
        type: "object",
      },
    },
  },
  {
    id: "getAnnotationTags",
    method: "GET",
    path: "/annotations/tags",
    summary: "Find Annotations Tags.",
    parameters: [
      {
        name: "tag",
        in: "query",
        required: false,
        schema: {
          description: "Tag is a string that you can use to filter tags.",
          type: "string",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: "100",
          description: "Max limit for results returned.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "getAnnotationByID",
    method: "GET",
    path: "/annotations/{annotation_id}",
    summary: "Get Annotation by ID.",
    parameters: [
      {
        name: "annotation_id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "updateAnnotation",
    method: "PUT",
    path: "/annotations/{annotation_id}",
    summary: "Update Annotation.",
    parameters: [
      {
        name: "annotation_id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          data: { type: "object" },
          id: { format: "int64", type: "integer" },
          tags: { items: { type: "string" }, type: "array" },
          text: { type: "string" },
          time: { format: "int64", type: "integer" },
          timeEnd: { format: "int64", type: "integer" },
        },
        type: "object",
      },
    },
  },
  {
    id: "patchAnnotation",
    method: "PATCH",
    path: "/annotations/{annotation_id}",
    summary: "Patch Annotation.",
    parameters: [
      {
        name: "annotation_id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        properties: {
          data: { type: "object" },
          id: { format: "int64", type: "integer" },
          tags: { items: { type: "string" }, type: "array" },
          text: { type: "string" },
          time: { format: "int64", type: "integer" },
          timeEnd: { format: "int64", type: "integer" },
        },
        type: "object",
      },
    },
  },
  {
    id: "deleteAnnotationByID",
    method: "DELETE",
    path: "/annotations/{annotation_id}",
    summary: "Delete Annotation By ID.",
    parameters: [
      {
        name: "annotation_id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "searchDashboardSnapshots",
    method: "GET",
    path: "/dashboard/snapshots",
    summary: "List snapshots.",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: { description: "Search Query", type: "string" },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 1000,
          description: "Limit the number of returned results",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "postDashboard",
    method: "POST",
    path: "/dashboards/db",
    summary: "Create / Update dashboard",
    parameters: [],
    body: {
      required: true,
      schema: {
        properties: {
          UpdatedAt: { format: "date-time", type: "string" },
          dashboard: { type: "object" },
          folderId: {
            description: "Deprecated: use FolderUID instead",
            format: "int64",
            type: "integer",
          },
          folderUid: { type: "string" },
          isFolder: { type: "boolean" },
          message: { type: "string" },
          overwrite: { type: "boolean" },
          userId: { format: "int64", type: "integer" },
        },
        type: "object",
      },
    },
  },
  {
    id: "getHomeDashboard",
    method: "GET",
    path: "/dashboards/home",
    summary: "NOTE: the home dashboard is configured in preferences.",
    parameters: [],
  },
  {
    id: "getDashboardTags",
    method: "GET",
    path: "/dashboards/tags",
    summary: "Get all dashboards tags of an organization.",
    parameters: [],
  },
  {
    id: "getDashboardByUID",
    method: "GET",
    path: "/dashboards/uid/{uid}",
    summary: "Get dashboard by uid.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "deleteDashboardByUID",
    method: "DELETE",
    path: "/dashboards/uid/{uid}",
    summary: "Delete dashboard by uid.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "restoreDashboardVersionByUID",
    method: "POST",
    path: "/dashboards/uid/{uid}/restore",
    summary: "Restore a dashboard to a given dashboard version using UID.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
    body: {
      required: true,
      schema: {
        properties: { version: { format: "int64", type: "integer" } },
        type: "object",
      },
    },
  },
  {
    id: "getDashboardVersionsByUID",
    method: "GET",
    path: "/dashboards/uid/{uid}/versions",
    summary: "Gets all existing versions for the dashboard using UID.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Maximum number of results to return",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "start",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Version to start from when returning queries",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getDashboardVersionByUID",
    method: "GET",
    path: "/dashboards/uid/{uid}/versions/{DashboardVersionID}",
    summary: "Get a specific dashboard version using UID.",
    parameters: [
      {
        name: "DashboardVersionID",
        in: "path",
        required: true,
        schema: { format: "int64", type: "integer" },
      },
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "getDataSources",
    method: "GET",
    path: "/datasources",
    summary: "Get all data sources.",
    parameters: [],
  },
  {
    id: "getCorrelations",
    method: "GET",
    path: "/datasources/correlations",
    summary: "Gets all correlations.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description:
            "Limit the maximum number of correlations to return per page",
          format: "int64",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 1,
          description: "Page index for starting fetching correlations",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "sourceUID",
        in: "query",
        required: false,
        schema: {
          description:
            "Source datasource UID filter to be applied to correlations",
          items: { type: "string" },
          type: "array",
        },
      },
    ],
  },
  {
    id: "getDataSourceIdByName",
    method: "GET",
    path: "/datasources/id/{name}",
    summary: "Get data source Id by Name.",
    parameters: [
      { name: "name", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "getDataSourceByName",
    method: "GET",
    path: "/datasources/name/{name}",
    summary: "Get a single data source by Name.",
    parameters: [
      { name: "name", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "getCorrelationsBySourceUID",
    method: "GET",
    path: "/datasources/uid/{sourceUID}/correlations",
    summary: "Gets all correlations originating from the given data source.",
    parameters: [
      {
        name: "sourceUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getCorrelation",
    method: "GET",
    path: "/datasources/uid/{sourceUID}/correlations/{correlationUID}",
    summary: "Gets a correlation.",
    parameters: [
      {
        name: "sourceUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      {
        name: "correlationUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getDataSourceByUID",
    method: "GET",
    path: "/datasources/uid/{uid}",
    summary: "Get a single data source by UID.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "checkDatasourceHealthWithUID",
    method: "GET",
    path: "/datasources/uid/{uid}/health",
    summary:
      "Sends a health check request to the plugin datasource identified by the UID.",
    parameters: [
      { name: "uid", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "queryMetricsWithExpressions",
    method: "POST",
    path: "/ds/query",
    summary: "DataSource query metrics with expressions.",
    parameters: [],
    body: {
      required: true,
      schema: {
        properties: {
          debug: { type: "boolean" },
          from: {
            description:
              "From Start time in epoch timestamps in milliseconds or relative using Grafana time units.",
            type: "string",
          },
          queries: {
            description:
              "queries.refId – Specifies an identifier of the query.",
            items: { type: "object" },
            type: "array",
          },
          to: {
            description:
              "To End time in epoch timestamps in milliseconds or relative using Grafana time units.",
            type: "string",
          },
        },
        required: ["from", "to", "queries"],
        type: "object",
      },
    },
  },
  {
    id: "getFolders",
    method: "GET",
    path: "/folders",
    summary: "Get all folders.",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          default: 1000,
          description: "Limit the maximum number of folders to return",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 1,
          description: "Page index for starting fetching folders",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "parentUid",
        in: "query",
        required: false,
        schema: { description: "The parent folder UID", type: "string" },
      },
      {
        name: "permission",
        in: "query",
        required: false,
        schema: {
          default: "View",
          description: "Set to `Edit` to return folders that the user can edit",
          enum: ["Edit", "View"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "getFolderByUID",
    method: "GET",
    path: "/folders/{folder_uid}",
    summary: "Get folder by uid.",
    parameters: [
      {
        name: "folder_uid",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getFolderDescendantCounts",
    method: "GET",
    path: "/folders/{folder_uid}/counts",
    summary: "Gets the count of each descendant of a folder by kind.",
    parameters: [
      {
        name: "folder_uid",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getHealth",
    method: "GET",
    path: "/health",
    summary:
      "apiHealthHandler will return ok if Grafana's web server is running and it",
    parameters: [],
  },
  {
    id: "getLibraryElements",
    method: "GET",
    path: "/library-elements",
    summary: "Get all library elements.",
    parameters: [
      {
        name: "searchString",
        in: "query",
        required: false,
        schema: {
          description: "Part of the name or description searched for.",
          type: "string",
        },
      },
      {
        name: "kind",
        in: "query",
        required: false,
        schema: {
          description: "Kind of element to search for.",
          enum: [1],
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "sortDirection",
        in: "query",
        required: false,
        schema: {
          description: "Sort order of elements.",
          enum: ["alpha-asc", "alpha-desc"],
          type: "string",
        },
      },
      {
        name: "typeFilter",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list of types to filter the elements by",
          type: "string",
        },
      },
      {
        name: "excludeUid",
        in: "query",
        required: false,
        schema: {
          description: "Element UID to exclude from search results.",
          type: "string",
        },
      },
      {
        name: "folderFilter",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list of folder ID(s) to filter the elements by.",
          type: "string",
        },
      },
      {
        name: "folderFilterUIDs",
        in: "query",
        required: false,
        schema: {
          description:
            "A comma separated list of folder UID(s) to filter the elements by.",
          type: "string",
        },
      },
      {
        name: "perPage",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "The number of results per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          default: 1,
          description:
            "The page for a set of records, given that only perPage records are returned at a time.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "getLibraryElementByName",
    method: "GET",
    path: "/library-elements/name/{library_element_name}",
    summary: "Get library element by name.",
    parameters: [
      {
        name: "library_element_name",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getLibraryElementByUID",
    method: "GET",
    path: "/library-elements/{library_element_uid}",
    summary: "Get library element by UID.",
    parameters: [
      {
        name: "library_element_uid",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "getLibraryElementConnections",
    method: "GET",
    path: "/library-elements/{library_element_uid}/connections/",
    summary: "Get library element connections.",
    parameters: [
      {
        name: "library_element_uid",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
  {
    id: "search",
    method: "GET",
    path: "/search",
    summary: "search",
    parameters: [
      {
        name: "query",
        in: "query",
        required: false,
        schema: { description: "Search Query", type: "string" },
      },
      {
        name: "tag",
        in: "query",
        required: false,
        schema: {
          description: "List of tags to search for",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "type",
        in: "query",
        required: false,
        schema: {
          description: "Type to search for, dash-folder or dash-db",
          enum: ["dash-folder", "dash-db"],
          type: "string",
        },
      },
      {
        name: "dashboardIds",
        in: "query",
        required: false,
        schema: {
          description: "List of dashboard id’s to search for",
          items: { format: "int64", type: "integer" },
          type: "array",
        },
      },
      {
        name: "dashboardUIDs",
        in: "query",
        required: false,
        schema: {
          description: "List of dashboard uid’s to search for",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "folderIds",
        in: "query",
        required: false,
        schema: {
          description: "List of folder id’s to search in for dashboards",
          items: { format: "int64", type: "integer" },
          type: "array",
        },
      },
      {
        name: "folderUIDs",
        in: "query",
        required: false,
        schema: {
          description: "List of folder UID’s to search in for dashboards",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "starred",
        in: "query",
        required: false,
        schema: {
          description:
            "Flag indicating if only starred Dashboards should be returned",
          type: "boolean",
        },
      },
      {
        name: "limit",
        in: "query",
        required: false,
        schema: {
          description: "Limit the number of returned results (max 5000)",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page",
        in: "query",
        required: false,
        schema: {
          description: "Use this parameter to access hits beyond limit.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "permission",
        in: "query",
        required: false,
        schema: {
          default: "View",
          description:
            "Set to `Edit` to return dashboards/folders that the user can edit",
          enum: ["Edit", "View"],
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "alpha-asc",
          description:
            "Sort method; for listing all the possible sort methods use the search sorting endpoint.",
          enum: ["alpha-asc", "alpha-desc"],
          type: "string",
        },
      },
      {
        name: "deleted",
        in: "query",
        required: false,
        schema: {
          description:
            "Flag indicating if only soft deleted Dashboards should be returned",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "listSortOptions",
    method: "GET",
    path: "/search/sorting",
    summary: "List search sorting options.",
    parameters: [],
  },
  {
    id: "createDashboardSnapshot",
    method: "POST",
    path: "/snapshots",
    summary:
      "When creating a snapshot using the API, you have to provide the full dashboard payload including the snapshot data.",
    parameters: [],
    body: {
      required: true,
      schema: {
        properties: {
          apiVersion: {
            description:
              "APIVersion defines the versioned schema of this representation of an object.",
            type: "string",
          },
          dashboard: {
            description:
              "Unstructured allows objects that do not have Golang structs registered to be manipulated",
            properties: {
              Object: {
                additionalProperties: {},
                description:
                  "Object is a JSON compatible map with string, float, int, bool, []any,",
                type: "object",
              },
            },
            type: "object",
          },
          deleteKey: {
            description: "Unique key used to delete the snapshot.",
            type: "string",
          },
          expires: {
            default: 0,
            description:
              "When the snapshot should expire in seconds in seconds.",
            format: "int64",
            type: "integer",
          },
          external: {
            default: false,
            description:
              "these are passed when storing an external snapshot ref",
            type: "boolean",
          },
          key: { description: "Define the unique key.", type: "string" },
          kind: {
            description:
              "Kind is a string value representing the REST resource this object represents.",
            type: "string",
          },
          name: { description: "Snapshot name", type: "string" },
        },
        required: ["dashboard"],
        type: "object",
      },
    },
  },
  {
    id: "getDashboardSnapshot",
    method: "GET",
    path: "/snapshots/{key}",
    summary: "Get Snapshot by Key.",
    parameters: [
      { name: "key", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "deleteDashboardSnapshot",
    method: "DELETE",
    path: "/snapshots/{key}",
    summary: "Delete Snapshot by Key.",
    parameters: [
      { name: "key", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "RouteGetAlertRules",
    method: "GET",
    path: "/v1/provisioning/alert-rules",
    summary: "Get all the alert rules.",
    parameters: [],
  },
  {
    id: "RoutePostAlertRule",
    method: "POST",
    path: "/v1/provisioning/alert-rules",
    summary: "Create a new alert rule.",
    parameters: [],
    body: {
      required: false,
      schema: {
        properties: {
          annotations: {
            additionalProperties: { type: "string" },
            type: "object",
          },
          condition: { type: "string" },
          data: {
            items: {
              properties: {
                datasourceUid: {
                  description:
                    "Grafana data source unique identifier; it should be '__expr__' for a Server Side Expression operation.",
                  type: "string",
                },
                model: {
                  description:
                    "JSON is the raw JSON query and includes the above properties as well as custom properties.",
                  type: "object",
                },
                queryType: {
                  description:
                    "QueryType is an optional identifier for the type of query.",
                  type: "string",
                },
                refId: {
                  description:
                    "RefID is the unique identifier of the query, set by the frontend call.",
                  type: "string",
                },
                relativeTimeRange: {
                  description:
                    "RelativeTimeRange is the per query start and end time",
                  properties: {
                    from: {
                      description:
                        "A Duration represents the elapsed time between two instants",
                      format: "int64",
                      type: "integer",
                    },
                    to: {
                      description:
                        "A Duration represents the elapsed time between two instants",
                      format: "int64",
                      type: "integer",
                    },
                  },
                  type: "object",
                },
              },
              type: "object",
            },
            type: "array",
          },
          execErrState: { enum: ["OK", "Alerting", "Error"], type: "string" },
          folderUID: { type: "string" },
          for: { format: "duration", type: "string" },
          id: { format: "int64", type: "integer" },
          isPaused: { type: "boolean" },
          keep_firing_for: { format: "duration", type: "string" },
          labels: { additionalProperties: { type: "string" }, type: "object" },
          missingSeriesEvalsToResolve: { format: "int64", type: "integer" },
          noDataState: { enum: ["Alerting", "NoData", "OK"], type: "string" },
          notification_settings: {
            properties: {
              active_time_intervals: {
                description:
                  "Override the times when notifications should not be muted.",
                items: { type: "string" },
                type: "array",
              },
              group_by: {
                default: ["alertname", "grafana_folder"],
                description:
                  "Override the labels by which incoming alerts are grouped together.",
                items: { type: "string" },
                type: "array",
              },
              group_interval: {
                description:
                  "Override how long to wait before sending a notification about new alerts that are added to a group of alerts for",
                type: "string",
              },
              group_wait: {
                description:
                  "Override how long to initially wait to send a notification for a group of alerts.",
                type: "string",
              },
              mute_time_intervals: {
                description:
                  "Override the times when notifications should be muted.",
                items: { type: "string" },
                type: "array",
              },
              policy: {
                description:
                  "Name of the notification policy to route alerts through.",
                type: "string",
              },
              receiver: {
                description: "Name of the receiver to send notifications to.",
                type: "string",
              },
              repeat_interval: {
                description:
                  "Override how long to wait before sending a notification again if it has already been sent successfully for an",
                type: "string",
              },
            },
            required: ["receiver"],
            type: "object",
          },
          orgID: { format: "int64", type: "integer" },
          provenance: { type: "string" },
          record: {
            properties: {
              from: {
                description:
                  "Which expression node should be used as the input for the recorded metric.",
                type: "string",
              },
              metric: {
                description: "Name of the recorded metric.",
                type: "string",
              },
              target_datasource_uid: {
                description:
                  "Which data source should be used to write the output of the recording rule, specified by UID.",
                type: "string",
              },
            },
            required: ["metric", "from"],
            type: "object",
          },
          ruleGroup: { maxLength: 190, minLength: 1, type: "string" },
          title: { maxLength: 190, minLength: 1, type: "string" },
          uid: {
            maxLength: 40,
            minLength: 1,
            pattern: "^[a-zA-Z0-9-_]+$",
            type: "string",
          },
        },
        required: [
          "orgID",
          "folderUID",
          "ruleGroup",
          "title",
          "condition",
          "data",
          "noDataState",
          "execErrState",
          "for",
        ],
        type: "object",
      },
    },
  },
  {
    id: "RouteGetAlertRulesExport",
    method: "GET",
    path: "/v1/provisioning/alert-rules/export",
    summary: "Export all alert rules in provisioning file format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
      {
        name: "folderUid",
        in: "query",
        required: false,
        schema: {
          description: "UIDs of folders from which to export rules",
          items: { type: "string" },
          type: "array",
        },
      },
      {
        name: "group",
        in: "query",
        required: false,
        schema: {
          description: "Name of group of rules to export.",
          type: "string",
        },
      },
      {
        name: "ruleUid",
        in: "query",
        required: false,
        schema: { description: "UID of alert rule to export.", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetAlertRule",
    method: "GET",
    path: "/v1/provisioning/alert-rules/{UID}",
    summary: "Get a specific alert rule by UID.",
    parameters: [
      {
        name: "UID",
        in: "path",
        required: true,
        schema: { description: "Alert rule UID", type: "string" },
      },
    ],
  },
  {
    id: "RoutePutAlertRule",
    method: "PUT",
    path: "/v1/provisioning/alert-rules/{UID}",
    summary: "Update an existing alert rule.",
    parameters: [
      {
        name: "UID",
        in: "path",
        required: true,
        schema: { description: "Alert rule UID", type: "string" },
      },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          annotations: {
            additionalProperties: { type: "string" },
            type: "object",
          },
          condition: { type: "string" },
          data: {
            items: {
              properties: {
                datasourceUid: {
                  description:
                    "Grafana data source unique identifier; it should be '__expr__' for a Server Side Expression operation.",
                  type: "string",
                },
                model: {
                  description:
                    "JSON is the raw JSON query and includes the above properties as well as custom properties.",
                  type: "object",
                },
                queryType: {
                  description:
                    "QueryType is an optional identifier for the type of query.",
                  type: "string",
                },
                refId: {
                  description:
                    "RefID is the unique identifier of the query, set by the frontend call.",
                  type: "string",
                },
                relativeTimeRange: {
                  description:
                    "RelativeTimeRange is the per query start and end time",
                  properties: {
                    from: {
                      description:
                        "A Duration represents the elapsed time between two instants",
                      format: "int64",
                      type: "integer",
                    },
                    to: {
                      description:
                        "A Duration represents the elapsed time between two instants",
                      format: "int64",
                      type: "integer",
                    },
                  },
                  type: "object",
                },
              },
              type: "object",
            },
            type: "array",
          },
          execErrState: { enum: ["OK", "Alerting", "Error"], type: "string" },
          folderUID: { type: "string" },
          for: { format: "duration", type: "string" },
          id: { format: "int64", type: "integer" },
          isPaused: { type: "boolean" },
          keep_firing_for: { format: "duration", type: "string" },
          labels: { additionalProperties: { type: "string" }, type: "object" },
          missingSeriesEvalsToResolve: { format: "int64", type: "integer" },
          noDataState: { enum: ["Alerting", "NoData", "OK"], type: "string" },
          notification_settings: {
            properties: {
              active_time_intervals: {
                description:
                  "Override the times when notifications should not be muted.",
                items: { type: "string" },
                type: "array",
              },
              group_by: {
                default: ["alertname", "grafana_folder"],
                description:
                  "Override the labels by which incoming alerts are grouped together.",
                items: { type: "string" },
                type: "array",
              },
              group_interval: {
                description:
                  "Override how long to wait before sending a notification about new alerts that are added to a group of alerts for",
                type: "string",
              },
              group_wait: {
                description:
                  "Override how long to initially wait to send a notification for a group of alerts.",
                type: "string",
              },
              mute_time_intervals: {
                description:
                  "Override the times when notifications should be muted.",
                items: { type: "string" },
                type: "array",
              },
              policy: {
                description:
                  "Name of the notification policy to route alerts through.",
                type: "string",
              },
              receiver: {
                description: "Name of the receiver to send notifications to.",
                type: "string",
              },
              repeat_interval: {
                description:
                  "Override how long to wait before sending a notification again if it has already been sent successfully for an",
                type: "string",
              },
            },
            required: ["receiver"],
            type: "object",
          },
          orgID: { format: "int64", type: "integer" },
          provenance: { type: "string" },
          record: {
            properties: {
              from: {
                description:
                  "Which expression node should be used as the input for the recorded metric.",
                type: "string",
              },
              metric: {
                description: "Name of the recorded metric.",
                type: "string",
              },
              target_datasource_uid: {
                description:
                  "Which data source should be used to write the output of the recording rule, specified by UID.",
                type: "string",
              },
            },
            required: ["metric", "from"],
            type: "object",
          },
          ruleGroup: { maxLength: 190, minLength: 1, type: "string" },
          title: { maxLength: 190, minLength: 1, type: "string" },
          uid: {
            maxLength: 40,
            minLength: 1,
            pattern: "^[a-zA-Z0-9-_]+$",
            type: "string",
          },
        },
        required: [
          "orgID",
          "folderUID",
          "ruleGroup",
          "title",
          "condition",
          "data",
          "noDataState",
          "execErrState",
          "for",
        ],
        type: "object",
      },
    },
  },
  {
    id: "RouteDeleteAlertRule",
    method: "DELETE",
    path: "/v1/provisioning/alert-rules/{UID}",
    summary: "Delete a specific alert rule by UID.",
    parameters: [
      {
        name: "UID",
        in: "path",
        required: true,
        schema: { description: "Alert rule UID", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetAlertRuleExport",
    method: "GET",
    path: "/v1/provisioning/alert-rules/{UID}/export",
    summary: "Export an alert rule in provisioning file format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
      {
        name: "UID",
        in: "path",
        required: true,
        schema: { description: "Alert rule UID", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetContactpoints",
    method: "GET",
    path: "/v1/provisioning/contact-points",
    summary: "Get all the contact points.",
    parameters: [
      {
        name: "name",
        in: "query",
        required: false,
        schema: { description: "Filter by name", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetContactpointsExport",
    method: "GET",
    path: "/v1/provisioning/contact-points/export",
    summary: "Export all contact points in provisioning file format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
      {
        name: "decrypt",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether any contained secure settings should be decrypted or left redacted.",
          type: "boolean",
        },
      },
      {
        name: "name",
        in: "query",
        required: false,
        schema: { description: "Filter by name", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetAlertRuleGroup",
    method: "GET",
    path: "/v1/provisioning/folder/{FolderUID}/rule-groups/{Group}",
    summary: "Get a rule group.",
    parameters: [
      {
        name: "FolderUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      { name: "Group", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "RoutePutAlertRuleGroup",
    method: "PUT",
    path: "/v1/provisioning/folder/{FolderUID}/rule-groups/{Group}",
    summary: "Create or update alert rule group.",
    parameters: [
      {
        name: "FolderUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      { name: "Group", in: "path", required: true, schema: { type: "string" } },
    ],
    body: {
      required: false,
      schema: {
        properties: {
          folderUid: { type: "string" },
          interval: { format: "int64", type: "integer" },
          rules: {
            items: {
              properties: {
                annotations: {
                  additionalProperties: { type: "string" },
                  type: "object",
                },
                condition: { type: "string" },
                data: {
                  items: {
                    properties: {
                      datasourceUid: {
                        description:
                          "Grafana data source unique identifier; it should be '__expr__' for a Server Side Expression operation.",
                        type: "string",
                      },
                      model: {
                        description:
                          "JSON is the raw JSON query and includes the above properties as well as custom properties.",
                        type: "object",
                      },
                      queryType: {
                        description:
                          "QueryType is an optional identifier for the type of query.",
                        type: "string",
                      },
                      refId: {
                        description:
                          "RefID is the unique identifier of the query, set by the frontend call.",
                        type: "string",
                      },
                      relativeTimeRange: {
                        description:
                          "RelativeTimeRange is the per query start and end time",
                        properties: {
                          from: {
                            description:
                              "A Duration represents the elapsed time between two instants",
                            format: "int64",
                            type: "integer",
                          },
                          to: {
                            description:
                              "A Duration represents the elapsed time between two instants",
                            format: "int64",
                            type: "integer",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  type: "array",
                },
                execErrState: {
                  enum: ["OK", "Alerting", "Error"],
                  type: "string",
                },
                folderUID: { type: "string" },
                for: { format: "duration", type: "string" },
                id: { format: "int64", type: "integer" },
                isPaused: { type: "boolean" },
                keep_firing_for: { format: "duration", type: "string" },
                labels: {
                  additionalProperties: { type: "string" },
                  type: "object",
                },
                missingSeriesEvalsToResolve: {
                  format: "int64",
                  type: "integer",
                },
                noDataState: {
                  enum: ["Alerting", "NoData", "OK"],
                  type: "string",
                },
                notification_settings: {
                  properties: {
                    active_time_intervals: {
                      description:
                        "Override the times when notifications should not be muted.",
                      items: { type: "string" },
                      type: "array",
                    },
                    group_by: {
                      default: ["alertname", "grafana_folder"],
                      description:
                        "Override the labels by which incoming alerts are grouped together.",
                      items: { type: "string" },
                      type: "array",
                    },
                    group_interval: {
                      description:
                        "Override how long to wait before sending a notification about new alerts that are added to a group of alerts for",
                      type: "string",
                    },
                    group_wait: {
                      description:
                        "Override how long to initially wait to send a notification for a group of alerts.",
                      type: "string",
                    },
                    mute_time_intervals: {
                      description:
                        "Override the times when notifications should be muted.",
                      items: { type: "string" },
                      type: "array",
                    },
                    policy: {
                      description:
                        "Name of the notification policy to route alerts through.",
                      type: "string",
                    },
                    receiver: {
                      description:
                        "Name of the receiver to send notifications to.",
                      type: "string",
                    },
                    repeat_interval: {
                      description:
                        "Override how long to wait before sending a notification again if it has already been sent successfully for an",
                      type: "string",
                    },
                  },
                  required: ["receiver"],
                  type: "object",
                },
                orgID: { format: "int64", type: "integer" },
                provenance: { type: "string" },
                record: {
                  properties: {
                    from: {
                      description:
                        "Which expression node should be used as the input for the recorded metric.",
                      type: "string",
                    },
                    metric: {
                      description: "Name of the recorded metric.",
                      type: "string",
                    },
                    target_datasource_uid: {
                      description:
                        "Which data source should be used to write the output of the recording rule, specified by UID.",
                      type: "string",
                    },
                  },
                  required: ["metric", "from"],
                  type: "object",
                },
                ruleGroup: { maxLength: 190, minLength: 1, type: "string" },
                title: { maxLength: 190, minLength: 1, type: "string" },
                uid: {
                  maxLength: 40,
                  minLength: 1,
                  pattern: "^[a-zA-Z0-9-_]+$",
                  type: "string",
                },
              },
              required: [
                "orgID",
                "folderUID",
                "ruleGroup",
                "title",
                "condition",
                "data",
                "noDataState",
                "execErrState",
                "for",
              ],
              type: "object",
            },
            type: "array",
          },
          title: { type: "string" },
        },
        type: "object",
      },
    },
  },
  {
    id: "RouteDeleteAlertRuleGroup",
    method: "DELETE",
    path: "/v1/provisioning/folder/{FolderUID}/rule-groups/{Group}",
    summary: "Delete rule group",
    parameters: [
      {
        name: "FolderUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      { name: "Group", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "RouteGetAlertRuleGroupExport",
    method: "GET",
    path: "/v1/provisioning/folder/{FolderUID}/rule-groups/{Group}/export",
    summary: "Export an alert rule group in provisioning file format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
      {
        name: "FolderUID",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      { name: "Group", in: "path", required: true, schema: { type: "string" } },
    ],
  },
  {
    id: "RouteGetMuteTimings",
    method: "GET",
    path: "/v1/provisioning/mute-timings",
    summary: "Get all the mute timings.",
    parameters: [],
  },
  {
    id: "RouteExportMuteTimings",
    method: "GET",
    path: "/v1/provisioning/mute-timings/export",
    summary: "Export all mute timings in provisioning format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "RouteGetMuteTiming",
    method: "GET",
    path: "/v1/provisioning/mute-timings/{name}",
    summary: "Get a mute timing.",
    parameters: [
      {
        name: "name",
        in: "path",
        required: true,
        schema: { description: "Mute timing name", type: "string" },
      },
    ],
  },
  {
    id: "RouteExportMuteTiming",
    method: "GET",
    path: "/v1/provisioning/mute-timings/{name}/export",
    summary: "Export a mute timing in provisioning format.",
    parameters: [
      {
        name: "download",
        in: "query",
        required: false,
        schema: {
          default: false,
          description: "Whether to initiate a download of the file or not.",
          type: "boolean",
        },
      },
      {
        name: "format",
        in: "query",
        required: false,
        schema: {
          default: "yaml",
          description: "Format of the downloaded file.",
          enum: ["yaml", "json", "hcl"],
          type: "string",
        },
      },
      {
        name: "name",
        in: "path",
        required: true,
        schema: { description: "Mute timing name", type: "string" },
      },
    ],
  },
  {
    id: "RouteGetPolicyTree",
    method: "GET",
    path: "/v1/provisioning/policies",
    summary: "Get the notification policy tree.",
    parameters: [],
  },
  {
    id: "RouteGetPolicyTreeExport",
    method: "GET",
    path: "/v1/provisioning/policies/export",
    summary: "Export the notification policy tree in provisioning file format.",
    parameters: [],
  },
  {
    id: "RouteGetTemplates",
    method: "GET",
    path: "/v1/provisioning/templates",
    summary: "Get all notification template groups.",
    parameters: [],
  },
  {
    id: "RouteGetTemplate",
    method: "GET",
    path: "/v1/provisioning/templates/{name}",
    summary: "Get a notification template group.",
    parameters: [
      {
        name: "name",
        in: "path",
        required: true,
        schema: { description: "Template group name", type: "string" },
      },
    ],
  },
];
