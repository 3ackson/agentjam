import { truncate } from "@agentjam/lib-utils";
import type { JsonSchema } from "@agentjam/sdk";
import type { ImageRenderer } from "../catalog/types.js";
import { parseJson, toSummary } from "../catalog/utils.js";
import type { ToolInput } from "../requester/types.js";
import { isToolInput } from "../requester/utils.js";
import {
  API_METHODS,
  BODY_FIELD,
  DROPPED_SCHEMA_KEYS,
  JSON_CONTENT_TYPE,
  MAX_ERROR_CHARS,
  MAX_REFERENCE_DEPTH,
} from "./constants.js";
import type {
  AnyOfApiSource,
  ApiFilter,
  ApiMethod,
  ApiOperation,
  ApiParameter,
  ApiParameterLocation,
  ApiPathRename,
  ApiSource,
  DiscoveredMethod,
  DiscoveryDocument,
  DiscoveryMethod,
  DiscoveryResource,
  FetchApiSource,
  OpenApiDocument,
  OpenApiOperation,
  OpenApiParameter,
  OpenApiPathItem,
  OpenApiReference,
  OpenApiRequestBody,
  TaggedOperation,
} from "./types.js";

type ReferenceResolver = (reference: string) => unknown;

const toText = (value: unknown) =>
  typeof value === "string" ? value : JSON.stringify(value);

const isApiMethod = (method: string): method is ApiMethod =>
  API_METHODS.some((known) => known === method);

const isParameterLocation = (
  location: unknown,
): location is ApiParameterLocation =>
  location === "path" || location === "query";

const isReference = (value: unknown): value is OpenApiReference =>
  isToolInput(value) && typeof value.$ref === "string";

export const toEntryInputSchema = ({
  parameters,
  body,
}: ApiOperation): JsonSchema => ({
  type: "object",
  properties: {
    ...Object.fromEntries(parameters.map(({ name, schema }) => [name, schema])),
    ...(body && { [BODY_FIELD]: body.schema }),
  },
  required: [
    ...parameters.filter(({ required }) => required).map(({ name }) => name),
    ...(body?.required ? [BODY_FIELD] : []),
  ],
  additionalProperties: false,
});

const encodePathValue = (name: string, value: unknown) => {
  if (value === undefined || value === null) {
    throw new Error(`${name} is missing from the input`);
  }

  const text = toText(value);

  if (text === "." || text === "..") {
    throw new Error(`${name} can't be ${text}`);
  }

  return encodeURIComponent(text);
};

const toQueryValues = (value: unknown): string[] => {
  if (value === undefined || value === null) return [];

  return Array.isArray(value) ? value.map(toText) : [toText(value)];
};

const isUnderPath = (pathname: string, basePath: string) =>
  pathname === basePath || pathname.startsWith(`${basePath}/`);

export const constructRequestUrl = (
  baseUrl: string,
  { path, parameters }: ApiOperation,
  input: ToolInput,
) => {
  const base = new URL(baseUrl);
  const basePath = base.pathname.replace(/\/+$/, "");

  const filledPath = path.replace(/\{([^}]+)\}/g, (_, name: string) =>
    encodePathValue(name, input[name]),
  );

  const url = new URL(
    `${basePath}${filledPath.startsWith("/") ? "" : "/"}${filledPath}`,
    base.origin,
  );

  for (const { name } of parameters.filter(
    (parameter) => parameter.in === "query",
  )) {
    for (const value of toQueryValues(input[name])) {
      url.searchParams.append(name, value);
    }
  }

  // INVARIANT: every request stays on the base URL's host and under its path, whatever the input holds.
  if (url.origin !== base.origin || !isUnderPath(url.pathname, basePath)) {
    throw new Error(`The input leads the request out of ${baseUrl}`);
  }

  return url;
};

