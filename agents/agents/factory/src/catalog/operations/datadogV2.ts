import type { ApiOperation } from "@agentjam/lib-harness";

export const DATADOG_V2_OPERATIONS: ApiOperation[] = [
  {
    id: "ListCatalogEntity",
    method: "GET",
    path: "/api/v2/catalog/entity",
    summary: "Get a list of entities",
    parameters: [
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Maximum number of entities in the response.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "filter[id]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by UUID.", type: "string" },
      },
      {
        name: "filter[ref]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by reference", type: "string" },
      },
      {
        name: "filter[name]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by name.", type: "string" },
      },
      {
        name: "filter[kind]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by kind.", type: "string" },
      },
      {
        name: "filter[owner]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by owner.", type: "string" },
      },
      {
        name: "filter[relation][type]",
        in: "query",
        required: false,
        schema: {
          description: "Supported relation types.",
          enum: [
            "RelationTypeOwns",
            "RelationTypeOwnedBy",
            "RelationTypeDependsOn",
            "RelationTypeDependencyOf",
            "RelationTypePartsOf",
            "RelationTypeHasPart",
            "RelationTypeOtherOwns",
            "RelationTypeOtherOwnedBy",
            "RelationTypeImplementedBy",
            "RelationTypeImplements",
          ],
          type: "string",
        },
      },
      {
        name: "filter[exclude_snapshot]",
        in: "query",
        required: false,
        schema: {
          description: "Filter entities by excluding snapshotted entities.",
          type: "string",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Supported include types.",
          enum: ["schema", "raw_schema", "oncall", "incident", "relation"],
          type: "string",
        },
      },
      {
        name: "includeDiscovered",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "If true, includes discovered services from APM and USM that do not have entity definitions.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "UpsertCatalogEntity",
    method: "POST",
    path: "/api/v2/catalog/entity",
    summary: "Create or update entities",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Create or update entity request.",
        oneOf: [
          {
            description: "Entity schema v3.",
            oneOf: [
              {
                additionalProperties: false,
                description: "Schema for service entities.",
                properties: {
                  apiVersion: {
                    description:
                      "The version of the schema data that was used to populate this entity's data.",
                    enum: ["v3", "v2.2", "v2.1", "v2"],
                    type: "string",
                  },
                  datadog: {
                    additionalProperties: false,
                    description:
                      "Datadog product integrations for the service entity.",
                    properties: {
                      codeLocations: {
                        additionalProperties: false,
                        description:
                          "Schema for mapping source code locations to an entity.",
                        items: {},
                        type: "array",
                      },
                      events: {
                        additionalProperties: false,
                        description: "Events associations.",
                        items: {},
                        type: "array",
                      },
                      logs: {
                        additionalProperties: false,
                        description: "Logs association.",
                        items: {},
                        type: "array",
                      },
                      performanceData: {
                        additionalProperties: false,
                        description: "Performance stats association.",
                        properties: {
                          tags: {
                            description:
                              "A list of APM entity tags that associates the APM Stats data with the entity.",
                            items: {
                              description:
                                "An APM tag string in the format key:value.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                      pipelines: {
                        additionalProperties: false,
                        description: "CI Pipelines association.",
                        properties: {
                          fingerprints: {
                            description:
                              "A list of CI Fingerprints that associate CI Pipelines with the entity.",
                            items: {
                              description: "A CI pipeline fingerprint string.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  extensions: {
                    additionalProperties: {},
                    description: "Custom extensions.",
                    type: "object",
                  },
                  integrations: {
                    additionalProperties: false,
                    description:
                      "A base schema for defining third-party integrations.",
                    properties: {
                      opsgenie: {
                        additionalProperties: false,
                        description: "An Opsgenie integration schema.",
                        properties: {
                          region: {
                            description:
                              "The region for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                          serviceURL: {
                            description:
                              "The service URL for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                      pagerduty: {
                        additionalProperties: false,
                        description: "A PagerDuty integration schema.",
                        properties: {
                          serviceURL: {
                            description:
                              "The service URL for the PagerDuty integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  kind: {
                    description:
                      "The definition of Entity V3 Service Kind object.",
                    enum: ["service"],
                    type: "string",
                  },
                  metadata: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 Metadata object.",
                    properties: {
                      additionalOwners: {
                        additionalProperties: false,
                        description:
                          "The additional owners of the entity, usually a team.",
                        items: {
                          description:
                            "The definition of Entity V3 Metadata Additional Owners Items object.",
                          properties: {
                            name: { description: "Team name.", type: "string" },
                            type: { description: "Team type.", type: "string" },
                          },
                          required: ["name"],
                          type: "object",
                        },
                        type: "array",
                      },
                      contacts: {
                        additionalProperties: false,
                        description: "A list of contacts for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Contacts Items object.",
                          properties: {
                            contact: {
                              description: "Contact value.",
                              type: "string",
                            },
                            name: {
                              description: "Contact name.",
                              minLength: 2,
                              type: "string",
                            },
                            type: {
                              description: "Contact type.",
                              type: "string",
                            },
                          },
                          required: ["type", "contact"],
                          type: "object",
                        },
                        type: "array",
                      },
                      description: {
                        description: "Short description of the entity.",
                        type: "string",
                      },
                      displayName: {
                        description: "User friendly name of the entity.",
                        type: "string",
                      },
                      id: {
                        description:
                          "A read-only globally unique identifier for the entity generated by Datadog.",
                        minLength: 1,
                        type: "string",
                      },
                      inheritFrom: {
                        description:
                          "The entity reference from which to inherit metadata",
                        type: "string",
                      },
                      links: {
                        additionalProperties: false,
                        description: "A list of links for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Links Items object.",
                          properties: {
                            name: { description: "Link name.", type: "string" },
                            provider: {
                              description: "Link provider.",
                              type: "string",
                            },
                            type: {
                              default: "other",
                              description: "Link type.",
                              type: "string",
                            },
                            url: { description: "Link URL.", type: "string" },
                          },
                          required: ["name", "type", "url"],
                          type: "object",
                        },
                        type: "array",
                      },
                      managed: {
                        additionalProperties: {},
                        description:
                          "A read-only set of Datadog managed attributes generated by Datadog.",
                        type: "object",
                      },
                      name: {
                        description:
                          "Unique name given to an entity under the kind/namespace.",
                        minLength: 1,
                        type: "string",
                      },
                      namespace: {
                        description:
                          "Namespace is a part of unique identifier.",
                        minLength: 1,
                        type: "string",
                      },
                      owner: {
                        description: "The owner of the entity, usually a team.",
                        type: "string",
                      },
                      tags: {
                        description: "A set of custom tags.",
                        items: {
                          description: "A tag string in the format key:value.",
                          type: "string",
                        },
                        type: "array",
                      },
                    },
                    required: ["name"],
                    type: "object",
                  },
                  spec: {
                    additionalProperties: false,
                    description:
                      "The definition of Entity V3 Service Spec object.",
                    properties: {
                      componentOf: {
                        description:
                          "A list of components the service is a part of",
                        items: {
                          description: "A component entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      dependsOn: {
                        description:
                          "A list of components the service depends on.",
                        items: {
                          description: "A component entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      languages: {
                        description: "The service's programming language.",
                        items: {
                          description: "A programming language name.",
                          type: "string",
                        },
                        type: "array",
                      },
                      lifecycle: {
                        description: "The lifecycle state of the component.",
                        minLength: 1,
                        type: "string",
                      },
                      tier: {
                        description: "The importance of the component.",
                        minLength: 1,
                        type: "string",
                      },
                      type: {
                        description: "The type of service.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                required: ["apiVersion", "kind", "metadata"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "Schema for datastore entities.",
                properties: {
                  apiVersion: {
                    description:
                      "The version of the schema data that was used to populate this entity's data.",
                    enum: ["v3", "v2.2", "v2.1", "v2"],
                    type: "string",
                  },
                  datadog: {
                    additionalProperties: false,
                    description:
                      "Datadog product integrations for the datastore entity.",
                    properties: {
                      events: {
                        additionalProperties: false,
                        description: "Events associations.",
                        items: {},
                        type: "array",
                      },
                      logs: {
                        additionalProperties: false,
                        description: "Logs association.",
                        items: {},
                        type: "array",
                      },
                      performanceData: {
                        additionalProperties: false,
                        description: "Performance stats association.",
                        properties: {
                          tags: {
                            description:
                              "A list of APM entity tags that associates the APM Stats data with the entity.",
                            items: {
                              description:
                                "An APM tag string in the format key:value.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  extensions: {
                    additionalProperties: {},
                    description: "Custom extensions.",
                    type: "object",
                  },
                  integrations: {
                    additionalProperties: false,
                    description:
                      "A base schema for defining third-party integrations.",
                    properties: {
                      opsgenie: {
                        additionalProperties: false,
                        description: "An Opsgenie integration schema.",
                        properties: {
                          region: {
                            description:
                              "The region for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                          serviceURL: {
                            description:
                              "The service URL for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                      pagerduty: {
                        additionalProperties: false,
                        description: "A PagerDuty integration schema.",
                        properties: {
                          serviceURL: {
                            description:
                              "The service URL for the PagerDuty integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  kind: {
                    description:
                      "The definition of Entity V3 Datastore Kind object.",
                    enum: ["datastore"],
                    type: "string",
                  },
                  metadata: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 Metadata object.",
                    properties: {
                      additionalOwners: {
                        additionalProperties: false,
                        description:
                          "The additional owners of the entity, usually a team.",
                        items: {
                          description:
                            "The definition of Entity V3 Metadata Additional Owners Items object.",
                          properties: {
                            name: { description: "Team name.", type: "string" },
                            type: { description: "Team type.", type: "string" },
                          },
                          required: ["name"],
                          type: "object",
                        },
                        type: "array",
                      },
                      contacts: {
                        additionalProperties: false,
                        description: "A list of contacts for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Contacts Items object.",
                          properties: {
                            contact: {
                              description: "Contact value.",
                              type: "string",
                            },
                            name: {
                              description: "Contact name.",
                              minLength: 2,
                              type: "string",
                            },
                            type: {
                              description: "Contact type.",
                              type: "string",
                            },
                          },
                          required: ["type", "contact"],
                          type: "object",
                        },
                        type: "array",
                      },
                      description: {
                        description: "Short description of the entity.",
                        type: "string",
                      },
                      displayName: {
                        description: "User friendly name of the entity.",
                        type: "string",
                      },
                      id: {
                        description:
                          "A read-only globally unique identifier for the entity generated by Datadog.",
                        minLength: 1,
                        type: "string",
                      },
                      inheritFrom: {
                        description:
                          "The entity reference from which to inherit metadata",
                        type: "string",
                      },
                      links: {
                        additionalProperties: false,
                        description: "A list of links for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Links Items object.",
                          properties: {
                            name: { description: "Link name.", type: "string" },
                            provider: {
                              description: "Link provider.",
                              type: "string",
                            },
                            type: {
                              default: "other",
                              description: "Link type.",
                              type: "string",
                            },
                            url: { description: "Link URL.", type: "string" },
                          },
                          required: ["name", "type", "url"],
                          type: "object",
                        },
                        type: "array",
                      },
                      managed: {
                        additionalProperties: {},
                        description:
                          "A read-only set of Datadog managed attributes generated by Datadog.",
                        type: "object",
                      },
                      name: {
                        description:
                          "Unique name given to an entity under the kind/namespace.",
                        minLength: 1,
                        type: "string",
                      },
                      namespace: {
                        description:
                          "Namespace is a part of unique identifier.",
                        minLength: 1,
                        type: "string",
                      },
                      owner: {
                        description: "The owner of the entity, usually a team.",
                        type: "string",
                      },
                      tags: {
                        description: "A set of custom tags.",
                        items: {
                          description: "A tag string in the format key:value.",
                          type: "string",
                        },
                        type: "array",
                      },
                    },
                    required: ["name"],
                    type: "object",
                  },
                  spec: {
                    additionalProperties: false,
                    description:
                      "The definition of Entity V3 Datastore Spec object.",
                    properties: {
                      componentOf: {
                        description:
                          "A list of components the datastore is a part of",
                        items: {
                          description: "A component entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      lifecycle: {
                        description: "The lifecycle state of the datastore.",
                        minLength: 1,
                        type: "string",
                      },
                      tier: {
                        description: "The importance of the datastore.",
                        minLength: 1,
                        type: "string",
                      },
                      type: {
                        description: "The type of datastore.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                required: ["apiVersion", "kind", "metadata"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "Schema for queue entities.",
                properties: {
                  apiVersion: {
                    description:
                      "The version of the schema data that was used to populate this entity's data.",
                    enum: ["v3", "v2.2", "v2.1", "v2"],
                    type: "string",
                  },
                  datadog: {
                    additionalProperties: false,
                    description:
                      "Datadog product integrations for the datastore entity.",
                    properties: {
                      events: {
                        additionalProperties: false,
                        description: "Events associations.",
                        items: {},
                        type: "array",
                      },
                      logs: {
                        additionalProperties: false,
                        description: "Logs association.",
                        items: {},
                        type: "array",
                      },
                      performanceData: {
                        additionalProperties: false,
                        description: "Performance stats association.",
                        properties: {
                          tags: {
                            description:
                              "A list of APM entity tags that associates the APM Stats data with the entity.",
                            items: {
                              description:
                                "An APM tag string in the format key:value.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  extensions: {
                    additionalProperties: {},
                    description: "Custom extensions.",
                    type: "object",
                  },
                  integrations: {
                    additionalProperties: false,
                    description:
                      "A base schema for defining third-party integrations.",
                    properties: {
                      opsgenie: {
                        additionalProperties: false,
                        description: "An Opsgenie integration schema.",
                        properties: {
                          region: {
                            description:
                              "The region for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                          serviceURL: {
                            description:
                              "The service URL for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                      pagerduty: {
                        additionalProperties: false,
                        description: "A PagerDuty integration schema.",
                        properties: {
                          serviceURL: {
                            description:
                              "The service URL for the PagerDuty integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  kind: {
                    description:
                      "The definition of Entity V3 Queue Kind object.",
                    enum: ["queue"],
                    type: "string",
                  },
                  metadata: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 Metadata object.",
                    properties: {
                      additionalOwners: {
                        additionalProperties: false,
                        description:
                          "The additional owners of the entity, usually a team.",
                        items: {
                          description:
                            "The definition of Entity V3 Metadata Additional Owners Items object.",
                          properties: {
                            name: { description: "Team name.", type: "string" },
                            type: { description: "Team type.", type: "string" },
                          },
                          required: ["name"],
                          type: "object",
                        },
                        type: "array",
                      },
                      contacts: {
                        additionalProperties: false,
                        description: "A list of contacts for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Contacts Items object.",
                          properties: {
                            contact: {
                              description: "Contact value.",
                              type: "string",
                            },
                            name: {
                              description: "Contact name.",
                              minLength: 2,
                              type: "string",
                            },
                            type: {
                              description: "Contact type.",
                              type: "string",
                            },
                          },
                          required: ["type", "contact"],
                          type: "object",
                        },
                        type: "array",
                      },
                      description: {
                        description: "Short description of the entity.",
                        type: "string",
                      },
                      displayName: {
                        description: "User friendly name of the entity.",
                        type: "string",
                      },
                      id: {
                        description:
                          "A read-only globally unique identifier for the entity generated by Datadog.",
                        minLength: 1,
                        type: "string",
                      },
                      inheritFrom: {
                        description:
                          "The entity reference from which to inherit metadata",
                        type: "string",
                      },
                      links: {
                        additionalProperties: false,
                        description: "A list of links for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Links Items object.",
                          properties: {
                            name: { description: "Link name.", type: "string" },
                            provider: {
                              description: "Link provider.",
                              type: "string",
                            },
                            type: {
                              default: "other",
                              description: "Link type.",
                              type: "string",
                            },
                            url: { description: "Link URL.", type: "string" },
                          },
                          required: ["name", "type", "url"],
                          type: "object",
                        },
                        type: "array",
                      },
                      managed: {
                        additionalProperties: {},
                        description:
                          "A read-only set of Datadog managed attributes generated by Datadog.",
                        type: "object",
                      },
                      name: {
                        description:
                          "Unique name given to an entity under the kind/namespace.",
                        minLength: 1,
                        type: "string",
                      },
                      namespace: {
                        description:
                          "Namespace is a part of unique identifier.",
                        minLength: 1,
                        type: "string",
                      },
                      owner: {
                        description: "The owner of the entity, usually a team.",
                        type: "string",
                      },
                      tags: {
                        description: "A set of custom tags.",
                        items: {
                          description: "A tag string in the format key:value.",
                          type: "string",
                        },
                        type: "array",
                      },
                    },
                    required: ["name"],
                    type: "object",
                  },
                  spec: {
                    additionalProperties: false,
                    description:
                      "The definition of Entity V3 Queue Spec object.",
                    properties: {
                      componentOf: {
                        description:
                          "A list of components the queue is a part of",
                        items: {
                          description: "A component entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      lifecycle: {
                        description: "The lifecycle state of the queue.",
                        minLength: 1,
                        type: "string",
                      },
                      tier: {
                        description: "The importance of the queue.",
                        minLength: 1,
                        type: "string",
                      },
                      type: {
                        description: "The type of queue.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                required: ["apiVersion", "kind", "metadata"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "Schema for system entities.",
                properties: {
                  apiVersion: {
                    description:
                      "The version of the schema data that was used to populate this entity's data.",
                    enum: ["v3", "v2.2", "v2.1", "v2"],
                    type: "string",
                  },
                  datadog: {
                    additionalProperties: false,
                    description:
                      "Datadog product integrations for the service entity.",
                    properties: {
                      events: {
                        additionalProperties: false,
                        description: "Events associations.",
                        items: {},
                        type: "array",
                      },
                      logs: {
                        additionalProperties: false,
                        description: "Logs association.",
                        items: {},
                        type: "array",
                      },
                      performanceData: {
                        additionalProperties: false,
                        description: "Performance stats association.",
                        properties: {
                          tags: {
                            description:
                              "A list of APM entity tags that associates the APM Stats data with the entity.",
                            items: {
                              description:
                                "An APM tag string in the format key:value.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                      pipelines: {
                        additionalProperties: false,
                        description: "CI Pipelines association.",
                        properties: {
                          fingerprints: {
                            description:
                              "A list of CI Fingerprints that associate CI Pipelines with the entity.",
                            items: {
                              description: "A CI pipeline fingerprint string.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  extensions: {
                    additionalProperties: {},
                    description: "Custom extensions.",
                    type: "object",
                  },
                  integrations: {
                    additionalProperties: false,
                    description:
                      "A base schema for defining third-party integrations.",
                    properties: {
                      opsgenie: {
                        additionalProperties: false,
                        description: "An Opsgenie integration schema.",
                        properties: {
                          region: {
                            description:
                              "The region for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                          serviceURL: {
                            description:
                              "The service URL for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                      pagerduty: {
                        additionalProperties: false,
                        description: "A PagerDuty integration schema.",
                        properties: {
                          serviceURL: {
                            description:
                              "The service URL for the PagerDuty integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  kind: {
                    description:
                      "The definition of Entity V3 System Kind object.",
                    enum: ["system"],
                    type: "string",
                  },
                  metadata: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 Metadata object.",
                    properties: {
                      additionalOwners: {
                        additionalProperties: false,
                        description:
                          "The additional owners of the entity, usually a team.",
                        items: {
                          description:
                            "The definition of Entity V3 Metadata Additional Owners Items object.",
                          properties: {
                            name: { description: "Team name.", type: "string" },
                            type: { description: "Team type.", type: "string" },
                          },
                          required: ["name"],
                          type: "object",
                        },
                        type: "array",
                      },
                      contacts: {
                        additionalProperties: false,
                        description: "A list of contacts for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Contacts Items object.",
                          properties: {
                            contact: {
                              description: "Contact value.",
                              type: "string",
                            },
                            name: {
                              description: "Contact name.",
                              minLength: 2,
                              type: "string",
                            },
                            type: {
                              description: "Contact type.",
                              type: "string",
                            },
                          },
                          required: ["type", "contact"],
                          type: "object",
                        },
                        type: "array",
                      },
                      description: {
                        description: "Short description of the entity.",
                        type: "string",
                      },
                      displayName: {
                        description: "User friendly name of the entity.",
                        type: "string",
                      },
                      id: {
                        description:
                          "A read-only globally unique identifier for the entity generated by Datadog.",
                        minLength: 1,
                        type: "string",
                      },
                      inheritFrom: {
                        description:
                          "The entity reference from which to inherit metadata",
                        type: "string",
                      },
                      links: {
                        additionalProperties: false,
                        description: "A list of links for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Links Items object.",
                          properties: {
                            name: { description: "Link name.", type: "string" },
                            provider: {
                              description: "Link provider.",
                              type: "string",
                            },
                            type: {
                              default: "other",
                              description: "Link type.",
                              type: "string",
                            },
                            url: { description: "Link URL.", type: "string" },
                          },
                          required: ["name", "type", "url"],
                          type: "object",
                        },
                        type: "array",
                      },
                      managed: {
                        additionalProperties: {},
                        description:
                          "A read-only set of Datadog managed attributes generated by Datadog.",
                        type: "object",
                      },
                      name: {
                        description:
                          "Unique name given to an entity under the kind/namespace.",
                        minLength: 1,
                        type: "string",
                      },
                      namespace: {
                        description:
                          "Namespace is a part of unique identifier.",
                        minLength: 1,
                        type: "string",
                      },
                      owner: {
                        description: "The owner of the entity, usually a team.",
                        type: "string",
                      },
                      tags: {
                        description: "A set of custom tags.",
                        items: {
                          description: "A tag string in the format key:value.",
                          type: "string",
                        },
                        type: "array",
                      },
                    },
                    required: ["name"],
                    type: "object",
                  },
                  spec: {
                    additionalProperties: false,
                    description:
                      "The definition of Entity V3 System Spec object.",
                    properties: {
                      components: {
                        description:
                          "A list of components belongs to the system.",
                        items: {
                          description: "A component entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      lifecycle: {
                        description: "The lifecycle state of the component.",
                        minLength: 1,
                        type: "string",
                      },
                      tier: {
                        description:
                          "An entity reference to the owner of the component.",
                        minLength: 1,
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                required: ["apiVersion", "kind", "metadata"],
                type: "object",
              },
              {
                additionalProperties: false,
                description: "Schema for API entities.",
                properties: {
                  apiVersion: {
                    description:
                      "The version of the schema data that was used to populate this entity's data.",
                    enum: ["v3", "v2.2", "v2.1", "v2"],
                    type: "string",
                  },
                  datadog: {
                    additionalProperties: false,
                    description:
                      "Datadog product integrations for the API entity.",
                    properties: {
                      codeLocations: {
                        additionalProperties: false,
                        description:
                          "Schema for mapping source code locations to an entity.",
                        items: {},
                        type: "array",
                      },
                      events: {
                        additionalProperties: false,
                        description: "Events associations.",
                        items: {},
                        type: "array",
                      },
                      logs: {
                        additionalProperties: false,
                        description: "Logs association.",
                        items: {},
                        type: "array",
                      },
                      performanceData: {
                        additionalProperties: false,
                        description: "Performance stats association.",
                        properties: {
                          tags: {
                            description:
                              "A list of APM entity tags that associates the APM Stats data with the entity.",
                            items: {
                              description:
                                "An APM tag string in the format key:value.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                      pipelines: {
                        additionalProperties: false,
                        description: "CI Pipelines association.",
                        properties: {
                          fingerprints: {
                            description:
                              "A list of CI Fingerprints that associate CI Pipelines with the entity.",
                            items: {
                              description: "A CI pipeline fingerprint string.",
                              type: "string",
                            },
                            type: "array",
                          },
                        },
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  extensions: {
                    additionalProperties: {},
                    description: "Custom extensions.",
                    type: "object",
                  },
                  integrations: {
                    additionalProperties: false,
                    description:
                      "A base schema for defining third-party integrations.",
                    properties: {
                      opsgenie: {
                        additionalProperties: false,
                        description: "An Opsgenie integration schema.",
                        properties: {
                          region: {
                            description:
                              "The region for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                          serviceURL: {
                            description:
                              "The service URL for the Opsgenie integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                      pagerduty: {
                        additionalProperties: false,
                        description: "A PagerDuty integration schema.",
                        properties: {
                          serviceURL: {
                            description:
                              "The service URL for the PagerDuty integration.",
                            minLength: 1,
                            type: "string",
                          },
                        },
                        required: ["serviceURL"],
                        type: "object",
                      },
                    },
                    type: "object",
                  },
                  kind: {
                    description: "The definition of Entity V3 API Kind object.",
                    enum: ["api"],
                    type: "string",
                  },
                  metadata: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 Metadata object.",
                    properties: {
                      additionalOwners: {
                        additionalProperties: false,
                        description:
                          "The additional owners of the entity, usually a team.",
                        items: {
                          description:
                            "The definition of Entity V3 Metadata Additional Owners Items object.",
                          properties: {
                            name: { description: "Team name.", type: "string" },
                            type: { description: "Team type.", type: "string" },
                          },
                          required: ["name"],
                          type: "object",
                        },
                        type: "array",
                      },
                      contacts: {
                        additionalProperties: false,
                        description: "A list of contacts for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Contacts Items object.",
                          properties: {
                            contact: {
                              description: "Contact value.",
                              type: "string",
                            },
                            name: {
                              description: "Contact name.",
                              minLength: 2,
                              type: "string",
                            },
                            type: {
                              description: "Contact type.",
                              type: "string",
                            },
                          },
                          required: ["type", "contact"],
                          type: "object",
                        },
                        type: "array",
                      },
                      description: {
                        description: "Short description of the entity.",
                        type: "string",
                      },
                      displayName: {
                        description: "User friendly name of the entity.",
                        type: "string",
                      },
                      id: {
                        description:
                          "A read-only globally unique identifier for the entity generated by Datadog.",
                        minLength: 1,
                        type: "string",
                      },
                      inheritFrom: {
                        description:
                          "The entity reference from which to inherit metadata",
                        type: "string",
                      },
                      links: {
                        additionalProperties: false,
                        description: "A list of links for the entity.",
                        items: {
                          additionalProperties: false,
                          description:
                            "The definition of Entity V3 Metadata Links Items object.",
                          properties: {
                            name: { description: "Link name.", type: "string" },
                            provider: {
                              description: "Link provider.",
                              type: "string",
                            },
                            type: {
                              default: "other",
                              description: "Link type.",
                              type: "string",
                            },
                            url: { description: "Link URL.", type: "string" },
                          },
                          required: ["name", "type", "url"],
                          type: "object",
                        },
                        type: "array",
                      },
                      managed: {
                        additionalProperties: {},
                        description:
                          "A read-only set of Datadog managed attributes generated by Datadog.",
                        type: "object",
                      },
                      name: {
                        description:
                          "Unique name given to an entity under the kind/namespace.",
                        minLength: 1,
                        type: "string",
                      },
                      namespace: {
                        description:
                          "Namespace is a part of unique identifier.",
                        minLength: 1,
                        type: "string",
                      },
                      owner: {
                        description: "The owner of the entity, usually a team.",
                        type: "string",
                      },
                      tags: {
                        description: "A set of custom tags.",
                        items: {
                          description: "A tag string in the format key:value.",
                          type: "string",
                        },
                        type: "array",
                      },
                    },
                    required: ["name"],
                    type: "object",
                  },
                  spec: {
                    additionalProperties: false,
                    description: "The definition of Entity V3 API Spec object.",
                    properties: {
                      implementedBy: {
                        description: "Services which implemented the API.",
                        items: {
                          description: "A service entity reference string.",
                          type: "string",
                        },
                        type: "array",
                      },
                      interface: {
                        additionalProperties: false,
                        description: "The API definition.",
                        oneOf: [{}, {}],
                      },
                      lifecycle: {
                        description: "The lifecycle state of the component.",
                        minLength: 1,
                        type: "string",
                      },
                      tier: {
                        description: "The importance of the component.",
                        minLength: 1,
                        type: "string",
                      },
                      type: { description: "The type of API.", type: "string" },
                    },
                    type: "object",
                  },
                },
                required: ["apiVersion", "kind", "metadata"],
                type: "object",
              },
            ],
          },
          {
            description:
              "Entity definition in raw JSON or YAML representation.",
            type: "string",
          },
        ],
      },
    },
  },
  {
    id: "PreviewCatalogEntities",
    method: "POST",
    path: "/api/v2/catalog/entity/preview",
    summary: "Preview catalog entities",
    parameters: [],
  },
  {
    id: "DeleteCatalogEntity",
    method: "DELETE",
    path: "/api/v2/catalog/entity/{entity_id}",
    summary: "Delete a single entity",
    parameters: [
      {
        name: "entity_id",
        in: "path",
        required: true,
        schema: { description: "UUID or Entity Ref.", type: "string" },
      },
    ],
  },
  {
    id: "ListCatalogKind",
    method: "GET",
    path: "/api/v2/catalog/kind",
    summary: "Get a list of entity kinds",
    parameters: [
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Maximum number of kinds in the response.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "filter[id]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by UUID.", type: "string" },
      },
      {
        name: "filter[name]",
        in: "query",
        required: false,
        schema: { description: "Filter entities by name.", type: "string" },
      },
    ],
  },
  {
    id: "ListCatalogRelation",
    method: "GET",
    path: "/api/v2/catalog/relation",
    summary: "Get a list of entity relations",
    parameters: [
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 100,
          description: "Maximum number of relations in the response.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "filter[type]",
        in: "query",
        required: false,
        schema: {
          description: "Supported relation types.",
          enum: [
            "RelationTypeOwns",
            "RelationTypeOwnedBy",
            "RelationTypeDependsOn",
            "RelationTypeDependencyOf",
            "RelationTypePartsOf",
            "RelationTypeHasPart",
            "RelationTypeOtherOwns",
            "RelationTypeOtherOwnedBy",
            "RelationTypeImplementedBy",
            "RelationTypeImplements",
          ],
          type: "string",
        },
      },
      {
        name: "filter[from_ref]",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter relations by the reference of the first entity in the relation.",
          type: "string",
        },
      },
      {
        name: "filter[to_ref]",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter relations by the reference of the second entity in the relation.",
          type: "string",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Supported include types for relations.",
          enum: ["entity", "schema"],
          type: "string",
        },
      },
      {
        name: "includeDiscovered",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "If true, includes relationships discovered by APM and USM.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "ListDashboardsUsage",
    method: "GET",
    path: "/api/v2/dashboards/usage",
    summary: "Get usage stats for all dashboards",
    parameters: [
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 250,
          description: "Maximum number of dashboards to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Zero-based offset into the result set.",
          format: "int64",
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "filter[edited_before]",
        in: "query",
        required: false,
        schema: {
          description:
            "Return only dashboards whose last edit (`edited_at`) is strictly before this ISO 8601 timestamp (`edited_at < value`; boundary matches are excluded).",
          type: "string",
        },
      },
      {
        name: "filter[viewed_before]",
        in: "query",
        required: false,
        schema: {
          description:
            "Return only dashboards whose most recent view (`viewed_at`) is strictly before this ISO 8601 timestamp, including dashboards that have never been viewed.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "GetDashboardUsage",
    method: "GET",
    path: "/api/v2/dashboards/{dashboard_id}/usage",
    summary: "Get usage stats for a dashboard",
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
    id: "ListDowntimes",
    method: "GET",
    path: "/api/v2/downtime",
    summary: "Get all downtimes",
    parameters: [
      {
        name: "current_only",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return downtimes that are active when the request is made.",
          type: "boolean",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Comma-separated list of resource paths for related resources to include in the response.",
          type: "string",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 30,
          description: "Maximum number of downtimes in the response.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "CreateDowntime",
    method: "POST",
    path: "/api/v2/downtime",
    summary: "Schedule a downtime",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Request for creating a downtime.",
        properties: {
          data: {
            description: "Object to create a downtime.",
            properties: {
              attributes: {
                description: "Downtime details.",
                properties: {
                  display_timezone: {
                    default: "UTC",
                    description:
                      "The timezone in which to display the downtime's start and end times in Datadog applications.",
                    nullable: true,
                    type: "string",
                  },
                  message: {
                    description:
                      "A message to include with notifications for this downtime.",
                    nullable: true,
                    type: "string",
                  },
                  monitor_identifier: {
                    description: "Monitor identifier for the downtime.",
                    oneOf: [
                      {
                        additionalProperties: {},
                        description: "Object of the monitor identifier.",
                        properties: {
                          monitor_id: {
                            description:
                              "ID of the monitor to prevent notifications.",
                            format: "int64",
                            type: "integer",
                          },
                        },
                        required: ["monitor_id"],
                        type: "object",
                      },
                      {
                        additionalProperties: {},
                        description: "Object of the monitor tags.",
                        properties: {
                          monitor_tags: {
                            description: "A list of monitor tags.",
                            items: {
                              description: "A list of monitor tags.",
                              type: "string",
                            },
                            minItems: 1,
                            type: "array",
                          },
                        },
                        required: ["monitor_tags"],
                        type: "object",
                      },
                    ],
                  },
                  mute_first_recovery_notification: {
                    description:
                      "If the first recovery notification during a downtime should be muted.",
                    type: "boolean",
                  },
                  notify_end_states: {
                    description:
                      "States that will trigger a monitor notification when the `notify_end_types` action occurs.",
                    items: {
                      description:
                        "State that will trigger a monitor notification when the `notify_end_types` action occurs.",
                      enum: ["alert", "no data", "warn"],
                      type: "string",
                    },
                    type: "array",
                  },
                  notify_end_types: {
                    description:
                      "Actions that will trigger a monitor notification if the downtime is in the `notify_end_types` state.",
                    items: {
                      description:
                        "Action that will trigger a monitor notification if the downtime is in the `notify_end_types` state.",
                      enum: ["canceled", "expired"],
                      type: "string",
                    },
                    type: "array",
                  },
                  run_as: {
                    description: "The user the downtime runs as.",
                    items: {
                      description: "A set of principals the downtime runs as.",
                      properties: {
                        principals: {
                          description: "The principal the downtime runs as.",
                          items: {
                            description:
                              "The principal identifier, formatted as `user:uuid`.",
                            pattern: "^user:",
                            type: "string",
                          },
                          maxItems: 1,
                          minItems: 1,
                          type: "array",
                        },
                      },
                      required: ["principals"],
                      type: "object",
                    },
                    maxItems: 1,
                    minItems: 1,
                    type: "array",
                  },
                  schedule: {
                    description: "Schedule for the downtime.",
                    oneOf: [
                      {
                        description:
                          "A recurring downtime schedule definition.",
                        properties: {
                          recurrences: {
                            description: "A list of downtime recurrences.",
                            items: {},
                            type: "array",
                          },
                          timezone: {
                            default: "UTC",
                            description:
                              "The timezone in which to schedule the downtime.",
                            type: "string",
                          },
                        },
                        required: ["recurrences"],
                        type: "object",
                      },
                      {
                        additionalProperties: false,
                        description: "A one-time downtime definition.",
                        properties: {
                          end: {
                            description:
                              "ISO-8601 Datetime to end the downtime.",
                            format: "date-time",
                            nullable: true,
                            type: "string",
                          },
                          start: {
                            description:
                              "ISO-8601 Datetime to start the downtime.",
                            format: "date-time",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                  },
                  scope: {
                    description: "The scope to which the downtime applies.",
                    type: "string",
                  },
                },
                required: ["scope", "monitor_identifier"],
                type: "object",
              },
              type: {
                default: "downtime",
                description: "Downtime resource type.",
                enum: ["downtime"],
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
    id: "GetDowntime",
    method: "GET",
    path: "/api/v2/downtime/{downtime_id}",
    summary: "Get a downtime",
    parameters: [
      {
        name: "downtime_id",
        in: "path",
        required: true,
        schema: { description: "ID of the downtime to fetch.", type: "string" },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Comma-separated list of resource paths for related resources to include in the response.",
          type: "string",
        },
      },
      {
        name: "with_run_as",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "If `true`, include the `run_as` attribute in the response, which lists the user the downtime runs as.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "UpdateDowntime",
    method: "PATCH",
    path: "/api/v2/downtime/{downtime_id}",
    summary: "Update a downtime",
    parameters: [
      {
        name: "downtime_id",
        in: "path",
        required: true,
        schema: {
          description: "ID of the downtime to update.",
          type: "string",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Request for editing a downtime.",
        properties: {
          data: {
            description: "Object to update a downtime.",
            properties: {
              attributes: {
                description: "Attributes of the downtime to update.",
                properties: {
                  display_timezone: {
                    default: "UTC",
                    description:
                      "The timezone in which to display the downtime's start and end times in Datadog applications.",
                    nullable: true,
                    type: "string",
                  },
                  message: {
                    description:
                      "A message to include with notifications for this downtime.",
                    nullable: true,
                    type: "string",
                  },
                  monitor_identifier: {
                    description: "Monitor identifier for the downtime.",
                    oneOf: [
                      {
                        additionalProperties: {},
                        description: "Object of the monitor identifier.",
                        properties: {
                          monitor_id: {
                            description:
                              "ID of the monitor to prevent notifications.",
                            format: "int64",
                            type: "integer",
                          },
                        },
                        required: ["monitor_id"],
                        type: "object",
                      },
                      {
                        additionalProperties: {},
                        description: "Object of the monitor tags.",
                        properties: {
                          monitor_tags: {
                            description: "A list of monitor tags.",
                            items: {
                              description: "A list of monitor tags.",
                              type: "string",
                            },
                            minItems: 1,
                            type: "array",
                          },
                        },
                        required: ["monitor_tags"],
                        type: "object",
                      },
                    ],
                  },
                  mute_first_recovery_notification: {
                    description:
                      "If the first recovery notification during a downtime should be muted.",
                    type: "boolean",
                  },
                  notify_end_states: {
                    description:
                      "States that will trigger a monitor notification when the `notify_end_types` action occurs.",
                    items: {
                      description:
                        "State that will trigger a monitor notification when the `notify_end_types` action occurs.",
                      enum: ["alert", "no data", "warn"],
                      type: "string",
                    },
                    type: "array",
                  },
                  notify_end_types: {
                    description:
                      "Actions that will trigger a monitor notification if the downtime is in the `notify_end_types` state.",
                    items: {
                      description:
                        "Action that will trigger a monitor notification if the downtime is in the `notify_end_types` state.",
                      enum: ["canceled", "expired"],
                      type: "string",
                    },
                    type: "array",
                  },
                  run_as: {
                    description: "The user the downtime runs as.",
                    items: {
                      description: "A set of principals the downtime runs as.",
                      properties: {
                        principals: {
                          description: "The principal the downtime runs as.",
                          items: {
                            description:
                              "The principal identifier, formatted as `user:uuid`.",
                            pattern: "^user:",
                            type: "string",
                          },
                          maxItems: 1,
                          minItems: 1,
                          type: "array",
                        },
                      },
                      required: ["principals"],
                      type: "object",
                    },
                    maxItems: 1,
                    minItems: 1,
                    type: "array",
                  },
                  schedule: {
                    description: "Schedule for the downtime.",
                    oneOf: [
                      {
                        additionalProperties: false,
                        description:
                          "A recurring downtime schedule definition.",
                        properties: {
                          recurrences: {
                            description: "A list of downtime recurrences.",
                            items: {},
                            type: "array",
                          },
                          timezone: {
                            default: "UTC",
                            description:
                              "The timezone in which to schedule the downtime.",
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                      {
                        additionalProperties: false,
                        description: "A one-time downtime definition.",
                        properties: {
                          end: {
                            description:
                              "ISO-8601 Datetime to end the downtime.",
                            format: "date-time",
                            nullable: true,
                            type: "string",
                          },
                          start: {
                            description:
                              "ISO-8601 Datetime to start the downtime.",
                            format: "date-time",
                            nullable: true,
                            type: "string",
                          },
                        },
                        type: "object",
                      },
                    ],
                  },
                  scope: {
                    description: "The scope to which the downtime applies.",
                    type: "string",
                  },
                },
                type: "object",
              },
              id: { description: "ID of this downtime.", type: "string" },
              type: {
                default: "downtime",
                description: "Downtime resource type.",
                enum: ["downtime"],
                type: "string",
              },
            },
            required: ["id", "type", "attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "CancelDowntime",
    method: "DELETE",
    path: "/api/v2/downtime/{downtime_id}",
    summary: "Cancel a downtime",
    parameters: [
      {
        name: "downtime_id",
        in: "path",
        required: true,
        schema: {
          description: "ID of the downtime to cancel.",
          type: "string",
        },
      },
    ],
  },
  {
    id: "SearchIssues",
    method: "POST",
    path: "/api/v2/error-tracking/issues/search",
    summary: "Search error tracking issues",
    parameters: [
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Comma-separated list of relationship objects that should be included in the response.",
          items: {
            description:
              "Relationship object that should be included in the search response.",
            enum: [
              "issue",
              "issue.assignee",
              "issue.bits_investigation",
              "issue.case",
              "issue.impacted_sessions",
              "issue.impacted_users",
              "issue.pull_requests",
              "issue.team_owners",
              "issue.watches",
            ],
            type: "string",
          },
          type: "array",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Search issues request payload.",
        properties: {
          data: {
            description: "Search issues request.",
            properties: {
              attributes: {
                description: "Object describing a search issue request.",
                properties: {
                  assignee_ids: {
                    description: "Filter issues by assignee IDs.",
                    items: { format: "uuid", type: "string" },
                    maxItems: 50,
                    type: "array",
                  },
                  from: {
                    description:
                      "Start date (inclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                  order_by: {
                    description:
                      "The attribute to sort the search results by, in descending order.",
                    enum: [
                      "TOTAL_COUNT",
                      "FIRST_SEEN",
                      "IMPACTED_SESSIONS",
                      "PRIORITY",
                      "IMPACTED_ACCOUNTS",
                    ],
                    type: "string",
                  },
                  persona: {
                    description:
                      "Type of application to search errors from: `BROWSER`, `MOBILE`, `BACKEND`, `AGENT` for Agent Observability,",
                    enum: ["ALL", "BROWSER", "MOBILE", "BACKEND", "AGENT"],
                    type: "string",
                  },
                  query: {
                    description:
                      "Search query following the event search syntax.",
                    type: "string",
                  },
                  states: {
                    description: "States to filter issues by.",
                    items: {
                      description: "State of the issue",
                      enum: [
                        "OPEN",
                        "ACKNOWLEDGED",
                        "RESOLVED",
                        "IGNORED",
                        "EXCLUDED",
                      ],
                      type: "string",
                    },
                    maxItems: 20,
                    type: "array",
                  },
                  team_ids: {
                    description: "Filter issues by team IDs.",
                    items: { format: "uuid", type: "string" },
                    maxItems: 50,
                    type: "array",
                  },
                  to: {
                    description:
                      "End date (exclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                  track: {
                    description: "Track of the events to query.",
                    enum: ["trace", "logs", "rum", "llmobs"],
                    type: "string",
                  },
                },
                required: ["query", "from", "to"],
                type: "object",
              },
              type: {
                description: "Type of the object.",
                enum: ["search_request"],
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
    id: "GetIssue",
    method: "GET",
    path: "/api/v2/error-tracking/issues/{issue_id}",
    summary: "Get the details of an error tracking issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Comma-separated list of relationship objects that should be included in the response.",
          items: {
            description:
              "Relationship object that should be included in the response.",
            enum: [
              "assignee",
              "bits_investigation",
              "case",
              "lifecycle",
              "pull_requests",
              "samples",
              "team_owners",
              "watches",
            ],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "filter[samples.biases]",
        in: "query",
        required: false,
        schema: {
          description:
            "Comma-separated list of biases used to pick the samples returned with `include=samples`.",
          items: {
            description: "Criterion used to pick a sample.",
            enum: [
              "latest",
              "git_metadata",
              "trace",
              "session_replay",
              "exception_replay",
            ],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "UpdateIssueAssignee",
    method: "PUT",
    path: "/api/v2/error-tracking/issues/{issue_id}/assignee",
    summary: "Update the assignee of an issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Update issue assignee request payload.",
        properties: {
          data: {
            description: "Update issue assignee request.",
            properties: {
              id: { description: "User identifier.", type: "string" },
              type: {
                description: "Type of the object.",
                enum: ["assignee"],
                type: "string",
              },
            },
            required: ["id", "type"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "DeleteIssueAssignee",
    method: "DELETE",
    path: "/api/v2/error-tracking/issues/{issue_id}/assignee",
    summary: "Remove the assignee of an issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
    ],
  },
  {
    id: "GetIssueImpact",
    method: "GET",
    path: "/api/v2/error-tracking/issues/{issue_id}/impact",
    summary: "Get the impact of an error tracking issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
      {
        name: "filter[from]",
        in: "query",
        required: true,
        schema: {
          description:
            "Start of the time window, inclusive, in milliseconds since the Unix epoch.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "filter[to]",
        in: "query",
        required: true,
        schema: {
          description:
            "End of the time window, exclusive, in milliseconds since the Unix epoch.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "SnoozeIssue",
    method: "POST",
    path: "/api/v2/error-tracking/issues/{issue_id}/snooze",
    summary: "Snooze an issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Snooze issue request payload.",
        properties: {
          data: {
            description: "Snooze issue request.",
            properties: {
              attributes: {
                description: "Object describing an issue snooze request.",
                properties: {
                  condition: {
                    description: "Condition that triggers the watch action.",
                    properties: {
                      duration: {
                        description:
                          "Time that must elapse from when the watch started, as a Go duration string, such as `24h`, or `168h` for a",
                        type: "string",
                      },
                      kind: {
                        description: "Kind of watch condition.",
                        enum: [
                          "OCCURRENCES",
                          "CARDINALITY",
                          "ELAPSED_TIME",
                          "ANY",
                          "ALL",
                        ],
                        type: "string",
                      },
                      operands: {
                        description:
                          "Nested conditions combined by `ANY` or `ALL`.",
                        items: {},
                        type: "array",
                      },
                      projection: {
                        description:
                          "Attributes whose distinct values `CARDINALITY` counts, in search syntax: `@` for attributes, such as",
                        items: {
                          description: "Attribute path.",
                          type: "string",
                        },
                        type: "array",
                      },
                      threshold: {
                        description:
                          "Number of new occurrences, or of distinct values for `CARDINALITY`, that meets the condition, counted from",
                        format: "int64",
                        type: "integer",
                      },
                    },
                    required: ["kind"],
                    type: "object",
                  },
                },
                required: ["condition"],
                type: "object",
              },
              id: { description: "Issue identifier.", type: "string" },
              type: {
                description: "Type of the object.",
                enum: ["error_tracking_issue"],
                type: "string",
              },
            },
            required: ["id", "type", "attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "UpdateIssueState",
    method: "PUT",
    path: "/api/v2/error-tracking/issues/{issue_id}/state",
    summary: "Update the state of an issue",
    parameters: [
      {
        name: "issue_id",
        in: "path",
        required: true,
        schema: { description: "The identifier of the issue.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Update issue state request payload.",
        properties: {
          data: {
            description: "Update issue state request.",
            properties: {
              attributes: {
                description: "Object describing an issue state update request.",
                properties: {
                  state: {
                    description: "State of the issue",
                    enum: [
                      "OPEN",
                      "ACKNOWLEDGED",
                      "RESOLVED",
                      "IGNORED",
                      "EXCLUDED",
                    ],
                    type: "string",
                  },
                },
                required: ["state"],
                type: "object",
              },
              id: { description: "Issue identifier.", type: "string" },
              type: {
                description: "Type of the object.",
                enum: ["error_tracking_issue"],
                type: "string",
              },
            },
            required: ["id", "type", "attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "ListEvents",
    method: "GET",
    path: "/api/v2/events",
    summary: "Get a list of events",
    parameters: [
      {
        name: "filter[query]",
        in: "query",
        required: false,
        schema: {
          description: "Search query following events syntax.",
          type: "string",
        },
      },
      {
        name: "filter[from]",
        in: "query",
        required: false,
        schema: {
          description:
            "Minimum timestamp for requested events, in milliseconds.",
          type: "string",
        },
      },
      {
        name: "filter[to]",
        in: "query",
        required: false,
        schema: {
          description:
            "Maximum timestamp for requested events, in milliseconds.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The sort parameters when querying events.",
          enum: ["timestamp", "-timestamp"],
          type: "string",
        },
      },
      {
        name: "page[cursor]",
        in: "query",
        required: false,
        schema: {
          description:
            "List following results with a cursor provided in the previous query.",
          type: "string",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Maximum number of events in the response.",
          format: "int32",
          maximum: 1000,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "CreateEvent",
    method: "POST",
    path: "/api/v2/events",
    summary: "Post an event",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Payload for creating an event.",
        properties: {
          data: {
            description: "An event object.",
            properties: {
              attributes: {
                additionalProperties: false,
                description: "Event attributes.",
                properties: {
                  aggregation_key: {
                    description:
                      "A string used for aggregation when [correlating](https://docs.datadoghq.com/service_management/events/correlation/) events.",
                    maxLength: 100,
                    minLength: 1,
                    type: "string",
                  },
                  attributes: {
                    description:
                      "JSON object for category-specific attributes.",
                    oneOf: [
                      {
                        additionalProperties: false,
                        description: "Change event attributes.",
                        properties: {
                          author: {},
                          change_metadata: {
                            additionalProperties: {},
                            description:
                              "Free form JSON object with information related to the `change` event.",
                            type: "object",
                          },
                          changed_resource: {},
                          impacted_resources: {
                            description:
                              "A list of resources impacted by this change.",
                            items: {},
                            maxItems: 100,
                            type: "array",
                          },
                          new_value: {
                            additionalProperties: {},
                            description:
                              "Free form JSON object representing the new state of the changed resource.",
                            type: "object",
                          },
                          prev_value: {
                            additionalProperties: {},
                            description:
                              "Free form JSON object representing the previous state of the changed resource.",
                            type: "object",
                          },
                        },
                        required: ["changed_resource"],
                        type: "object",
                      },
                      {
                        additionalProperties: false,
                        description: "Alert event attributes.",
                        properties: {
                          custom: {},
                          links: {},
                          priority: {},
                          status: {},
                        },
                        required: ["status"],
                        type: "object",
                      },
                    ],
                  },
                  category: {
                    description:
                      "Event category identifying the type of event.",
                    enum: ["change", "alert"],
                    type: "string",
                  },
                  host: {
                    description: "Host name to associate with the event.",
                    maxLength: 255,
                    minLength: 1,
                    type: "string",
                  },
                  integration_id: {
                    description:
                      "Integration ID sourced from integration manifests.",
                    enum: ["custom-events"],
                    type: "string",
                  },
                  message: {
                    description: "Free formed text associated with the event.",
                    maxLength: 4000,
                    minLength: 1,
                    type: "string",
                  },
                  tags: {
                    description: "A list of tags associated with the event.",
                    items: {
                      description: "A tag.",
                      maxLength: 200,
                      minLength: 1,
                      type: "string",
                    },
                    maxItems: 100,
                    minItems: 1,
                    type: "array",
                  },
                  timestamp: {
                    description: "Timestamp when the event occurred.",
                    type: "string",
                  },
                  title: {
                    description: "The title of the event.",
                    maxLength: 500,
                    minLength: 1,
                    type: "string",
                  },
                },
                required: ["title", "category", "attributes"],
                type: "object",
              },
              type: {
                description: "Entity type.",
                enum: ["event"],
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
    id: "SearchEvents",
    method: "POST",
    path: "/api/v2/events/search",
    summary: "Search events",
    parameters: [],
    body: {
      required: false,
      schema: {
        description:
          "The object sent with the request to retrieve a list of events from your organization.",
        properties: {
          filter: {
            description: "The search and filter query settings.",
            properties: {
              from: {
                default: "now-15m",
                description: "The minimum time for the requested events.",
                type: "string",
              },
              query: {
                default: "*",
                description:
                  "The search query following the event search syntax.",
                type: "string",
              },
              to: {
                default: "now",
                description: "The maximum time for the requested events.",
                type: "string",
              },
            },
            type: "object",
          },
          options: {
            description: "The global query options that are used.",
            properties: {
              timeOffset: {
                description:
                  "The time offset to apply to the query in seconds.",
                format: "int64",
                type: "integer",
              },
              timezone: {
                default: "UTC",
                description:
                  "The timezone can be specified as GMT, UTC, an offset from UTC (like UTC+1), or as a Timezone Database identifier (like America/New_York).",
                type: "string",
              },
            },
            type: "object",
          },
          page: {
            description: "Pagination settings.",
            properties: {
              cursor: {
                description:
                  "The returned paging point to use to get the next results.",
                type: "string",
              },
              limit: {
                default: 10,
                description: "The maximum number of events in the response.",
                format: "int32",
                maximum: 1000,
                type: "integer",
              },
            },
            type: "object",
          },
          sort: {
            description: "The sort parameters when querying events.",
            enum: ["timestamp", "-timestamp"],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "GetEvent",
    method: "GET",
    path: "/api/v2/events/{event_id}",
    summary: "Get an event",
    parameters: [
      {
        name: "event_id",
        in: "path",
        required: true,
        schema: { description: "The UID of the event.", type: "string" },
      },
    ],
  },
  {
    id: "ListIncidents",
    method: "GET",
    path: "/api/v2/incidents",
    summary: "Get a list of incidents",
    parameters: [
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Specifies which types of related objects should be included in the response.",
          items: {
            description: "Object related to an incident.",
            enum: ["users", "attachments"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Number of items to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "CreateIncident",
    method: "POST",
    path: "/api/v2/incidents",
    summary: "Create an incident",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Create request for an incident.",
        properties: {
          data: {
            description: "Incident data for a create request.",
            properties: {
              attributes: {
                description: "The incident's attributes for a create request.",
                properties: {
                  customer_impact_scope: {
                    description: 'Required if `customer_impacted:"true"`.',
                    type: "string",
                  },
                  customer_impacted: {
                    description:
                      "A flag indicating whether the incident caused customer impact.",
                    type: "boolean",
                  },
                  fields: {
                    additionalProperties: {
                      description:
                        "Dynamic fields for which selections can be made, with field names as keys.",
                      oneOf: [
                        {
                          description: "A field with a single value selected.",
                          properties: {
                            type: {},
                            value: {
                              description:
                                "The single value selected for this field.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          description:
                            "A field with potentially multiple values selected.",
                          properties: {
                            type: {},
                            value: {
                              description:
                                "The multiple values selected for this field.",
                              items: {
                                description:
                                  "A value which has been selected for the parent field.",
                                type: "string",
                              },
                              nullable: true,
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    description:
                      "A condensed view of the user-defined fields for which to create initial selections.",
                    type: "object",
                  },
                  incident_type_uuid: {
                    description:
                      "A unique identifier that represents an incident type.",
                    type: "string",
                  },
                  initial_cells: {
                    description:
                      "An array of initial timeline cells to be placed at the beginning of the incident timeline.",
                    items: {
                      description:
                        "The timeline cell's attributes for a create request.",
                      oneOf: [
                        {
                          description:
                            "Timeline cell data for Markdown timeline cells for a create request.",
                          properties: {
                            cell_type: {},
                            content: {},
                            important: {
                              default: false,
                              description:
                                "A flag indicating whether the timeline cell is important and should be highlighted.",
                              type: "boolean",
                            },
                          },
                          required: ["content", "cell_type"],
                          type: "object",
                        },
                      ],
                    },
                    type: "array",
                  },
                  is_test: {
                    description:
                      "A flag indicating whether the incident is a test incident.",
                    type: "boolean",
                  },
                  notification_handles: {
                    description:
                      "Notification handles that will be notified of the incident at creation.",
                    items: {
                      description:
                        "A notification handle that will be notified at incident creation.",
                      properties: {
                        display_name: {
                          description: "The name of the notified handle.",
                          type: "string",
                        },
                        handle: {
                          description: "The handle used for the notification.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  title: {
                    description:
                      "The title of the incident, which summarizes what happened.",
                    type: "string",
                  },
                },
                required: ["title", "customer_impacted"],
                type: "object",
              },
              relationships: {
                description:
                  "The relationships the incident will have with other resources once created.",
                properties: {
                  commander_user: {
                    description: "Relationship to user.",
                    nullable: true,
                    properties: {
                      data: {
                        description: "Relationship to user object.",
                        nullable: true,
                        properties: {
                          id: {
                            description:
                              "A unique identifier that represents the user.",
                            type: "string",
                          },
                          type: {},
                        },
                        required: ["id", "type"],
                        type: "object",
                      },
                    },
                    required: ["data"],
                    type: "object",
                  },
                },
                required: ["commander_user"],
                type: "object",
              },
              type: {
                default: "incidents",
                description: "Incident resource type.",
                enum: ["incidents"],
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
    id: "SearchIncidents",
    method: "GET",
    path: "/api/v2/incidents/search",
    summary: "Search for incidents",
    parameters: [
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Object related to an incident.",
          enum: ["users", "attachments"],
          type: "string",
        },
      },
      {
        name: "query",
        in: "query",
        required: true,
        schema: {
          description: "Specifies which incidents should be returned.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "The ways searched incidents can be sorted.",
          enum: ["created", "-created"],
          type: "string",
        },
      },
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Number of items to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "GetIncident",
    method: "GET",
    path: "/api/v2/incidents/{incident_id}",
    summary: "Get the details of an incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Specifies which types of related objects should be included in the response.",
          items: {
            description: "Object related to an incident.",
            enum: ["users", "attachments"],
            type: "string",
          },
          type: "array",
        },
      },
    ],
  },
  {
    id: "UpdateIncident",
    method: "PATCH",
    path: "/api/v2/incidents/{incident_id}",
    summary: "Update an existing incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description:
            "Specifies which types of related objects should be included in the response.",
          items: {
            description: "Object related to an incident.",
            enum: ["users", "attachments"],
            type: "string",
          },
          type: "array",
        },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Update request for an incident.",
        properties: {
          data: {
            description: "Incident data for an update request.",
            properties: {
              attributes: {
                description: "The incident's attributes for an update request.",
                properties: {
                  customer_impact_end: {
                    description:
                      "Timestamp when customers were no longer impacted by the incident.",
                    format: "date-time",
                    nullable: true,
                    type: "string",
                  },
                  customer_impact_scope: {
                    description:
                      "A summary of the impact customers experienced during the incident.",
                    type: "string",
                  },
                  customer_impact_start: {
                    description:
                      "Timestamp when customers began being impacted by the incident.",
                    format: "date-time",
                    nullable: true,
                    type: "string",
                  },
                  customer_impacted: {
                    description:
                      "A flag indicating whether the incident caused customer impact.",
                    type: "boolean",
                  },
                  detected: {
                    description: "Timestamp when the incident was detected.",
                    format: "date-time",
                    nullable: true,
                    type: "string",
                  },
                  fields: {
                    additionalProperties: {
                      description:
                        "Dynamic fields for which selections can be made, with field names as keys.",
                      oneOf: [
                        {
                          description: "A field with a single value selected.",
                          properties: {
                            type: {},
                            value: {
                              description:
                                "The single value selected for this field.",
                              nullable: true,
                              type: "string",
                            },
                          },
                          type: "object",
                        },
                        {
                          description:
                            "A field with potentially multiple values selected.",
                          properties: {
                            type: {},
                            value: {
                              description:
                                "The multiple values selected for this field.",
                              items: {
                                description:
                                  "A value which has been selected for the parent field.",
                                type: "string",
                              },
                              nullable: true,
                              type: "array",
                            },
                          },
                          type: "object",
                        },
                      ],
                    },
                    description:
                      "A condensed view of the user-defined fields for which to update selections.",
                    type: "object",
                  },
                  notification_handles: {
                    description:
                      "Notification handles that will be notified of the incident during update.",
                    items: {
                      description:
                        "A notification handle that will be notified at incident creation.",
                      properties: {
                        display_name: {
                          description: "The name of the notified handle.",
                          type: "string",
                        },
                        handle: {
                          description: "The handle used for the notification.",
                          type: "string",
                        },
                      },
                      type: "object",
                    },
                    type: "array",
                  },
                  title: {
                    description:
                      "The title of the incident, which summarizes what happened.",
                    type: "string",
                  },
                },
                type: "object",
              },
              id: { description: "The incident's ID.", type: "string" },
              relationships: {
                description:
                  "The incident's relationships for an update request.",
                properties: {
                  commander_user: {
                    description: "Relationship to user.",
                    nullable: true,
                    properties: {
                      data: {
                        description: "Relationship to user object.",
                        nullable: true,
                        properties: {
                          id: {
                            description:
                              "A unique identifier that represents the user.",
                            type: "string",
                          },
                          type: {},
                        },
                        required: ["id", "type"],
                        type: "object",
                      },
                    },
                    required: ["data"],
                    type: "object",
                  },
                  integrations: {
                    description:
                      "A relationship reference for multiple integration metadata objects.",
                    properties: {
                      data: {
                        description: "Integration metadata relationship array",
                        items: {
                          description:
                            "A relationship reference for an integration metadata object.",
                          properties: {
                            id: {
                              description:
                                "A unique identifier that represents the integration metadata.",
                              type: "string",
                            },
                            type: {},
                          },
                          required: ["id", "type"],
                          type: "object",
                        },
                        type: "array",
                      },
                    },
                    required: ["data"],
                    type: "object",
                  },
                  postmortem: {
                    description: "A relationship reference for postmortems.",
                    properties: {
                      data: {
                        description: "The postmortem relationship data.",
                        properties: {
                          id: {
                            description:
                              "A unique identifier that represents the postmortem.",
                            type: "string",
                          },
                          type: {},
                        },
                        required: ["id", "type"],
                        type: "object",
                      },
                    },
                    required: ["data"],
                    type: "object",
                  },
                },
                type: "object",
              },
              type: {
                default: "incidents",
                description: "Incident resource type.",
                enum: ["incidents"],
                type: "string",
              },
            },
            required: ["id", "type"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "DeleteIncident",
    method: "DELETE",
    path: "/api/v2/incidents/{incident_id}",
    summary: "Delete an existing incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
  },
  {
    id: "GetIncidentAIPostmortem",
    method: "POST",
    path: "/api/v2/incidents/{incident_id}/ai/postmortem",
    summary: "Get an AI-generated incident postmortem",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
  },
  {
    id: "CreatePageFromIncident",
    method: "POST",
    path: "/api/v2/incidents/{incident_id}/cases/page",
    summary: "Create a page from an incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Request payload for creating a page from an incident.",
        properties: {
          data: {
            description: "Page data in a create request.",
            properties: {
              attributes: {
                description: "Attributes for creating a page from an incident.",
                properties: {
                  description: {
                    description: "The description of the page.",
                    type: "string",
                  },
                  incident_public_id: {
                    description: "The public ID of the incident.",
                    type: "string",
                  },
                  role: {
                    description: "A reference to an incident role for a page.",
                    properties: {
                      id: {
                        description: "The role identifier.",
                        format: "uuid",
                        type: "string",
                      },
                      type: {
                        description: "The type of incident role for a page.",
                        enum: [
                          "incident_user_defined_roles",
                          "incident_reserved_roles",
                        ],
                        type: "string",
                      },
                    },
                    required: ["type", "id"],
                    type: "object",
                  },
                  services: {
                    description: "List of affected services.",
                    items: { type: "string" },
                    type: "array",
                  },
                  tags: {
                    description: "List of tags for the page.",
                    items: { type: "string" },
                    type: "array",
                  },
                  target: {
                    description: "The target recipient for a page.",
                    properties: {
                      identifier: {
                        description:
                          "The identifier of the target (handle, UUID, or user UUID).",
                        type: "string",
                      },
                      type: {
                        description: "The type of target for a page request.",
                        enum: ["team_handle", "team_uuid", "user_uuid"],
                        type: "string",
                      },
                    },
                    required: ["type", "identifier"],
                    type: "object",
                  },
                  title: {
                    description: "The title of the page.",
                    type: "string",
                  },
                },
                type: "object",
              },
              type: {
                description: "Resource type for a page creation request.",
                enum: ["page"],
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
    id: "CreateOnCallPageFromIncident",
    method: "POST",
    path: "/api/v2/incidents/{incident_id}/page",
    summary: "Create an on-call page from an incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Request payload for creating an on-call page from an incident.",
        properties: {
          data: {
            description: "On-call page data in a create request.",
            properties: {
              attributes: {
                description:
                  "Attributes for creating an on-call page from an incident.",
                properties: {
                  description: {
                    description: "The description of the page.",
                    type: "string",
                  },
                  role: {
                    description: "A reference to an incident role for a page.",
                    properties: {
                      id: {
                        description: "The role identifier.",
                        format: "uuid",
                        type: "string",
                      },
                      type: {
                        description: "The type of incident role for a page.",
                        enum: [
                          "incident_user_defined_roles",
                          "incident_reserved_roles",
                        ],
                        type: "string",
                      },
                    },
                    required: ["type", "id"],
                    type: "object",
                  },
                  services: {
                    description: "List of affected services.",
                    items: { type: "string" },
                    type: "array",
                  },
                  tags: {
                    description: "List of tags for the page.",
                    items: { type: "string" },
                    type: "array",
                  },
                  target: {
                    description: "The target recipient for a page.",
                    properties: {
                      identifier: {
                        description:
                          "The identifier of the target (handle, UUID, or user UUID).",
                        type: "string",
                      },
                      type: {
                        description: "The type of target for a page request.",
                        enum: ["team_handle", "team_uuid", "user_uuid"],
                        type: "string",
                      },
                    },
                    required: ["type", "identifier"],
                    type: "object",
                  },
                  title: {
                    description: "The title of the page.",
                    type: "string",
                  },
                },
                type: "object",
              },
              type: {
                description: "Resource type for a page creation request.",
                enum: ["page"],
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
    id: "LinkPageToIncident",
    method: "POST",
    path: "/api/v2/incidents/{incident_id}/pages/link",
    summary: "Link a page to an incident",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description:
          "Request payload for linking an on-call page to an incident.",
        properties: {
          data: {
            description: "On-call page data in a link request.",
            properties: {
              attributes: {
                description: "Attributes for linking a page to an incident.",
                properties: {
                  key: {
                    description: "The key of the on-call page.",
                    type: "string",
                  },
                  page_target: {
                    description: "The target of an on-call page.",
                    properties: {
                      identifier: {
                        description: "The identifier of the page target.",
                        type: "string",
                      },
                      type: {
                        description: "The type of the page target.",
                        type: "string",
                      },
                    },
                    required: ["type", "identifier"],
                    type: "object",
                  },
                  team_id: {
                    description:
                      "The team ID associated with the page (deprecated, use page_target instead).",
                    type: "string",
                  },
                },
                type: "object",
              },
              id: {
                description: "The ID of the on-call page to link.",
                type: "string",
              },
              type: {
                description: "On-call page resource type.",
                enum: ["page"],
                type: "string",
              },
            },
            required: ["id", "type"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "ListIncidentResponders",
    method: "GET",
    path: "/api/v2/incidents/{incident_id}/responders",
    summary: "List incident responders",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Comma-separated related resource types to include.",
          items: {
            description: "Object related to an incident responder.",
            enum: ["users", "role_assignments"],
            type: "string",
          },
          type: "array",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 25,
          description: "Maximum number of responders to return per page.",
          format: "int64",
          maximum: 1000,
          type: "integer",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          description: "The offset of the first responder to return.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "CreateIncidentResponder",
    method: "POST",
    path: "/api/v2/incidents/{incident_id}/responders",
    summary: "Create an incident responder",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
    ],
    body: {
      required: true,
      schema: {
        description: "Request payload for creating an incident responder.",
        properties: {
          data: {
            description: "Incident responder data in a create request.",
            properties: {
              relationships: {
                description:
                  "Relationships for creating an incident responder.",
                properties: {
                  user: {
                    description:
                      "Relationship to a user for a responder create request.",
                    properties: {
                      data: {
                        description:
                          "A user relationship data object for creating a responder.",
                        properties: {
                          id: {
                            description: "The user identifier.",
                            format: "uuid",
                            type: "string",
                          },
                          type: {
                            description: "The user resource type.",
                            type: "string",
                          },
                        },
                        required: ["id", "type"],
                        type: "object",
                      },
                    },
                    required: ["data"],
                    type: "object",
                  },
                },
                required: ["user"],
                type: "object",
              },
              type: {
                description: "Incident responder resource type.",
                enum: ["incident_responders"],
                type: "string",
              },
            },
            required: ["type", "relationships"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "GetIncidentResponder",
    method: "GET",
    path: "/api/v2/incidents/{incident_id}/responders/{responder_id}",
    summary: "Get an incident responder",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
      {
        name: "responder_id",
        in: "path",
        required: true,
        schema: {
          description: "The UUID of the incident responder.",
          format: "uuid",
          type: "string",
        },
      },
    ],
  },
  {
    id: "DeleteIncidentResponder",
    method: "DELETE",
    path: "/api/v2/incidents/{incident_id}/responders/{responder_id}",
    summary: "Delete an incident responder",
    parameters: [
      {
        name: "incident_id",
        in: "path",
        required: true,
        schema: { description: "The UUID of the incident.", type: "string" },
      },
      {
        name: "responder_id",
        in: "path",
        required: true,
        schema: {
          description: "The UUID of the incident responder.",
          format: "uuid",
          type: "string",
        },
      },
    ],
  },
  {
    id: "AggregateLogs",
    method: "POST",
    path: "/api/v2/logs/analytics/aggregate",
    summary: "Aggregate events",
    parameters: [],
    body: {
      required: true,
      schema: {
        description:
          "The object sent with the request to retrieve a list of logs from your organization.",
        properties: {
          compute: {
            description:
              "The list of metrics or timeseries to compute for the retrieved buckets.",
            items: {
              description: "A compute rule to compute metrics or timeseries",
              properties: {
                aggregation: {
                  description: "An aggregation function",
                  enum: [
                    "count",
                    "cardinality",
                    "pc75",
                    "pc90",
                    "pc95",
                    "pc98",
                    "pc99",
                    "sum",
                    "min",
                    "max",
                    "avg",
                    "median",
                  ],
                  type: "string",
                },
                interval: {
                  description:
                    "The time buckets' size (only used for type=timeseries)",
                  type: "string",
                },
                metric: { description: "The metric to use", type: "string" },
                type: {
                  default: "total",
                  description: "The type of compute",
                  enum: ["timeseries", "total"],
                  type: "string",
                },
              },
              required: ["aggregation"],
              type: "object",
            },
            type: "array",
          },
          filter: {
            description: "The search and filter query settings",
            properties: {
              from: {
                default: "now-15m",
                description:
                  "The minimum time for the requested logs, supports date math and regular timestamps (milliseconds).",
                type: "string",
              },
              indexes: {
                default: ["*"],
                description:
                  "For customers with multiple indexes, the indexes to search.",
                items: {
                  description: "The name of a log index.",
                  type: "string",
                },
                type: "array",
              },
              query: {
                default: "*",
                description:
                  "The search query - following the log search syntax.",
                type: "string",
              },
              storage_tier: {
                default: "indexes",
                description:
                  "Specifies storage type as indexes, online-archives or flex",
                enum: ["indexes", "online-archives", "flex"],
                type: "string",
              },
              to: {
                default: "now",
                description:
                  "The maximum time for the requested logs, supports date math and regular timestamps (milliseconds).",
                type: "string",
              },
            },
            type: "object",
          },
          group_by: {
            description: "The rules for the group by",
            items: {
              description: "A group by rule",
              properties: {
                facet: {
                  description: "The name of the facet to use (required)",
                  type: "string",
                },
                histogram: {
                  description:
                    "Used to perform a histogram computation (only for measure facets).",
                  properties: {
                    interval: {
                      description: "The bin size of the histogram buckets",
                      format: "double",
                      type: "number",
                    },
                    max: {
                      description:
                        "The maximum value for the measure used in the histogram",
                      format: "double",
                      type: "number",
                    },
                    min: {
                      description:
                        "The minimum value for the measure used in the histogram",
                      format: "double",
                      type: "number",
                    },
                  },
                  required: ["interval", "min", "max"],
                  type: "object",
                },
                limit: {
                  default: 10,
                  description:
                    "The maximum buckets to return for this group by.",
                  format: "int64",
                  type: "integer",
                },
                missing: {
                  description:
                    "The value to use for logs that don't have the facet used to group by",
                  oneOf: [
                    {
                      description:
                        "The missing value to use if there is string valued facet.",
                      type: "string",
                    },
                    {
                      description:
                        "The missing value to use if there is a number valued facet.",
                      format: "double",
                      type: "number",
                    },
                  ],
                },
                sort: {
                  description: "A sort rule",
                  properties: {
                    aggregation: {
                      description: "An aggregation function",
                      enum: [
                        "count",
                        "cardinality",
                        "pc75",
                        "pc90",
                        "pc95",
                        "pc98",
                        "pc99",
                        "sum",
                        "min",
                        "max",
                        "avg",
                        "median",
                      ],
                      type: "string",
                    },
                    metric: {
                      description:
                        "The metric to sort by (only used for `type=measure`)",
                      type: "string",
                    },
                    order: {
                      description: "The order to use, ascending or descending",
                      enum: ["asc", "desc"],
                      type: "string",
                    },
                    type: {
                      default: "alphabetical",
                      description: "The type of sorting algorithm",
                      enum: ["alphabetical", "measure"],
                      type: "string",
                    },
                  },
                  type: "object",
                },
                total: {
                  default: false,
                  description:
                    "A resulting object to put the given computes in over all the matching records.",
                  oneOf: [
                    {
                      description:
                        'If set to true, creates an additional bucket labeled "$facet_total"',
                      type: "boolean",
                    },
                    {
                      description:
                        "A string to use as the key value for the total bucket",
                      type: "string",
                    },
                    {
                      description:
                        "A number to use as the key value for the total bucket",
                      format: "double",
                      type: "number",
                    },
                  ],
                },
              },
              required: ["facet"],
              type: "object",
            },
            type: "array",
          },
          options: {
            description: "Global query options that are used during the query.",
            properties: {
              timeOffset: {
                description:
                  "The time offset (in seconds) to apply to the query.",
                format: "int64",
                type: "integer",
              },
              timezone: {
                default: "UTC",
                description:
                  "The timezone can be specified as GMT, UTC, an offset from UTC (like UTC+1), or as a Timezone Database identifier (like America/New_York).",
                type: "string",
              },
            },
            type: "object",
          },
          page: {
            description: "Paging settings",
            properties: {
              cursor: {
                description:
                  "The returned paging point to use to get the next results.",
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
    id: "ListLogsGet",
    method: "GET",
    path: "/api/v2/logs/events",
    summary: "Search logs (GET)",
    parameters: [
      {
        name: "filter[query]",
        in: "query",
        required: false,
        schema: {
          description: "Search query following logs syntax.",
          type: "string",
        },
      },
      {
        name: "filter[indexes]",
        in: "query",
        required: false,
        schema: {
          description:
            "For customers with multiple indexes, the indexes to search.",
          items: { description: "The name of a log index.", type: "string" },
          type: "array",
        },
      },
      {
        name: "filter[from]",
        in: "query",
        required: false,
        schema: {
          description: "Minimum timestamp for requested logs.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "filter[to]",
        in: "query",
        required: false,
        schema: {
          description: "Maximum timestamp for requested logs.",
          format: "date-time",
          type: "string",
        },
      },
      {
        name: "filter[storage_tier]",
        in: "query",
        required: false,
        schema: {
          default: "indexes",
          description:
            "Specifies storage type as indexes, online-archives or flex",
          enum: ["indexes", "online-archives", "flex"],
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "Sort parameters when querying logs.",
          enum: ["timestamp", "-timestamp"],
          type: "string",
        },
      },
      {
        name: "page[cursor]",
        in: "query",
        required: false,
        schema: {
          description:
            "List following results with a cursor provided in the previous query.",
          type: "string",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Maximum number of logs in the response.",
          format: "int32",
          maximum: 5000,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListLogs",
    method: "POST",
    path: "/api/v2/logs/events/search",
    summary: "Search logs (POST)",
    parameters: [],
    body: {
      required: false,
      schema: {
        description: "The request for a logs list.",
        properties: {
          filter: {
            description: "The search and filter query settings",
            properties: {
              from: {
                default: "now-15m",
                description:
                  "The minimum time for the requested logs, supports date math and regular timestamps (milliseconds).",
                type: "string",
              },
              indexes: {
                default: ["*"],
                description:
                  "For customers with multiple indexes, the indexes to search.",
                items: {
                  description: "The name of a log index.",
                  type: "string",
                },
                type: "array",
              },
              query: {
                default: "*",
                description:
                  "The search query - following the log search syntax.",
                type: "string",
              },
              storage_tier: {
                default: "indexes",
                description:
                  "Specifies storage type as indexes, online-archives or flex",
                enum: ["indexes", "online-archives", "flex"],
                type: "string",
              },
              to: {
                default: "now",
                description:
                  "The maximum time for the requested logs, supports date math and regular timestamps (milliseconds).",
                type: "string",
              },
            },
            type: "object",
          },
          options: {
            description: "Global query options that are used during the query.",
            properties: {
              timeOffset: {
                description:
                  "The time offset (in seconds) to apply to the query.",
                format: "int64",
                type: "integer",
              },
              timezone: {
                default: "UTC",
                description:
                  "The timezone can be specified as GMT, UTC, an offset from UTC (like UTC+1), or as a Timezone Database identifier (like America/New_York).",
                type: "string",
              },
            },
            type: "object",
          },
          page: {
            description: "Paging attributes for listing logs.",
            properties: {
              cursor: {
                description:
                  "List following results with a cursor provided in the previous query.",
                type: "string",
              },
              limit: {
                default: 10,
                description:
                  "Requested maximum number of logs in the response.",
                format: "int32",
                maximum: 5000,
                type: "integer",
              },
            },
            type: "object",
          },
          sort: {
            description: "Sort parameters when querying logs.",
            enum: ["timestamp", "-timestamp"],
            type: "string",
          },
        },
        type: "object",
      },
    },
  },
  {
    id: "ListTagConfigurations",
    method: "GET",
    path: "/api/v2/metrics",
    summary: "List all metrics with volumes and query activity",
    parameters: [
      {
        name: "filter[configured]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return custom metrics that have been configured (`true`) or not configured (`false`) with Metrics Without Limits.",
          type: "boolean",
        },
      },
      {
        name: "filter[is_configurable]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that are eligible (`true`) or ineligible (`false`) for configuration with Metrics Without Limits.",
          type: "boolean",
        },
      },
      {
        name: "filter[tags_configured]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that have the given tag key(s) in their Metrics Without Limits configuration (included or excluded).",
          type: "string",
        },
      },
      {
        name: "filter[metric_type]",
        in: "query",
        required: false,
        schema: {
          description: "The metric's type category.",
          enum: [
            "non_distribution",
            "distribution",
            "exponential_histogram",
            "explicit_histogram",
          ],
          type: "string",
        },
      },
      {
        name: "filter[include_percentiles]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return distribution metrics that have percentile aggregations enabled (true) or disabled (false).",
          type: "boolean",
        },
      },
      {
        name: "filter[queried]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that have been queried (true) or not queried (false) in the look back window.",
          type: "boolean",
        },
      },
      {
        name: "filter[queried][window][seconds]",
        in: "query",
        required: false,
        schema: {
          default: 2592000,
          description:
            "The look-back window for `filter[queried]`, in seconds.",
          format: "int64",
          maximum: 15552000,
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "filter[tags]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that were submitted with tags matching this expression.",
          type: "string",
        },
      },
      {
        name: "filter[related_assets]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that are used in at least one dashboard, monitor, notebook, or SLO.",
          type: "boolean",
        },
      },
      {
        name: "filter[metrics.id]",
        in: "query",
        required: false,
        schema: {
          description: "Only return metrics whose name matches this value.",
          maxLength: 200,
          pattern: "^[a-zA-Z0-9_.* ]*$",
          type: "string",
        },
      },
      {
        name: "filter[historical_metrics]",
        in: "query",
        required: false,
        schema: {
          description:
            "Only return metrics that have historical metrics ingestion enabled (`true`) or not enabled (`false`).",
          type: "boolean",
        },
      },
      {
        name: "include",
        in: "query",
        required: false,
        schema: {
          description: "Include related resources in the response.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "Sort results by metric volume.",
          type: "string",
        },
      },
      {
        name: "window[seconds]",
        in: "query",
        required: false,
        schema: {
          default: 3600,
          description:
            "Only return metrics that have been actively reporting in this window.",
          format: "int64",
          maximum: 5184000,
          minimum: 0,
          type: "integer",
        },
      },
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          default: 10000,
          description: "Maximum number of results per page.",
          format: "int32",
          maximum: 10000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "page[cursor]",
        in: "query",
        required: false,
        schema: { description: "Cursor for pagination.", type: "string" },
      },
    ],
  },
  {
    id: "ListTagIndexingRuleExemptions",
    method: "GET",
    path: "/api/v2/metrics/list-tag-indexing-rule-exemptions",
    summary: "List tag indexing rule exemptions",
    parameters: [
      {
        name: "filter[metric_prefix]",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter exemptions to metrics whose names start with this literal prefix.",
          type: "string",
        },
      },
      {
        name: "filter[safe]",
        in: "query",
        required: false,
        schema: {
          description: "Filter exemptions by whether they are safe to remove.",
          type: "boolean",
        },
      },
      {
        name: "filter[tag_indexing_rule_id]",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter exemptions to metrics matched by the tag indexing rule with this UUID.",
          format: "uuid",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          default: "estimated_change_in_volume",
          description: "Sort field for tag indexing rule exemptions.",
          enum: [
            "name",
            "-name",
            "estimated_change_in_volume",
            "-estimated_change_in_volume",
          ],
          type: "string",
        },
      },
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          default: 10000,
          description: "Maximum number of results per page.",
          format: "int32",
          maximum: 10000,
          minimum: 1,
          type: "integer",
        },
      },
      {
        name: "page[cursor]",
        in: "query",
        required: false,
        schema: { description: "Cursor for pagination.", type: "string" },
      },
    ],
  },
  {
    id: "ListMetricMetadata",
    method: "GET",
    path: "/api/v2/metrics/metadata",
    summary: "List metadata for multiple metrics",
    parameters: [
      {
        name: "filter[metric_name]",
        in: "query",
        required: true,
        schema: {
          description:
            "Comma-separated list of metric names, at most 50 distinct names of up to 350 characters each, and at most",
          maxLength: 17549,
          type: "string",
        },
      },
    ],
  },
  {
    id: "ListActiveMetricConfigurations",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/active-configurations",
    summary: "List active tags and aggregations",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
      {
        name: "window[seconds]",
        in: "query",
        required: false,
        schema: {
          description: "The number of seconds of look back (from now).",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListTagsByMetricName",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/all-tags",
    summary: "List tags by metric name",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
      {
        name: "window[seconds]",
        in: "query",
        required: false,
        schema: {
          description:
            "The number of seconds of look back (from now) to query for tag data.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "filter[tags]",
        in: "query",
        required: false,
        schema: {
          description:
            "Filter results to tags from data points that have the specified tags.",
          type: "string",
        },
      },
      {
        name: "filter[match]",
        in: "query",
        required: false,
        schema: {
          description: "Filter returned tags to those matching a substring.",
          type: "string",
        },
      },
      {
        name: "filter[include_tag_values]",
        in: "query",
        required: false,
        schema: {
          description: "Whether to include tag values in the response.",
          type: "boolean",
        },
      },
      {
        name: "filter[allow_partial]",
        in: "query",
        required: false,
        schema: {
          description: "Whether to allow partial results.",
          type: "boolean",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 1000000,
          description: "Maximum number of results to return.",
          format: "int32",
          maximum: 1000000,
          minimum: 1,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListMetricAssets",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/assets",
    summary: "Related Assets to a Metric",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
    ],
  },
  {
    id: "GetMetricTagCardinalityDetails",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/tag-cardinalities",
    summary: "Get tag key cardinality details",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
    ],
  },
  {
    id: "ListTagConfigurationByName",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/tags",
    summary: "List tag configuration by name",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
    ],
  },
  {
    id: "ListVolumesByMetricName",
    method: "GET",
    path: "/api/v2/metrics/{metric_name}/volumes",
    summary: "List distinct metric volumes by metric name",
    parameters: [
      {
        name: "metric_name",
        in: "path",
        required: true,
        schema: { description: "The name of the metric.", type: "string" },
      },
      {
        name: "window[seconds]",
        in: "query",
        required: false,
        schema: {
          description: "The number of seconds of look back (from now).",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListMonitorDowntimes",
    method: "GET",
    path: "/api/v2/monitor/{monitor_id}/downtime_matches",
    summary: "Get active downtimes for a monitor",
    parameters: [
      {
        name: "monitor_id",
        in: "path",
        required: true,
        schema: {
          description: "The id of the monitor.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[offset]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description:
            "Specific offset to use as the beginning of the returned page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 30,
          description: "Maximum number of downtimes in the response.",
          format: "int64",
          type: "integer",
        },
      },
    ],
  },
  {
    id: "QueryScalarData",
    method: "POST",
    path: "/api/v2/query/scalar",
    summary: "Query scalar data across multiple products",
    parameters: [],
    body: {
      required: true,
      schema: {
        description:
          "A wrapper request around one scalar query to be executed.",
        properties: {
          data: {
            description: "A single scalar query to be executed.",
            properties: {
              attributes: {
                description: "The object describing a scalar formula request.",
                properties: {
                  formulas: {
                    description:
                      "List of formulas to be calculated and returned as responses.",
                    items: {
                      description:
                        "A formula for calculation based on one or more queries.",
                      properties: {
                        formula: {
                          description:
                            "Formula string, referencing one or more queries with their name property.",
                          type: "string",
                        },
                        limit: {
                          description:
                            "Message for specifying limits to the number of values returned by a query.",
                          properties: {
                            count: {
                              description:
                                "The number of results to which to limit.",
                              format: "int32",
                              maximum: 2147483647,
                              type: "integer",
                            },
                            order: {},
                          },
                          type: "object",
                        },
                      },
                      required: ["formula"],
                      type: "object",
                    },
                    type: "array",
                  },
                  from: {
                    description:
                      "Start date (inclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                  queries: {
                    description:
                      "List of queries to be run and used as inputs to the formulas.",
                    items: {
                      description:
                        "An individual scalar query to one of the basic Datadog data sources.",
                      oneOf: [{}, {}, {}, {}, {}, {}, {}, {}],
                    },
                    type: "array",
                  },
                  to: {
                    description:
                      "End date (exclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                },
                required: ["to", "from", "queries"],
                type: "object",
              },
              type: {
                default: "scalar_request",
                description: "The type of the resource.",
                enum: ["scalar_request"],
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
    id: "QueryTimeseriesData",
    method: "POST",
    path: "/api/v2/query/timeseries",
    summary: "Query timeseries data across multiple products",
    parameters: [],
    body: {
      required: true,
      schema: {
        description:
          "A request wrapper around a single timeseries query to be executed.",
        properties: {
          data: {
            description: "A single timeseries query to be executed.",
            properties: {
              attributes: {
                description:
                  "The object describing a timeseries formula request.",
                properties: {
                  formulas: {
                    description:
                      "List of formulas to be calculated and returned as responses.",
                    items: {
                      description:
                        "A formula for calculation based on one or more queries.",
                      properties: {
                        formula: {
                          description:
                            "Formula string, referencing one or more queries with their name property.",
                          type: "string",
                        },
                        limit: {
                          description:
                            "Message for specifying limits to the number of values returned by a query.",
                          properties: {
                            count: {
                              description:
                                "The number of results to which to limit.",
                              format: "int32",
                              maximum: 2147483647,
                              type: "integer",
                            },
                            order: {},
                          },
                          type: "object",
                        },
                      },
                      required: ["formula"],
                      type: "object",
                    },
                    type: "array",
                  },
                  from: {
                    description:
                      "Start date (inclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                  interval: {
                    description: "A time interval in milliseconds.",
                    format: "int64",
                    type: "integer",
                  },
                  queries: {
                    description:
                      "List of queries to be run and used as inputs to the formulas.",
                    items: {
                      description:
                        "An individual timeseries query to one of the basic Datadog data sources.",
                      oneOf: [{}, {}, {}, {}, {}, {}, {}, {}],
                    },
                    type: "array",
                  },
                  to: {
                    description:
                      "End date (exclusive) of the query in milliseconds since the Unix epoch.",
                    format: "int64",
                    type: "integer",
                  },
                },
                required: ["to", "from", "queries"],
                type: "object",
              },
              type: {
                default: "timeseries_request",
                description: "The type of the resource.",
                enum: ["timeseries_request"],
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
    id: "ListServiceDefinitions",
    method: "GET",
    path: "/api/v2/services/definitions",
    summary: "Get all service definitions",
    parameters: [
      {
        name: "page[size]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Number of items to return per page.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "page[number]",
        in: "query",
        required: false,
        schema: {
          default: 0,
          description: "Specific page number to return.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "schema_version",
        in: "query",
        required: false,
        schema: {
          description: "Schema versions",
          enum: ["v1", "v2", "v2.1", "v2.2"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "CreateOrUpdateServiceDefinitions",
    method: "POST",
    path: "/api/v2/services/definitions",
    summary: "Create or update service definition",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "Create service definitions request.",
        oneOf: [
          {
            description:
              "Service definition v2.2 for providing service metadata and integrations.",
            properties: {
              application: {
                description:
                  "Identifier for a group of related services serving a product feature, which the service is a part of.",
                type: "string",
              },
              "ci-pipeline-fingerprints": {
                description: "A set of CI fingerprints.",
                items: {
                  description: "A CI pipeline fingerprint string.",
                  type: "string",
                },
                type: "array",
              },
              contacts: {
                description: "A list of contacts related to the services.",
                items: {
                  description: "Service owner's contacts information.",
                  properties: {
                    contact: { description: "Contact value.", type: "string" },
                    name: { description: "Contact Name.", type: "string" },
                    type: { description: "Contact type.", type: "string" },
                  },
                  required: ["type", "contact"],
                  type: "object",
                },
                type: "array",
              },
              "dd-service": {
                description: "Unique identifier of the service.",
                type: "string",
              },
              description: {
                description: "A short description of the service.",
                type: "string",
              },
              extensions: {
                additionalProperties: {},
                description: "Extensions to v2.2 schema.",
                type: "object",
              },
              integrations: {
                description: "Third party integrations that Datadog supports.",
                properties: {
                  opsgenie: {
                    description: "Opsgenie integration for the service.",
                    properties: {
                      region: {
                        description: "Opsgenie instance region.",
                        enum: ["US", "EU"],
                        type: "string",
                      },
                      "service-url": {
                        description: "Opsgenie service url.",
                        type: "string",
                      },
                    },
                    required: ["service-url"],
                    type: "object",
                  },
                  pagerduty: {
                    description: "PagerDuty integration for the service.",
                    properties: {
                      "service-url": {
                        description: "PagerDuty service url.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              languages: {
                description: "The service's programming language.",
                items: {
                  description: "A programming language identifier.",
                  type: "string",
                },
                type: "array",
              },
              lifecycle: {
                description: "The current life cycle phase of the service.",
                type: "string",
              },
              links: {
                description: "A list of links related to the services.",
                items: {
                  description: "Service's external links.",
                  properties: {
                    name: { description: "Link name.", type: "string" },
                    provider: { description: "Link provider.", type: "string" },
                    type: { description: "Link type.", type: "string" },
                    url: { description: "Link URL.", type: "string" },
                  },
                  required: ["name", "type", "url"],
                  type: "object",
                },
                type: "array",
              },
              "schema-version": {
                default: "v2.2",
                description: "Schema version being used.",
                enum: ["v2.2"],
                type: "string",
              },
              tags: {
                description: "A set of custom tags.",
                items: {
                  description: "A custom tag string in `key:value` format.",
                  type: "string",
                },
                type: "array",
              },
              team: {
                description: "Team that owns the service.",
                type: "string",
              },
              tier: {
                description: "Importance of the service.",
                type: "string",
              },
              type: { description: "The type of service.", type: "string" },
            },
            required: ["schema-version", "dd-service"],
            type: "object",
          },
          {
            description:
              "Service definition v2.1 for providing service metadata and integrations.",
            properties: {
              application: {
                description:
                  "Identifier for a group of related services serving a product feature, which the service is a part of.",
                type: "string",
              },
              contacts: {
                description: "A list of contacts related to the services.",
                items: {
                  description: "Service owner's contacts information.",
                  oneOf: [
                    {
                      description: "Service owner's email.",
                      properties: {
                        contact: {
                          description: "Contact value.",
                          type: "string",
                        },
                        name: { description: "Contact email.", type: "string" },
                        type: {
                          description: "Contact type.",
                          enum: ["email"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                    {
                      description: "Service owner's Slack channel.",
                      properties: {
                        contact: {
                          description: "Slack Channel.",
                          type: "string",
                        },
                        name: { description: "Contact Slack.", type: "string" },
                        type: {
                          description: "Contact type.",
                          enum: ["slack"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                    {
                      description: "Service owner's Microsoft Teams.",
                      properties: {
                        contact: {
                          description: "Contact value.",
                          type: "string",
                        },
                        name: {
                          description: "Contact Microsoft Teams.",
                          type: "string",
                        },
                        type: {
                          description: "Contact type.",
                          enum: ["microsoft-teams"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              "dd-service": {
                description: "Unique identifier of the service.",
                type: "string",
              },
              description: {
                description: "A short description of the service.",
                type: "string",
              },
              extensions: {
                additionalProperties: {},
                description: "Extensions to v2.1 schema.",
                type: "object",
              },
              integrations: {
                description: "Third party integrations that Datadog supports.",
                properties: {
                  opsgenie: {
                    description: "Opsgenie integration for the service.",
                    properties: {
                      region: {
                        description: "Opsgenie instance region.",
                        enum: ["US", "EU"],
                        type: "string",
                      },
                      "service-url": {
                        description: "Opsgenie service url.",
                        type: "string",
                      },
                    },
                    required: ["service-url"],
                    type: "object",
                  },
                  pagerduty: {
                    description: "PagerDuty integration for the service.",
                    properties: {
                      "service-url": {
                        description: "PagerDuty service url.",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              lifecycle: {
                description: "The current life cycle phase of the service.",
                type: "string",
              },
              links: {
                description: "A list of links related to the services.",
                items: {
                  description: "Service's external links.",
                  properties: {
                    name: { description: "Link name.", type: "string" },
                    provider: { description: "Link provider.", type: "string" },
                    type: {
                      description: "Link type.",
                      enum: ["doc", "repo", "runbook", "dashboard", "other"],
                      type: "string",
                    },
                    url: { description: "Link URL.", type: "string" },
                  },
                  required: ["name", "type", "url"],
                  type: "object",
                },
                type: "array",
              },
              "schema-version": {
                default: "v2.1",
                description: "Schema version being used.",
                enum: ["v2.1"],
                type: "string",
              },
              tags: {
                description: "A set of custom tags.",
                items: {
                  description: "A custom tag string in `key:value` format.",
                  type: "string",
                },
                type: "array",
              },
              team: {
                description: "Team that owns the service.",
                type: "string",
              },
              tier: {
                description: "Importance of the service.",
                type: "string",
              },
            },
            required: ["schema-version", "dd-service"],
            type: "object",
          },
          {
            description:
              "Service definition V2 for providing service metadata and integrations.",
            properties: {
              contacts: {
                description: "A list of contacts related to the services.",
                items: {
                  description: "Service owner's contacts information.",
                  oneOf: [
                    {
                      description: "Service owner's email.",
                      properties: {
                        contact: {
                          description: "Contact value.",
                          type: "string",
                        },
                        name: { description: "Contact email.", type: "string" },
                        type: {
                          description: "Contact type.",
                          enum: ["email"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                    {
                      description: "Service owner's Slack channel.",
                      properties: {
                        contact: {
                          description: "Slack Channel.",
                          type: "string",
                        },
                        name: { description: "Contact Slack.", type: "string" },
                        type: {
                          description: "Contact type.",
                          enum: ["slack"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                    {
                      description: "Service owner's Microsoft Teams.",
                      properties: {
                        contact: {
                          description: "Contact value.",
                          type: "string",
                        },
                        name: {
                          description: "Contact Microsoft Teams.",
                          type: "string",
                        },
                        type: {
                          description: "Contact type.",
                          enum: ["microsoft-teams"],
                          type: "string",
                        },
                      },
                      required: ["type", "contact"],
                      type: "object",
                    },
                  ],
                },
                type: "array",
              },
              "dd-service": {
                description: "Unique identifier of the service.",
                type: "string",
              },
              "dd-team": {
                description: "Experimental feature.",
                type: "string",
              },
              docs: {
                description: "A list of documentation related to the services.",
                items: {
                  description: "Service documents.",
                  properties: {
                    name: { description: "Document name.", type: "string" },
                    provider: {
                      description: "Document provider.",
                      type: "string",
                    },
                    url: { description: "Document URL.", type: "string" },
                  },
                  required: ["name", "url"],
                  type: "object",
                },
                type: "array",
              },
              extensions: {
                additionalProperties: {},
                description: "Extensions to V2 schema.",
                type: "object",
              },
              integrations: {
                description: "Third party integrations that Datadog supports.",
                properties: {
                  opsgenie: {
                    description: "Opsgenie integration for the service.",
                    properties: {
                      region: {
                        description: "Opsgenie instance region.",
                        enum: ["US", "EU"],
                        type: "string",
                      },
                      "service-url": {
                        description: "Opsgenie service url.",
                        type: "string",
                      },
                    },
                    required: ["service-url"],
                    type: "object",
                  },
                  pagerduty: {
                    description: "PagerDuty service URL for the service.",
                    type: "string",
                  },
                },
                type: "object",
              },
              links: {
                description: "A list of links related to the services.",
                items: {
                  description: "Service's external links.",
                  properties: {
                    name: { description: "Link name.", type: "string" },
                    type: {
                      description: "Link type.",
                      enum: [
                        "doc",
                        "wiki",
                        "runbook",
                        "url",
                        "repo",
                        "dashboard",
                        "oncall",
                        "code",
                        "link",
                      ],
                      type: "string",
                    },
                    url: { description: "Link URL.", type: "string" },
                  },
                  required: ["name", "type", "url"],
                  type: "object",
                },
                type: "array",
              },
              repos: {
                description:
                  "A list of code repositories related to the services.",
                items: {
                  description: "Service code repositories.",
                  properties: {
                    name: { description: "Repository name.", type: "string" },
                    provider: {
                      description: "Repository provider.",
                      type: "string",
                    },
                    url: { description: "Repository URL.", type: "string" },
                  },
                  required: ["name", "url"],
                  type: "object",
                },
                type: "array",
              },
              "schema-version": {
                default: "v2",
                description: "Schema version being used.",
                enum: ["v2"],
                type: "string",
              },
              tags: {
                description: "A set of custom tags.",
                items: {
                  description: "A custom tag string in `key:value` format.",
                  type: "string",
                },
                type: "array",
              },
              team: {
                description: "Team that owns the service.",
                type: "string",
              },
            },
            required: ["schema-version", "dd-service"],
            type: "object",
          },
          {
            description: "Service Definition in raw JSON/YAML representation.",
            type: "string",
          },
        ],
      },
    },
  },
  {
    id: "GetServiceDefinition",
    method: "GET",
    path: "/api/v2/services/definitions/{service_name}",
    summary: "Get a single service definition",
    parameters: [
      {
        name: "service_name",
        in: "path",
        required: true,
        schema: { description: "The name of the service.", type: "string" },
      },
      {
        name: "schema_version",
        in: "query",
        required: false,
        schema: {
          description: "Schema versions",
          enum: ["v1", "v2", "v2.1", "v2.2"],
          type: "string",
        },
      },
    ],
  },
  {
    id: "DeleteServiceDefinition",
    method: "DELETE",
    path: "/api/v2/services/definitions/{service_name}",
    summary: "Delete a single service definition",
    parameters: [
      {
        name: "service_name",
        in: "path",
        required: true,
        schema: { description: "The name of the service.", type: "string" },
      },
    ],
  },
  {
    id: "CreateSLOReportJob",
    method: "POST",
    path: "/api/v2/slo/report",
    summary: "Create a new SLO report",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "The SLO report request body.",
        properties: {
          data: {
            description: "The data portion of the SLO report request.",
            properties: {
              attributes: {
                description:
                  "The attributes portion of the SLO report request.",
                properties: {
                  from_ts: {
                    description:
                      "The `from` timestamp for the report in epoch seconds.",
                    format: "int64",
                    type: "integer",
                  },
                  interval: {
                    description:
                      "The frequency at which report data is to be generated.",
                    enum: ["daily", "weekly", "monthly"],
                    type: "string",
                  },
                  query: {
                    description: "The query string used to filter SLO results.",
                    type: "string",
                  },
                  timezone: {
                    description:
                      "The timezone used to determine the start and end of each interval.",
                    type: "string",
                  },
                  to_ts: {
                    description:
                      "The `to` timestamp for the report in epoch seconds.",
                    format: "int64",
                    type: "integer",
                  },
                },
                required: ["query", "from_ts", "to_ts"],
                type: "object",
              },
            },
            required: ["attributes"],
            type: "object",
          },
        },
        required: ["data"],
        type: "object",
      },
    },
  },
  {
    id: "GetSLOReport",
    method: "GET",
    path: "/api/v2/slo/report/{report_id}/download",
    summary: "Get SLO report",
    parameters: [
      {
        name: "report_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the report job.", type: "string" },
      },
    ],
  },
  {
    id: "GetSLOReportJobStatus",
    method: "GET",
    path: "/api/v2/slo/report/{report_id}/status",
    summary: "Get SLO report status",
    parameters: [
      {
        name: "report_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the report job.", type: "string" },
      },
    ],
  },
  {
    id: "GetSloStatus",
    method: "GET",
    path: "/api/v2/slo/{slo_id}/status",
    summary: "Get SLO status",
    parameters: [
      {
        name: "slo_id",
        in: "path",
        required: true,
        schema: { description: "The ID of the SLO.", type: "string" },
      },
      {
        name: "from_ts",
        in: "query",
        required: true,
        schema: {
          description:
            "The starting timestamp for the SLO status query in epoch seconds.",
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
            "The ending timestamp for the SLO status query in epoch seconds.",
          format: "int64",
          type: "integer",
        },
      },
      {
        name: "disable_corrections",
        in: "query",
        required: false,
        schema: {
          default: false,
          description:
            "Whether to exclude correction windows from the SLO status calculation.",
          type: "boolean",
        },
      },
    ],
  },
  {
    id: "AggregateSpans",
    method: "POST",
    path: "/api/v2/spans/analytics/aggregate",
    summary: "Aggregate spans",
    parameters: [],
    body: {
      required: true,
      schema: {
        description:
          "The object sent with the request to retrieve a list of aggregated spans from your organization.",
        properties: {
          data: {
            description: "The object containing the query content.",
            properties: {
              attributes: {
                description: "The object containing all the query parameters.",
                properties: {
                  compute: {
                    description:
                      "The list of metrics or timeseries to compute for the retrieved buckets.",
                    items: {
                      description:
                        "A compute rule to compute metrics or timeseries.",
                      properties: {
                        aggregation: {
                          description: "An aggregation function.",
                          enum: [
                            "count",
                            "cardinality",
                            "pc75",
                            "pc90",
                            "pc95",
                            "pc98",
                            "pc99",
                            "sum",
                            "min",
                            "max",
                            "avg",
                            "median",
                          ],
                          type: "string",
                        },
                        interval: {
                          description:
                            "The time buckets' size (only used for type=timeseries)",
                          type: "string",
                        },
                        metric: {
                          description: "The metric to use.",
                          type: "string",
                        },
                        type: {
                          default: "total",
                          description: "The type of compute.",
                          enum: ["timeseries", "total"],
                          type: "string",
                        },
                      },
                      required: ["aggregation"],
                      type: "object",
                    },
                    type: "array",
                  },
                  filter: {
                    description: "The search and filter query settings.",
                    properties: {
                      from: {
                        default: "now-15m",
                        description:
                          "The minimum time for the requested spans, supports date-time ISO8601, date math, and regular timestamps (milliseconds).",
                        type: "string",
                      },
                      query: {
                        default: "*",
                        description: "The search query, following the",
                        type: "string",
                      },
                      to: {
                        default: "now",
                        description:
                          "The maximum time for the requested spans, supports date-time ISO8601, date math, and regular timestamps (milliseconds).",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  group_by: {
                    description: "The rules for the group by.",
                    items: {
                      description: "A group by rule.",
                      properties: {
                        facet: {
                          description:
                            "The name of the facet to use (required).",
                          type: "string",
                        },
                        histogram: {
                          description:
                            "Used to perform a histogram computation (only for measure facets).",
                          properties: {
                            interval: {
                              description:
                                "The bin size of the histogram buckets.",
                              format: "double",
                              type: "number",
                            },
                            max: {
                              description:
                                "The maximum value for the measure used in the histogram",
                              format: "double",
                              type: "number",
                            },
                            min: {
                              description:
                                "The minimum value for the measure used in the histogram",
                              format: "double",
                              type: "number",
                            },
                          },
                          required: ["interval", "min", "max"],
                          type: "object",
                        },
                        limit: {
                          default: 10,
                          description:
                            "The maximum buckets to return for this group by.",
                          format: "int64",
                          type: "integer",
                        },
                        missing: {
                          description:
                            "The value to use for spans that don't have the facet used to group by.",
                          oneOf: [{}, {}],
                        },
                        sort: {
                          description: "A sort rule.",
                          properties: {
                            aggregation: {},
                            metric: {
                              description:
                                "The metric to sort by (only used for `type=measure`).",
                              type: "string",
                            },
                            order: {},
                            type: {},
                          },
                          type: "object",
                        },
                        total: {
                          default: false,
                          description:
                            "A resulting object to put the given computes in over all the matching records.",
                          oneOf: [{}, {}, {}],
                        },
                      },
                      required: ["facet"],
                      type: "object",
                    },
                    type: "array",
                  },
                  options: {
                    description:
                      "Global query options that are used during the query.",
                    properties: {
                      timeOffset: {
                        description:
                          "The time offset (in seconds) to apply to the query.",
                        format: "int64",
                        type: "integer",
                      },
                      timezone: {
                        default: "UTC",
                        description:
                          "The timezone can be specified as GMT, UTC, an offset from UTC (like UTC+1), or as a Timezone Database identifier (like America/New_York).",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                },
                type: "object",
              },
              type: {
                default: "aggregate_request",
                description: "The type of resource.",
                enum: ["aggregate_request"],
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
    id: "ListSpansGet",
    method: "GET",
    path: "/api/v2/spans/events",
    summary: "Get a list of spans",
    parameters: [
      {
        name: "filter[query]",
        in: "query",
        required: false,
        schema: {
          description: "The search query, following the",
          type: "string",
        },
      },
      {
        name: "filter[from]",
        in: "query",
        required: false,
        schema: {
          description: "Minimum timestamp for requested spans.",
          type: "string",
        },
      },
      {
        name: "filter[to]",
        in: "query",
        required: false,
        schema: {
          description: "Maximum timestamp for requested spans.",
          type: "string",
        },
      },
      {
        name: "sort",
        in: "query",
        required: false,
        schema: {
          description: "Sort parameters when querying spans.",
          enum: ["timestamp", "-timestamp"],
          type: "string",
        },
      },
      {
        name: "page[cursor]",
        in: "query",
        required: false,
        schema: {
          description:
            "List following results with a cursor provided in the previous query.",
          type: "string",
        },
      },
      {
        name: "page[limit]",
        in: "query",
        required: false,
        schema: {
          default: 10,
          description: "Maximum number of spans in the response.",
          format: "int32",
          maximum: 1000,
          type: "integer",
        },
      },
    ],
  },
  {
    id: "ListSpans",
    method: "POST",
    path: "/api/v2/spans/events/search",
    summary: "Search spans",
    parameters: [],
    body: {
      required: true,
      schema: {
        description: "The request for a spans list.",
        properties: {
          data: {
            description: "The object containing the query content.",
            properties: {
              attributes: {
                description: "The object containing all the query parameters.",
                properties: {
                  filter: {
                    description: "The search and filter query settings.",
                    properties: {
                      from: {
                        default: "now-15m",
                        description:
                          "The minimum time for the requested spans, supports date-time ISO8601, date math, and regular timestamps (milliseconds).",
                        type: "string",
                      },
                      query: {
                        default: "*",
                        description: "The search query, following the",
                        type: "string",
                      },
                      to: {
                        default: "now",
                        description:
                          "The maximum time for the requested spans, supports date-time ISO8601, date math, and regular timestamps (milliseconds).",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  options: {
                    description:
                      "Global query options that are used during the query.",
                    properties: {
                      timeOffset: {
                        description:
                          "The time offset (in seconds) to apply to the query.",
                        format: "int64",
                        type: "integer",
                      },
                      timezone: {
                        default: "UTC",
                        description:
                          "The timezone can be specified as GMT, UTC, an offset from UTC (like UTC+1), or as a Timezone Database identifier (like America/New_York).",
                        type: "string",
                      },
                    },
                    type: "object",
                  },
                  page: {
                    description: "Paging attributes for listing spans.",
                    properties: {
                      cursor: {
                        description:
                          "List following results with a cursor provided in the previous query.",
                        type: "string",
                      },
                      limit: {
                        default: 10,
                        description: "Maximum number of spans in the response.",
                        format: "int32",
                        maximum: 1000,
                        type: "integer",
                      },
                    },
                    type: "object",
                  },
                  sort: {
                    description: "Sort parameters when querying spans.",
                    enum: ["timestamp", "-timestamp"],
                    type: "string",
                  },
                },
                type: "object",
              },
              type: {
                default: "search_request",
                description: "The type of resource.",
                enum: ["search_request"],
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
];
