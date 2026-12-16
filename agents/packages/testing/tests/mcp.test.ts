import { afterEach, describe, expect, it } from "vitest";
import { FakeMcpServer } from "../src/index.js";

let server: FakeMcpServer | undefined;

afterEach(async () => {
  await server?.close();
  server = undefined;
});

const echo = {
  name: "echo",
  description: "Echoes its text",
  inputSchema: { type: "object", properties: { text: { type: "string" } } },
  call: ({ text }: Record<string, unknown>) => ({ echoed: text }),
};

const failing = {
  name: "fail",
  description: "Always fails",
  inputSchema: { type: "object" },
  call: () => {
    throw new Error("broken on purpose");
  },
};

const post = async (url: string, body: object, headers = {}) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", ...body }),
  });

  return {
    status: response.status,
    body: response.status === 200 ? await response.json() : undefined,
  };
};

describe("FakeMcpServer", () => {
  it("lists and calls its tools, recording each call and the credentials header of each request", async () => {
    server = await FakeMcpServer.start({ tools: [echo, failing] });
    const auth = { authorization: "Bearer token-1" };

    const listed = await post(
      server.url,
      { id: 1, method: "tools/list" },
      auth,
    );

    const called = await post(
      server.url,
      {
        id: 2,
        method: "tools/call",
        params: { name: "echo", arguments: { text: "hi" } },
      },
      auth,
    );

    const failed = await post(server.url, {
      id: 3,
      method: "tools/call",
      params: { name: "fail", arguments: {} },
    });

    expect(
      listed.body.result.tools.map(({ name }: { name: string }) => name),
    ).toEqual(["echo", "fail"]);

    expect(called.body.result.content).toEqual([
      { type: "text", text: '{"echoed":"hi"}' },
    ]);

    expect(failed.body.result).toEqual({
      content: [{ type: "text", text: "broken on purpose" }],
      isError: true,
    });

    expect(server.calls).toEqual([
      { name: "echo", input: { text: "hi" } },
      { name: "fail", input: {} },
    ]);

    expect(server.authorizations).toEqual([
      "Bearer token-1",
      "Bearer token-1",
      undefined,
    ]);
  });

  it("records a custom credentials header, accepts notifications, and refuses unknown methods and streams", async () => {
    server = await FakeMcpServer.start({ tools: [], authHeader: "X-Api-Key" });

    const notified = await post(
      server.url,
      { method: "notifications/initialized" },
      { "x-api-key": "key-1" },
    );

    const unknown = await post(server.url, { id: 1, method: "resources/list" });
    const stream = await fetch(server.url);

    expect(notified.status).toBe(202);
    expect(unknown.body.error.code).toBe(-32601);
    expect(stream.status).toBe(405);
    expect(server.authorizations).toEqual(["key-1", undefined, undefined]);
  });
});
