import { anyOfConnections, oauthConnection } from "@agentjam/sdk";
import { readFile } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { ApiServices } from "../src/api/services.js";
import type { ApiOperation, TokenApiSource } from "../src/api/types.js";
import { CatalogServices } from "../src/catalog/services.js";
import type { CatalogFiles, CatalogTools } from "../src/catalog/types.js";
import { executeTool, FAKE_JPEG, fakeFiles, loopTask } from "./fakes.js";
import type { RecordedRequest } from "./types.js";

const TOKEN = "api-token-93c1";

const connection = oauthConnection({
  provider: "notes",
  scopes: ["notes"],
  clientId: "client-id",
  clientSecret: "client-secret",
  redirectUri: "https://reader.test/oauth/callback",
  endpoints: {
    authorize: "https://notes.test/authorize",
    token: "https://notes.test/token",
  },
});

const constructMailConnection = (provider: string) =>
  oauthConnection({
    provider,
    scopes: ["mail"],
    clientId: "client-id",
    clientSecret: "client-secret",
    redirectUri: `https://reader.test/oauth/${provider}/callback`,
    endpoints: {
      authorize: `https://${provider}.test/authorize`,
      token: `https://${provider}.test/token`,
    },
  });

const emailConnection = anyOfConnections({
  provider: "email",
  label: "email account",
  options: {
    gmail: { connection: constructMailConnection("gmail"), label: "Gmail" },
    outlook: {
      connection: constructMailConnection("outlook"),
      label: "Outlook",
    },
  },
});

const readFixture = async (name: string): Promise<unknown> =>
  JSON.parse(
    await readFile(new URL(`./fixtures/${name}`, import.meta.url), "utf8"),
  );

const reverseKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(reverseKeys);

  if (typeof value !== "object" || value === null) return value;

  return Object.fromEntries(
    Object.entries(value)
      .toReversed()
      .map(([key, held]) => [key, reverseKeys(held)]),
  );
};

const folderId = {
  name: "folderId",
  in: "path",
  required: true,
  schema: { type: "string", description: "The folder's ID" },
} as const;

const noteBody = {
  type: "object",
  required: ["title"],
  properties: {
    title: { type: "string", description: "The note's title." },
    folder: {
      type: "object",
      properties: { name: { type: "string" }, parent: {} },
    },
  },
};

