import type { IncomingTask } from "@agentjam/sdk";
import type { CatalogEntry, CatalogSource } from "../catalog/types.js";
import { constructAuthHeaders, withToken } from "../tokens/utils.js";
import { BODY_FIELD } from "./constants.js";
import type {
  AnyOfApiSource,
  ApiEndpoint,
  ApiFilter,
  ApiOperation,
  ApiSender,
  ApiSource,
  FetchApiSource,
  TaggedOperation,
  TokenApiSource,
} from "./types.js";
import {
  compareOperations,
  constructRequestInit,
  constructRequestUrl,
  isAnyOfApiSource,
  isDestructive,
  isDiscoveryDocument,
  isFetchApiSource,
  isKept,
  isOpenApiDocument,
  listDiscoveryOperations,
  listOpenApiOperations,
  readResponse,
  renamePath,
  toCanonicalOperation,
  toEntryInputSchema,
} from "./utils.js";

class Services {
  public source(api: ApiSource): CatalogSource {
    if (isAnyOfApiSource(api)) return this.anyOfSource(api);

    const offered = this.listOffered(api.name, api);

    return {
      name: api.name,
      kind: "api",
      ...(offered.some(isDestructive) && { destructive: true }),
      entries: (task) => {
        const send = isFetchApiSource(api)
          ? this.constructFetchSender(api, task)
          : this.constructTokenSender(api, task);

        return offered.map((operation) => this.constructEntry(operation, send));
      },
    };
  }

  public listOperations(
    document: unknown,
    filter: ApiFilter = {},
  ): ApiOperation[] {
    return this.readOperations(document)
      .map((tagged) => renamePath(tagged, filter.renames ?? []))
      .filter((tagged) => isKept(tagged, filter))
      .map(({ operation }) => toCanonicalOperation(operation))
      .toSorted(compareOperations);
  }

  private anyOfSource({
    name,
    connection,
    endpoints,
  }: AnyOfApiSource): CatalogSource {
    const offered = new Map(
      Object.entries(endpoints).flatMap(([option, endpoint]) =>
        endpoint === undefined
          ? []
          : [[option, this.listOffered(name, endpoint)] as const],
      ),
    );

    return {
      name,
      kind: "api",
      requiresAccount: true,
      ...([...offered.values()].flat().some(isDestructive) && {
        destructive: true,
      }),
      entries: async (task) => {
        const { option } = await task.credentials(connection);
        const endpoint = endpoints[option];

        if (endpoint === undefined) return [];

        const send = this.constructTokenSender(
          { ...endpoint, name, connection },
          task,
        );

        return (offered.get(option) ?? []).map((operation) =>
          this.constructEntry(operation, send),
        );
      },
    };
  }

  private listOffered(
    name: string,
    { operations, exclude }: Pick<ApiEndpoint, "operations" | "exclude">,
  ) {
    const excluded = new Set(exclude);
    const offered = operations.filter(({ id }) => !excluded.has(id));
    const ids = offered.map(({ id }) => id);

    if (new Set(ids).size !== ids.length) {
      throw new Error(`${name}'s operations need unique IDs`);
    }

    const clashing = offered.filter(({ parameters }) =>
      parameters.some((parameter) => parameter.name === BODY_FIELD),
    );

    if (clashing.length > 0) {
      throw new Error(
        `${clashing.map(({ id }) => id).join(", ")} take a parameter named ${BODY_FIELD}, which names the body`,
      );
    }

    return offered;
  }

  private readOperations(document: unknown): TaggedOperation[] {
    if (isOpenApiDocument(document)) return listOpenApiOperations(document);

    if (isDiscoveryDocument(document)) return listDiscoveryOperations(document);

    throw new Error(
      "The document is neither an OpenAPI 3 document nor a discovery document",
    );
  }

  private constructTokenSender(
    api: TokenApiSource,
    task: IncomingTask,
  ): ApiSender {
    return (operation, input, { signal, renderImage }) =>
      withToken(task, api, async (token) => {
        const headers = {
          ...api.headers,
          ...constructAuthHeaders(token, api.auth),
        };

        const response = await fetch(
          constructRequestUrl(api.baseUrl, operation, input),
          constructRequestInit(operation, input, headers, signal),
        );

        return readResponse(response, renderImage);
      });
  }

  private constructFetchSender(
    api: FetchApiSource,
    task: IncomingTask,
  ): ApiSender {
    const send = api.fetch(task);

    return async (operation, input, { signal, renderImage }) => {
      const response = await send(
        constructRequestUrl(await api.baseUrl(task), operation, input),
        constructRequestInit(operation, input, api.headers ?? {}, signal),
      );

      return readResponse(response, renderImage);
    };
  }

  private constructEntry(
    operation: ApiOperation,
    send: ApiSender,
  ): CatalogEntry {
    const { id, summary, description } = operation;

    return {
      name: id,
      summary,
      ...(description && { description }),
      inputSchema: toEntryInputSchema(operation),
      ...(isDestructive(operation) && { destructive: true }),
      execute: (input, options) => send(operation, input, options),
    };
  }
}

export const ApiServices = new Services();