export const constructRequestInit = (
  { method }: ApiOperation,
  input: ToolInput,
  headers: Record<string, string>,
  signal: AbortSignal,
): RequestInit => {
  const body = input[BODY_FIELD];

  return {
    method,
    headers: {
      accept: "application/json",
      ...(body !== undefined && { "content-type": "application/json" }),
      ...headers,
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
    // WARNING: following a redirect could send the credential off the base URL, so one comes back as an error.
    redirect: "manual",
    signal,
  };
};

export const isDestructive = ({ method }: ApiOperation) => method === "DELETE";

export const isAnyOfApiSource = (api: ApiSource): api is AnyOfApiSource =>
  "endpoints" in api;

export const isFetchApiSource = (api: ApiSource): api is FetchApiSource =>
  "fetch" in api;

export const readResponse = async (
  response: Response,
  renderImage: ImageRenderer,
): Promise<unknown> => {
  const mimeType = response.headers.get("content-type")?.split(";")[0]?.trim();

  if (response.ok && mimeType?.startsWith("image/")) {
    const data = new Uint8Array(await response.arrayBuffer());

    return renderImage({ data, mimeType });
  }

  const text = await response.text();

  if (!response.ok) {
    throw new Error(
      `${response.status} ${response.statusText}: ${truncate(text, MAX_ERROR_CHARS)}`,
    );
  }

  if (text === "") return { status: response.status };

  return parseJson(text) ?? text;
};

const compactValue = (
  key: string,
  value: unknown,
  resolve: ReferenceResolver,
  seen: string[],
): unknown => {
  switch (key) {
    case "properties":
      return isToolInput(value)
        ? Object.fromEntries(
            Object.entries(value).flatMap(([name, property]) =>
              isWriteable(property, resolve)
                ? [[name, compactSchema(property, resolve, seen)]]
                : [],
            ),
          )
        : value;

    case "items":
    case "additionalProperties":
    case "not":
      return isToolInput(value) ? compactSchema(value, resolve, seen) : value;

    case "allOf":
    case "anyOf":
    case "oneOf":
      return Array.isArray(value)
        ? value.map((schema) => compactSchema(schema, resolve, seen))
        : value;

    case "description":
      return typeof value === "string" ? toSummary(value) : value;

    default:
      return value;
  }
};

const isWriteable = (schema: unknown, resolve: ReferenceResolver) => {
  const resolved = isReference(schema) ? resolve(schema.$ref) : schema;

  return !isToolInput(resolved) || resolved.readOnly !== true;
};

/**
 * Compacts an API document's schema into what a call's input needs, dereferencing it and dropping examples,
 * read-only properties and everything else a model doesn't need to write a valid value.
 *
 * WARNING: a reference that recurs, or sits deeper than `MAX_REFERENCE_DEPTH`, becomes the empty schema, which
 * takes any value, so a cyclic schema stays finite at the cost of not checking its deepest values.
 *
 * @param schema The schema as the document holds it.
 * @param resolve Looks up what a `$ref` points at in the document.
 * @param seen The references followed to reach this schema.
 * @return The compacted schema, without a `$ref` anywhere in it.
 */
export const compactSchema = (
  schema: unknown,
  resolve: ReferenceResolver,
  seen: string[] = [],
): JsonSchema => {
  if (!isToolInput(schema) || Array.isArray(schema)) return {};

  if (isReference(schema)) {
    const reference = schema.$ref;

    if (seen.includes(reference) || seen.length >= MAX_REFERENCE_DEPTH) {
      return {};
    }

    return compactSchema(resolve(reference), resolve, [...seen, reference]);
  }

  const { properties } = schema;

  const writeable = isToolInput(properties)
    ? Object.entries(properties)
        .filter(([, property]) => isWriteable(property, resolve))
        .map(([name]) => name)
    : undefined;

  return Object.fromEntries(
    Object.entries(schema).flatMap(([key, value]) => {
      if (DROPPED_SCHEMA_KEYS.has(key) || key.startsWith("x-")) return [];

      if (key === "type" && value === "any") return [];

      if (key === "required" && Array.isArray(value) && writeable) {
        return [
          [key, value.filter((name) => writeable.includes(toText(name)))],
        ];
      }

      return [[key, compactValue(key, value, resolve, seen)]];
    }),
  );
};

const resolvePointer = (document: unknown, reference: string) => {
  if (!reference.startsWith("#/")) {
    throw new Error(
      `Only references within the document are read, not ${reference}`,
    );
  }

  return reference
    .slice(2)
    .split("/")
    .map((key) => key.replaceAll("~1", "/").replaceAll("~0", "~"))
    .reduce<unknown>(
      (node, key) => (isToolInput(node) ? node[key] : undefined),
      document,
    );
};

const toOperationId = (method: ApiMethod, path: string) =>
  `${method.toLowerCase()}${path.replace(/[^\w]+/g, "_")}`.replace(/_+$/, "");

const toJsonBody = (
  requestBody: OpenApiRequestBody,
  resolve: ReferenceResolver,
) => {
  const content = Object.entries(requestBody.content ?? {}).find(([type]) =>
    JSON_CONTENT_TYPE.test(type),
  );

  return content === undefined
    ? undefined
    : {
        required: requestBody.required === true,
        schema: compactSchema(content[1].schema, resolve),
      };
};

const toOpenApiParameters = (
  listed: (OpenApiParameter | OpenApiReference)[],
  resolve: ReferenceResolver,
): ApiParameter[] => {
  const resolved = listed.map((parameter) =>
    isReference(parameter)
      ? (resolve(parameter.$ref) as OpenApiParameter)
      : parameter,
  );

  const byKey = new Map(
    resolved.map((parameter) => [
      `${parameter.in}:${parameter.name}`,
      parameter,
    ]),
  );

  return [...byKey.values()].flatMap(
    ({ name, in: location, required, description, schema }) =>
      isParameterLocation(location)
        ? [
            {
              name,
              in: location,
              required: location === "path" || required === true,
              schema: compactSchema(
                { ...schema, ...(description && { description }) },
                resolve,
              ),
            },
          ]
        : [],
  );
};

const toOpenApiOperation = (
  document: OpenApiDocument,
  path: string,
  method: ApiMethod,
  item: OpenApiPathItem,
  operation: OpenApiOperation,
): TaggedOperation | undefined => {
  const resolve: ReferenceResolver = (reference) =>
    resolvePointer(document, reference);

  const id = operation.operationId ?? toOperationId(method, path);

  const requestBody = isReference(operation.requestBody)
    ? (resolve(operation.requestBody.$ref) as OpenApiRequestBody)
    : operation.requestBody;

  const body = requestBody && toJsonBody(requestBody, resolve);

  if (requestBody !== undefined && body === undefined) return undefined;

  return {
    tags: operation.tags ?? [],
    operation: {
      id,
      method,
      path,
      summary: toSummary(operation.summary ?? operation.description ?? id),
      parameters: toOpenApiParameters(
        [...(item.parameters ?? []), ...(operation.parameters ?? [])],
        resolve,
      ),
      ...(body && { body }),
    },
  };
};

export const listOpenApiOperations = (document: OpenApiDocument) =>
  Object.entries(document.paths).flatMap(([path, item = {}]) =>
    API_METHODS.flatMap((method) => {
      const operation = item[method.toLowerCase() as Lowercase<ApiMethod>];

      const tagged =
        operation &&
        toOpenApiOperation(document, path, method, item, operation);

      return tagged === undefined ? [] : [tagged];
    }),
  );

const collectMethods = (
  resources: Record<string, DiscoveryResource> | undefined,
  prefix?: string,
): DiscoveredMethod[] =>
  Object.entries(resources ?? {}).flatMap(([name, resource]) => {
    const path = prefix === undefined ? name : `${prefix}.${name}`;

    return [
      ...Object.values(resource.methods ?? {}).map((method) => ({
        resource: path,
        method,
      })),
      ...collectMethods(resource.resources, path),
    ];
  });

const toDiscoveryParameters = (
  { parameters = {} }: DiscoveryMethod,
  resolve: ReferenceResolver,
): ApiParameter[] =>
  Object.entries(parameters)
    .toSorted(
      ([leftName, left], [rightName, right]) =>
        compareText(left.location ?? "", right.location ?? "") ||
        compareText(leftName, rightName),
    )
    .flatMap(([name, { location, required, repeated, ...schema }]) =>
      isParameterLocation(location)
        ? [
            {
              name,
              in: location,
              required: location === "path" || required === true,
              schema: compactSchema(
                repeated
                  ? {
                      type: "array",
                      items: schema,
                      description: schema.description,
                    }
                  : schema,
                resolve,
              ),
            },
          ]
        : [],
    );

const toDiscoveryOperation = (
  { resource, method }: DiscoveredMethod,
  resolve: ReferenceResolver,
): TaggedOperation | undefined => {
  const httpMethod = method.httpMethod.toUpperCase();

  if (!isApiMethod(httpMethod)) return undefined;

  return {
    tags: [resource],
    operation: {
      id: method.id,
      method: httpMethod,
      path: `/${method.path.replace(/\{\+([^}]+)\}/g, "{$1}")}`,
      summary: toSummary(method.description ?? method.id),
      parameters: toDiscoveryParameters(method, resolve),
      ...(isReference(method.request) && {
        body: {
          required: true,
          schema: compactSchema(method.request, resolve),
        },
      }),
    },
  };
};

export const listDiscoveryOperations = (document: DiscoveryDocument) => {
  const resolve: ReferenceResolver = (reference) =>
    document.schemas?.[reference];

  return collectMethods(document.resources).flatMap((method) => {
    const tagged = toDiscoveryOperation(method, resolve);

    return tagged === undefined ? [] : [tagged];
  });
};

const compareText = (left: string, right: string) =>
  left < right ? -1 : Number(left > right);

export const compareOperations = (left: ApiOperation, right: ApiOperation) =>
  compareText(left.path, right.path) ||
  API_METHODS.indexOf(left.method) - API_METHODS.indexOf(right.method) ||
  compareText(left.id, right.id);

const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortKeys);

  if (!isToolInput(value)) return value;

  return Object.fromEntries(
    Object.keys(value)
      .toSorted(compareText)
      .map((key) => [key, sortKeys(value[key])]),
  );
};