const notesOperations: ApiOperation[] = [
  {
    id: "listNotes",
    method: "GET",
    path: "/folders/{folderId}/notes",
    summary: "Lists a folder's notes.",
    parameters: [
      folderId,
      {
        name: "label",
        in: "query",
        required: false,
        schema: {
          type: "array",
          items: { type: "string" },
          description: "Only notes with these labels",
        },
      },
    ],
  },
  {
    id: "createNote",
    method: "POST",
    path: "/folders/{folderId}/notes",
    summary: "Creates a note in a folder.",
    parameters: [folderId],
    body: { required: true, schema: noteBody },
  },
  {
    id: "deleteNote",
    method: "DELETE",
    path: "/folders/{folderId}/notes/{noteId}",
    summary: "Deletes a note",
    parameters: [
      folderId,
      {
        name: "noteId",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    ],
  },
];

let running: Server | undefined;

afterEach(async () => {
  running?.closeAllConnections();
  await new Promise((resolve) => running?.close(resolve) ?? resolve(undefined));
  running = undefined;
});

const readBody = async (request: IncomingMessage) => {
  const chunks: Buffer[] = [];

  for await (const chunk of request) chunks.push(chunk as Buffer);

  return Buffer.concat(chunks).toString("utf8");
};

const startApi = async (
  respond: (
    request: RecordedRequest,
  ) => [number, string] | [number, Uint8Array, string],
) => {
  const requests: RecordedRequest[] = [];

  const answer = async (request: IncomingMessage, response: ServerResponse) => {
    const recorded = {
      method: request.method ?? "",
      url: request.url ?? "",
      headers: request.headers,
      body: await readBody(request),
    };

    requests.push(recorded);

    const [status, body, contentType = "application/json"] = respond(recorded);

    response.writeHead(status, { "content-type": contentType }).end(body);
  };

  const server = createServer((request, response) => {
    void answer(request, response);
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  running = server;

  const { port } = server.address() as AddressInfo;

  return { requests, origin: `http://127.0.0.1:${port}` };
};

const constructCatalog = (
  api: Partial<TokenApiSource> & Pick<TokenApiSource, "baseUrl">,
  files?: CatalogFiles,
) => {
  const { task } = loopTask(TOKEN);

  const source = ApiServices.source({
    name: "notes",
    connection,
    operations: notesOperations,
    ...api,
  });

  return {
    task,
    tools: CatalogServices.tools({
      task,
      sources: [source],
      ...(files && { files }),
    }),
  };
};

const call = async (tools: CatalogTools, name: string, input: object) =>
  (await executeTool(tools.callTool, { name, input: JSON.stringify(input) }))
    .message;

describe("ApiServices.source", () => {
  it("offers each operation but the excluded ones, tagging DELETE as destructive", async () => {
    const { tools } = constructCatalog({
      baseUrl: "https://notes.test/api",
      exclude: ["listNotes"],
    });

    const listed = JSON.parse(
      (await executeTool(tools.searchTools, { source: "notes" })).message,
    );

    expect(listed.tools).toEqual([
      { name: "notes.createNote", summary: "Creates a note in a folder." },
      {
        name: "notes.deleteNote",
        summary: "Deletes a note",
        destructive: true,
      },
    ]);

    const named = JSON.parse(
      (await executeTool(tools.searchTools, { names: ["notes.createNote"] }))
        .message,
    );

    expect(named.tools[0].inputSchema).toEqual({
      type: "object",
      properties: { folderId: folderId.schema, body: noteBody },
      required: ["folderId", "body"],
      additionalProperties: false,
    });
  });

  it("sends the call to its path under the base URL with the token, query and JSON body", async () => {
    const { requests, origin } = await startApi(() => [201, '{"id":"n1"}']);

    const { tools } = constructCatalog({
      baseUrl: `${origin}/api/v2/`,
      headers: { "x-api-version": "2026-01-01" },
    });

    expect(
      await call(tools, "notes.createNote", {
        folderId: "f 1",
        body: { title: "Plan" },
      }),
    ).toBe('{"id":"n1"}');

    await call(tools, "notes.listNotes", { folderId: "f1", label: ["a", "b"] });

    expect(requests.map(({ method, url }) => `${method} ${url}`)).toEqual([
      "POST /api/v2/folders/f%201/notes",
      "GET /api/v2/folders/f1/notes?label=a&label=b",
    ]);

    expect(requests[0]?.body).toBe('{"title":"Plan"}');

    expect(requests[0]?.headers).toMatchObject({
      authorization: `Bearer ${TOKEN}`,
      "content-type": "application/json",
      "x-api-version": "2026-01-01",
    });
  });

  it("keeps every request under the base URL, whatever a parameter holds", async () => {
    const { requests, origin } = await startApi(() => [200, "[]"]);
    const { tools } = constructCatalog({ baseUrl: `${origin}/api` });

    await call(tools, "notes.listNotes", { folderId: "../../admin?all=1#" });

    expect(await call(tools, "notes.listNotes", { folderId: ".." })).toBe(
      "Error: folderId can't be ..",
    );

    expect(
      await call(tools, "notes.listNotes", { folderId: "f1", extra: "x" }),
    ).toContain("must NOT have additional properties");

    expect(requests.map(({ url }) => url)).toEqual([
      "/api/folders/..%2F..%2Fadmin%3Fall%3D1%23/notes",
    ]);
  });

  it("returns a failed call's status and body as an error without the token, and an empty answer as its status", async () => {
    const { origin } = await startApi(({ method }) =>
      method === "DELETE"
        ? [204, ""]
        : [403, `{"message":"${TOKEN} may not list"}`],
    );

    const { task, tools } = constructCatalog({
      baseUrl: origin,
      auth: { header: "X-Api-Key" },
    });

    expect(await call(tools, "notes.listNotes", { folderId: "f1" })).toBe(
      'Error: 403 Forbidden: {"message":"[redacted] may not list"}',
    );

    expect(
      await call(tools, "notes.deleteNote", { folderId: "f1", noteId: "n1" }),
    ).toBe('{"status":204}');

    expect(CatalogServices.getDestructiveCalls(task)).toEqual([
      { name: "notes.deleteNote", input: { folderId: "f1", noteId: "n1" } },
    ]);
  });

  it("saves an image the API answers with where the loop spills, for the loop to view", async () => {
    const { origin } = await startApi(() => [
      200,
      FAKE_JPEG,
      "image/jpeg; charset=binary",
    ]);

    const spilled = new Map<string, Uint8Array>();

    const { tools } = constructCatalog(
      { baseUrl: origin },
      fakeFiles(new Map(), spilled),
    );

    expect(await call(tools, "notes.listNotes", { folderId: "f1" })).toBe(
      "[Image saved to /spills/notes.listNotes-1.jpg, image/jpeg, 3 bytes. View it to look at it.]",
    );

    expect(spilled.get("notes.listNotes-1.jpg")).toEqual(FAKE_JPEG);
  });

  it("sends the token only in the header its auth names, and never follows a redirect", async () => {
    const { requests, origin } = await startApi(() => [302, ""]);

    const { tools } = constructCatalog({
      baseUrl: origin,
      auth: { header: "X-Api-Key" },
    });

    expect(await call(tools, "notes.listNotes", { folderId: "f1" })).toBe(
      "Error: 302 Found: ",
    );

    expect(requests).toHaveLength(1);
    expect(requests[0]?.headers["x-api-key"]).toBe(TOKEN);
    expect(requests[0]?.headers.authorization).toBeUndefined();
  });

  it("offers an any-of connection's operations of the option the requester's account is of, sending its token", async () => {
    const { requests, origin } = await startApi(() => [
      400,
      `{"message":"${TOKEN} is bad"}`,
    ]);

    const [listNotes, , deleteNote] = notesOperations as [
      ApiOperation,
      ApiOperation,
      ApiOperation,
    ];

    const { task, credentials } = loopTask();

    credentials.mockResolvedValue({
      option: "outlook",
      account: undefined,
      token: TOKEN,
    });

    const source = ApiServices.source({
      name: "email",
      connection: emailConnection,
      endpoints: {
        gmail: { baseUrl: `${origin}/gmail`, operations: [listNotes] },
        outlook: { baseUrl: `${origin}/graph`, operations: [deleteNote] },
      },
    });

    const tools = CatalogServices.tools({ task, sources: [source] });

    const listed = JSON.parse(
      (await executeTool(tools.searchTools, { source: "email" })).message,
    );

    expect(listed.tools.map(({ name }: { name: string }) => name)).toEqual([
      "email.deleteNote",
    ]);

    expect(
      await call(tools, "email.deleteNote", { folderId: "f1", noteId: "n1" }),
    ).toBe('Error: 400 Bad Request: {"message":"[redacted] is bad"}');

    expect(requests.map(({ method, url }) => `${method} ${url}`)).toEqual([
      "DELETE /graph/folders/f1/notes/n1",
    ]);

    expect(requests[0]?.headers.authorization).toBe(`Bearer ${TOKEN}`);
  });

  it("offers nothing for an any-of connection's option without an endpoint", async () => {
    const { task, credentials } = loopTask();

    credentials.mockResolvedValue({
      option: "outlook",
      account: undefined,
      token: TOKEN,
    });

    const source = ApiServices.source({
      name: "email",
      connection: emailConnection,
      endpoints: {
        gmail: { baseUrl: "https://gmail.test", operations: notesOperations },
      },
    });

    await expect(source.entries(task)).resolves.toEqual([]);
  });

  it("sends a fetch source's requests through the task's fetch, under the base URL it reads for the task", async () => {
    const sent: { url: string; init: RequestInit }[] = [];
    const { task } = loopTask();

    const source = ApiServices.source({
      name: "notes",
      operations: notesOperations,
      headers: { "x-api-version": "2" },
      baseUrl: async () => "https://api.notes.eu/api",
      fetch: () => async (url, init) => {
        sent.push({ url: url.href, init });

        return new Response('{"id":"n1"}');
      },
    });

    const tools = CatalogServices.tools({ task, sources: [source] });

    expect(
      await call(tools, "notes.createNote", {
        folderId: "f1",
        body: { title: "Plan" },
      }),
    ).toBe('{"id":"n1"}');

    await call(tools, "notes.listNotes", { folderId: "../../admin" });

    expect(sent.map(({ url }) => url)).toEqual([
      "https://api.notes.eu/api/folders/f1/notes",
      "https://api.notes.eu/api/folders/..%2F..%2Fadmin/notes",
    ]);

    expect(sent[0]?.init).toMatchObject({
      method: "POST",
      body: '{"title":"Plan"}',
      redirect: "manual",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "x-api-version": "2",
      },
    });
  });

  it("refuses operations with the same ID, or a parameter named body", () => {
    const [listNotes] = notesOperations as [ApiOperation];

    expect(() =>
      ApiServices.source({
        name: "notes",
        connection,
        baseUrl: "https://notes.test",
        operations: [listNotes, listNotes],
      }),
    ).toThrow("notes's operations need unique IDs");

    expect(() =>
      ApiServices.source({
        name: "notes",
        connection,
        baseUrl: "https://notes.test",
        operations: [
          {
            ...listNotes,
            parameters: [
              { name: "body", in: "query", required: false, schema: {} },
            ],
          },
        ],
      }),
    ).toThrow("listNotes take a parameter named body");
  });
});

describe("ApiServices.listOperations", () => {
  it("reads an OpenAPI document's operations, keeping only what a call's input needs", async () => {
    const document = await readFixture("notesOpenApi.json");

    expect(ApiServices.listOperations(document)).toEqual([
      {
        id: "get_admin_users",
        method: "GET",
        path: "/admin/users",
        summary: "Lists every user",
        parameters: [],
      },
      ...notesOperations,
    ]);
  });

  it("keeps the operations matching every filter given", async () => {
    const document = await readFixture("notesOpenApi.json");

    const listIds = (
      filter: Parameters<typeof ApiServices.listOperations>[1],
    ) => ApiServices.listOperations(document, filter).map(({ id }) => id);

    expect(listIds({ tags: ["notes", "files"] })).toEqual([
      "listNotes",
      "createNote",
      "deleteNote",
    ]);

    expect(listIds({ paths: ["/admin"] })).toEqual(["get_admin_users"]);

    expect(
      listIds({
        tags: ["notes"],
        operations: ["deleteNote", "get_admin_users"],
      }),
    ).toEqual(["deleteNote"]);

    expect(listIds({ tags: ["notes"], exclude: ["createNote"] })).toEqual([
      "listNotes",
      "deleteNote",
    ]);
  });

  it("renames paths before filtering them, dropping the path parameters a renamed path no longer has", async () => {
    const document = await readFixture("mailOpenApi.json");

    const operations = ApiServices.listOperations(document, {
      renames: [{ from: "/users/{user-id}", to: "/me" }],
      paths: ["/me"],
      excludePaths: ["/childFolders"],
    });

    expect(
      operations.map(({ id, path, parameters }) => ({
        id,
        path,
        parameters: parameters.map(({ name }) => name),
      })),
    ).toEqual([
      { id: "user.ListMessage", path: "/me/messages", parameters: [] },
      {
        id: "user.DeleteMessage",
        path: "/me/messages/{message-id}",
        parameters: ["message-id"],
      },
    ]);
  });

  it("reads a discovery document's methods, by their resources", async () => {
    const document = await readFixture("notesDiscovery.json");
    const userId = { name: "userId", in: "path", required: true };

    expect(ApiServices.listOperations(document)).toEqual([
      {
        id: "notes.settings.get",
        method: "GET",
        path: "/settings",
        summary: "Reads the settings.",
        parameters: [],
      },
      {
        id: "notes.users.notes.delete",
        method: "DELETE",
        path: "/users/{name}",
        summary: "Deletes a note.",
        parameters: [
          {
            name: "name",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
      },
      {
        id: "notes.users.notes.list",
        method: "GET",
        path: "/users/{userId}/notes",
        summary: "Lists the user's notes.",
        parameters: [
          {
            ...userId,
            schema: { type: "string", description: "The user's ID, or me." },
          },
          {
            name: "labelIds",
            in: "query",
            required: false,
            schema: {
              type: "array",
              items: {
                type: "string",
                description: "Only notes with every label.",
              },
              description: "Only notes with every label.",
            },
          },
        ],
      },
      {
        id: "notes.users.notes.insert",
        method: "POST",
        path: "/users/{userId}/notes",
        summary: "Creates a note.",
        parameters: [{ ...userId, schema: { type: "string" } }],
        body: {
          required: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              metadata: {},
              labels: {
                type: "array",
                items: {
                  type: "object",
                  properties: { name: { type: "string" } },
                },
              },
            },
          },
        },
      },
    ]);

    expect(
      ApiServices.listOperations(document, { tags: ["users.notes"] }).map(
        ({ id }) => id,
      ),
    ).toHaveLength(3);
  });

  it("lists the same operations, in the same order and with the same schema key order, however a document orders its keys", async () => {
    for (const name of ["notesOpenApi.json", "notesDiscovery.json"]) {
      const document = await readFixture(name);

      expect(
        JSON.stringify(ApiServices.listOperations(reverseKeys(document))),
      ).toBe(JSON.stringify(ApiServices.listOperations(document)));
    }
  });

  it("refuses a document it can't read", () => {
    expect(() => ApiServices.listOperations({ swagger: "2.0" })).toThrow(
      "neither an OpenAPI 3 document nor a discovery document",
    );
  });
});
