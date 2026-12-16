import {
  CatalogServices,
  McpServices,
  RequesterServices,
  type Clock,
} from "@agentjam/lib-harness";
import type { Agent, IncomingTask, NetworkTool } from "@agentjam/sdk";
import { posix } from "node:path";
import { GITHUB_MCP_SERVER } from "../catalog/constants.js";
import type { RequesterCall, RequesterToolCard } from "../pi/types.js";
import { CATALOG_DIRECTORY, REPO_DIRECTORY } from "../sandbox/constants.js";
import type { CodingSandbox } from "../sandbox/services.js";

/**
 * Offers a task's pi run the tools it calls for the task's requester, running other skills as
 * subtasks, forwarding their artifacts, starting schedules, delegating to other agents and calling
 * the requester's GitHub through the catalog, and runs each call pi stops to make.
 */
class Services {
  private readonly offered = new WeakMap<IncomingTask, NetworkTool[]>();

  // INVARIANT: each call sets its task's sandbox before its tool runs, so the catalog's files are the sandbox pi called from.
  private readonly sandboxes = new WeakMap<IncomingTask, CodingSandbox>();

  public offer(
    agent: Agent,
    task: IncomingTask,
    runnableSkills: string[],
    clock: Clock,
  ): RequesterToolCard[] {
    const tools = [
      ...CatalogServices.networkTools({
        task,
        sources: [McpServices.source(GITHUB_MCP_SERVER)],
        spill: (name, content) =>
          this.writeFile(task, `${CATALOG_DIRECTORY}/${name}`, content),
        files: {
          read: (path) => this.readFile(task, path),
          write: (path, content) => this.writeFile(task, path, content),
          spillBytes: (name, data) =>
            this.writeFile(task, `${CATALOG_DIRECTORY}/${name}`, data),
        },
      }),
      ...RequesterServices.networkTools({
        agent,
        task,
        runnableSkills,
        network: { clock },
      }),
    ];

    this.offered.set(task, tools);

    return tools.map(({ name, description, inputSchema }) => ({
      name,
      description,
      inputSchema,
    }));
  }

  public async call(
    task: IncomingTask,
    sandbox: CodingSandbox,
    { tool, input }: RequesterCall,
  ) {
    const tools = this.offered.get(task) ?? [];
    const offered = tools.find(({ name }) => name === tool);

    if (!offered) {
      const names = tools.map(({ name }) => `"${name}"`).join(", ") || "none";

      return `There's no tool named "${tool}". The tools you can call are: ${names}.`;
    }

    this.sandboxes.set(task, sandbox);

    const { text } = await task.step(`Calling ${tool} for the coder`, () =>
      offered.execute(input, { signal: task.signal }),
    );

    return text;
  }

  private async readFile(task: IncomingTask, path: string) {
    const absolute = posix.resolve(REPO_DIRECTORY, path);
    const text = await this.getSandbox(task).readTextFile(absolute);

    if (text === undefined) throw new Error(`${absolute} holds no text`);

    return text;
  }

  private async writeFile(
    task: IncomingTask,
    path: string,
    data: string | Uint8Array,
  ) {
    const absolute = posix.resolve(REPO_DIRECTORY, path);
    await this.getSandbox(task).writeFiles([{ path: absolute, data }]);

    return absolute;
  }

  private getSandbox(task: IncomingTask) {
    const sandbox = this.sandboxes.get(task);

    if (!sandbox) throw new Error("The catalog reached files outside a call");

    return sandbox;
  }
}

export const RequesterToolServices = new Services();