export const toCanonicalOperation = (operation: ApiOperation): ApiOperation => {
  const { parameters, body } = operation;

  return {
    ...operation,
    parameters: parameters.map((parameter) => ({
      ...parameter,
      schema: sortKeys(parameter.schema) as JsonSchema,
    })),
    ...(body && {
      body: { ...body, schema: sortKeys(body.schema) as JsonSchema },
    }),
  };
};

export const isOpenApiDocument = (
  document: unknown,
): document is OpenApiDocument =>
  isToolInput(document) &&
  typeof document.openapi === "string" &&
  isToolInput(document.paths);

export const isDiscoveryDocument = (
  document: unknown,
): document is DiscoveryDocument =>
  isToolInput(document) && typeof document.discoveryVersion === "string";

export const isKept = (
  { operation, tags }: TaggedOperation,
  filter: ApiFilter,
) =>
  (filter.tags === undefined ||
    tags.some((tag) => filter.tags?.includes(tag))) &&
  (filter.paths === undefined ||
    filter.paths.some((prefix) => operation.path.startsWith(prefix))) &&
  (filter.operations === undefined ||
    filter.operations.includes(operation.id)) &&
  !(filter.exclude ?? []).includes(operation.id) &&
  !(filter.excludePaths ?? []).some((part) => operation.path.includes(part));

const isRenamed = (path: string, { from }: ApiPathRename) =>
  path.startsWith(from) && /^(\/|$)/.test(path.slice(from.length));

export const renamePath = (
  tagged: TaggedOperation,
  renames: ApiPathRename[],
): TaggedOperation => {
  const { operation } = tagged;

  const rename = renames.find((candidate) =>
    isRenamed(operation.path, candidate),
  );

  if (rename === undefined) return tagged;

  const path = rename.to + operation.path.slice(rename.from.length);

  const parameters = operation.parameters.filter(
    ({ name, in: location }) =>
      location !== "path" || path.includes(`{${name}}`),
  );

  return { ...tagged, operation: { ...operation, path, parameters } };
};
