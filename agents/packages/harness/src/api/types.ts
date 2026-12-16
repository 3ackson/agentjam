import type { AnyOfConnection, IncomingTask, JsonSchema } from "@agentjam/sdk";
import type { CatalogExecuteOptions } from "../catalog/types.js";
import type { ToolInput } from "../requester/types.js";
import type { TokenAuth, TokenSource } from "../tokens/types.js";

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiParameterLocation = "path" | "query";

/** A parameter of an operation, which the operation's catalog entry takes under the same name. */
export interface ApiParameter {
  name: string;
  in: ApiParameterLocation;
  required: boolean;
  schema: JsonSchema;
}

/** The JSON body an operation takes, which its catalog entry takes as `body`. */
export interface ApiBody {
  required: boolean;
  schema: JsonSchema;
}

/** An operation of an HTTP API, as the operations generator writes it from the API's OpenAPI or discovery document. */
export interface ApiOperation {
  id: string;
  method: ApiMethod;
  /** The operation's path under its API's base URL, with each path parameter as `{name}`. */
  path: string;
  summary: string;
  description?: string;
  parameters: ApiParameter[];
  body?: ApiBody;
}

/** The operations an API source offers, and the URL every one of their paths is under. */
export interface ApiEndpoint {
  /** No call's input can lead a request out of it. */
  baseUrl: string;
  operations: ApiOperation[];
  /** The IDs of operations the catalog never offers. */
  exclude?: string[];
  /** Headers every call sends beside its credential, such as the API version it speaks. */
  headers?: Record<string, string>;
  /** How the token is sent, `Authorization: Bearer <token>` unless set. */
  auth?: TokenAuth;
}

/** An HTTP API whose operations a catalog offers, each called with the token of the requester's account. */
export interface TokenApiSource extends ApiEndpoint, TokenSource {
  /** Unique among a loop's sources, and the prefix of its entries' names. */
  name: string;
}

/** An HTTP API per option of an any-of connection, offering those of the option the requester's account is of. */
export interface AnyOfApiSource<Option extends string = string> {
  name: string;
  connection: AnyOfConnection<Option>;
  /** An option without one offers no operations. */
  endpoints: Partial<Record<Option, ApiEndpoint>>;
}

/** Sends a request for a task, adding its credential itself, such as `task.connectionFetch(connection)` does. */
export type ApiFetch = (url: URL, init: RequestInit) => Promise<Response>;

/** An HTTP API whose requests go through a task's fetch rather than with a token, such as a secret connection's. */
export interface FetchApiSource extends Omit<ApiEndpoint, "baseUrl" | "auth"> {
  name: string;
  /** Read per task, such as from a secret connection's config, and no call's input can lead a request out of it. */
  baseUrl: (task: IncomingTask) => string | Promise<string>;
  fetch: (task: IncomingTask) => ApiFetch;
}

export type ApiSource = TokenApiSource | AnyOfApiSource | FetchApiSource;

/** Sends one call of an operation, resolving with what the API answers. */
export type ApiSender = (
  operation: ApiOperation,
  input: ToolInput,
  options: CatalogExecuteOptions,
) => Promise<unknown>;

/** Rewrites a path starting with `from`, up to a `/` or the path's end, to start with `to` instead. */
export interface ApiPathRename {
  from: string;
  to: string;
}

/** Which of an API document's operations the generator keeps: those matching every list given, by any of its items. */
export interface ApiFilter {
  /** Applied first, by the first that matches, dropping the path parameters a renamed path no longer has. */
  renames?: ApiPathRename[];
  /** Tags of OpenAPI operations, or resources of discovery methods such as `users.messages`. */
  tags?: string[];
  /** Prefixes of operations' paths. */
  paths?: string[];
  operations?: string[];
  exclude?: string[];
  /** Drops the operations whose path contains any of these. */
  excludePaths?: string[];
}

/** An OpenAPI 3 document, as far as the generator reads it. */
export interface OpenApiDocument {
  openapi: string;
  paths: Record<string, OpenApiPathItem | undefined>;
  components?: {
    schemas?: Record<string, JsonSchema>;
    parameters?: Record<string, OpenApiParameter>;
    requestBodies?: Record<string, OpenApiRequestBody>;
  };
}

export type OpenApiPathItem = Partial<
  Record<Lowercase<ApiMethod>, OpenApiOperation>
> & {
  parameters?: (OpenApiParameter | OpenApiReference)[];
};

export interface OpenApiOperation {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: (OpenApiParameter | OpenApiReference)[];
  requestBody?: OpenApiRequestBody | OpenApiReference;
}

export interface OpenApiParameter {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
  schema?: JsonSchema;
}

export interface OpenApiRequestBody {
  required?: boolean;
  content?: Record<string, { schema?: JsonSchema }>;
}

export interface OpenApiReference {
  $ref: string;
}

/** A Google API discovery document, as far as the generator reads it. */
export interface DiscoveryDocument {
  discoveryVersion: string;
  resources?: Record<string, DiscoveryResource>;
  schemas?: Record<string, JsonSchema>;
}

export interface DiscoveryResource {
  methods?: Record<string, DiscoveryMethod>;
  resources?: Record<string, DiscoveryResource>;
}

export interface DiscoveryMethod {
  id: string;
  path: string;
  httpMethod: string;
  description?: string;
  parameters?: Record<string, DiscoveryParameter>;
  request?: { $ref?: string };
}

export interface DiscoveryParameter extends JsonSchema {
  location?: string;
  required?: boolean;
  repeated?: boolean;
}

/** An operation read from an API document, with the tags or resource the generator filters it by. */
export interface TaggedOperation {
  operation: ApiOperation;
  tags: string[];
}

/** A discovery method with the resource it belongs to, such as `users.messages`. */
export interface DiscoveredMethod {
  resource: string;
  method: DiscoveryMethod;
}
