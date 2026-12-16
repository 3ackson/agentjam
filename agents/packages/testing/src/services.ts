import { MemoryRelay, type Connection } from "@agentjam/sdk";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { FAKE_MCP_PATH } from "./constants.js";
import type { FakeMcpCall, FakeMcpOptions, JsonRpcRequest } from "./types.js";
import { answerMcpRequest, memoryGrants, readRequestBody } from "./utils.js";

/**
 * A `MemoryRelay` whose sessions keep OAuth grants for any holder, rather than only for the tasks and schedules their
 * agent runs, so a test can run a connection's consent, callback and token flow without starting a task. Every session
 * of the relay shares one set of grants.
 */
export class MemoryOAuthRelay extends MemoryRelay {
  private readonly heldGrants = memoryGrants();

  public override async connect(
    ...session: Parameters<MemoryRelay["connect"]>
  ): Promise<Connection> {
    const connection = await super.connect(...session);

    return Object.assign(connection, {
      credentials: { ...connection.credentials, oauth: this.heldGrants },
    });
  }
}

/**
 * An MCP server over streamable HTTP on localhost, answering JSON-RPC with JSON rather than a stream, which offers the
 * tools it's started with and records the credentials header of every request and every tool call it answers.
 */
export class FakeMcpServer {
  public readonly authorizations: (string | undefined)[] = [];
  public readonly calls: FakeMcpCall[] = [];

  private readonly server = createServer((request, response) => {
    this.respond(request, response).catch((error: unknown) => {
      response.writeHead(500).end(String(error));
    });
  });

  private constructor(private readonly options: FakeMcpOptions) {}

  public static async start(options: FakeMcpOptions) {
    const fake = new FakeMcpServer(options);

    await new Promise<void>((resolve) =>
      fake.server.listen(0, "127.0.0.1", resolve),
    );

    return fake;
  }

  public get url() {
    const { port } = this.server.address() as AddressInfo;

    return `http://127.0.0.1:${port}${FAKE_MCP_PATH}`;
  }

  public async close() {
    this.server.closeAllConnections();

    await new Promise<void>((resolve, reject) =>
      this.server.close((error) => (error ? reject(error) : resolve())),
    );
  }

  private async respond(request: IncomingMessage, response: ServerResponse) {
    const { tools, authHeader = "authorization" } = this.options;
    const header = request.headers[authHeader.toLowerCase()];

    this.authorizations.push(
      Array.isArray(header) ? header.join(", ") : header,
    );

    if (request.method !== "POST") {
      response.writeHead(405).end();

      return;
    }

    const message = JSON.parse(
      await readRequestBody(request),
    ) as JsonRpcRequest;

    if (message.id === undefined) {
      response.writeHead(202).end();

      return;
    }

    const answer = await answerMcpRequest(message, tools, this.calls);

    response
      .writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify({ jsonrpc: "2.0", id: message.id, ...answer }));
  }
}
