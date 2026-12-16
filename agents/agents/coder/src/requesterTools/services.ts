import {
  CatalogServices,
  McpServices,
  RequesterServices,
  type Clock,
} from "@agentjam/lib-harness";
import type { Agent, IncomingTask, NetworkTool } from "@agentjam/sdk";
import { GITHUB_MCP_SERVER } from "../catalog/constants.js";
import type { RequesterCall, RequesterToolCard } from "../pi/types.js";

/**
 * Offers a task's pi run the tools it calls for the task's requester, running other skills as
 * subtasks, forwarding their artifacts, starting schedules, delegating to other agents and calling
 * the requester's GitHub through the catalog, and runs each call pi stops to make.
 */
class Services {
  private readonly offered = new WeakMap<IncomingTask, NetworkTool[]>();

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

  public async call(task: IncomingTask, { tool, input }: RequesterCall) {
    const tools = this.offered.get(task) ?? [];
    const offered = tools.find(({ name }) => name === tool);

    if (!offered) {
      const names = tools.map(({ name }) => `"${name}"`).join(", ") || "none";

      return `There's no tool named "${tool}". The tools you can call are: ${names}.`;
    }

    const { text } = await task.step(`Calling ${tool} for the coder`, () =>
      offered.execute(input, { signal: task.signal }),
    );

    return text;
  }
}

export const RequesterToolServices = new Services();
