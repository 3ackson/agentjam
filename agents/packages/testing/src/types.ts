import type { CommandOutcome, Workspace } from "@agentjam/lib-harness";
import type { CredentialChannel, JsonSchema, TaskEvent } from "@agentjam/sdk";

/**
 * A tool the fake MCP server offers, whose `call` resolves with its result as text or a JSON value, or throws its error,
 * or whose `content` resolves with the MCP content items it answers with as they are, such as a file it embeds.
 */
export type FakeMcpTool = FakeMcpToolListing &
  (
    | { call: (input: Record<string, unknown>) => unknown }
    | { content: (input: Record<string, unknown>) => unknown[] }
  );

/** A fake MCP tool as `tools/list` describes it. */
export interface FakeMcpToolListing {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  /** The hints `tools/list` reports for the tool, such as whether it only reads. */
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean };
}

export interface FakeMcpOptions {
  tools: FakeMcpTool[];
  /** The request header the server records each request's credentials from. */
  authHeader?: string;
}

export interface FakeMcpCall {
  name: string;
  input: Record<string, unknown>;
}

export interface JsonRpcRequest {
  id?: number | string;
  method: string;
  params?: Record<string, unknown>;
}

export type JsonRpcAnswer =
  { result: unknown } | { error: { code: number; message: string } };

export type OAuthChannel = NonNullable<CredentialChannel["oauth"]>;

export type OAuthHolder = Parameters<OAuthChannel["leaseToken"]>[0];

export type LinkAuthorization = Parameters<OAuthChannel["storeLink"]>[0];

export type IssuedGrant = Parameters<OAuthChannel["storeGrant"]>[0];

export type UpdateEvent = Extract<TaskEvent, { type: "update" }>;

export interface ProfileDescription {
  label: string;
  description: string;
  maxChars: number;
}

export interface ClearableCollection {
  deleteMany(filter: object): Promise<unknown>;
}

export interface ConnectableDatabase {
  connection: {
    db: { collections(): Promise<ClearableCollection[]> } | undefined;
  };
  connect(uri: string, options?: { searchIndexes?: boolean }): Promise<unknown>;
  disconnect(): Promise<unknown>;
}

export interface MemoryMongoOptions {
  /** Empties every collection after each test, so each test starts from an empty database. */
  clearAfterEach?: boolean;
}

export type FakeCommandHandler = (
  command: string,
) => Partial<CommandOutcome> | void | Promise<Partial<CommandOutcome> | void>;

export interface PackageManifest {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

export interface FakeSandboxOptions {
  /** Runs `Workbench.close` for real against the fake, so a test can check what the sandbox's runtime bills the task it's given. */
  realClose?: boolean;
}

export interface FakeSandbox {
  files: Map<string, string | Uint8Array>;
  commands: string[];
  workspace: Workspace;
  on: (pattern: RegExp, handler: FakeCommandHandler) => void;
}
