import type { IncomingHttpHeaders } from "node:http";
import type { Toolbox } from "../src/toolbox/services.js";
import type { CommandOutcome, Workspace } from "../src/workspace/types.js";

export type FakeHandler = (
  command: string,
) => Partial<CommandOutcome> | void | Promise<Partial<CommandOutcome> | void>;

export interface FakeSandbox {
  files: Map<string, string | Uint8Array>;
  commands: string[];
  workspace: Workspace;
  toolbox: Toolbox;
  on: (pattern: RegExp, handler: FakeHandler) => void;
}

export interface FakeStep {
  text: string;
  group: string | undefined;
  failed: boolean;
}

export interface RecordedRequest {
  method: string;
  url: string;
  headers: IncomingHttpHeaders;
  body: string;
}
