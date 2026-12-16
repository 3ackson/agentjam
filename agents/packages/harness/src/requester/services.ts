import type { Agent, NetworkTool, SkillCard } from "@agentjam/sdk";
import {
  FOLLOW_UP_FIELD,
  FOLLOW_UP_REFUSAL,
  NETWORK_TOOL_NAMES,
  REQUESTER_TOOL_NAMES,
  SPENT_BUDGET_REFUSAL,
} from "./constants.js";
import type {
  NetworkAccess,
  RequesterContext,
  RequesterGuard,
  RequesterTools,
} from "./types.js";
import {
  capPrice,
  computeBudgetLeft,
  constructGuardedTool,
  constructPriceCapNote,
  fillMissingInput,
  getSchedulableSkills,
  hasField,
  isNetworkTool,
  isToolInput,
  omitField,
  schedulesNote,
} from "./utils.js";

class Services {
  public tools(
    context: RequesterContext,
    guard: RequesterGuard = (work) => work(),
  ): RequesterTools {
    return Object.fromEntries(
      this.adaptTools(context).map(([name, networkTool]) => [
        name,
        constructGuardedTool(networkTool, guard, name),
      ]),
    );
  }

  public networkTools(context: RequesterContext): NetworkTool[] {
    return this.adaptTools(context).map(([, networkTool]) => networkTool);
  }

  private adaptTools(
    context: RequesterContext,
  ): [keyof RequesterTools, NetworkTool][] {
    const { agent, task, runnableSkills, network } = context;
    const open = agent.getOpenSkillTools(task, { runnableSkills });
    const delegating = agent.tools.filter(isNetworkTool);

    const isForwarding =
      open.some(({ name }) => name === "run_skill") ||
      (network !== undefined && delegating.length > 0);

    const forwarding = isForwarding
      ? agent.tools.filter(({ name }) => name === "forward_artifact")
      : [];

    return [...open, ...delegating, ...forwarding].flatMap((networkTool) => {
      const name = REQUESTER_TOOL_NAMES[networkTool.name];

      if (name === undefined || !this.isOffered(name, context)) return [];

      return [[name, this.adaptTool(name, networkTool, context)]];
    });
  }

  public delegatingTools(
    context: RequesterContext,
    guard?: RequesterGuard,
  ): RequesterTools {
    const tools = this.tools(context, guard);

    return Object.fromEntries(
      NETWORK_TOOL_NAMES.flatMap((name) =>
        tools[name] === undefined ? [] : [[name, tools[name]]],
      ),
    );
  }

  private isOffered(
    name: keyof RequesterTools,
    { agent, task, network }: RequesterContext,
  ): boolean {
    switch (name) {
      case "runSkill":
      case "forwardArtifact":
        return true;

      case "scheduleForRequester":
        return (
          task.schedules !== false &&
          getSchedulableSkills(agent.card.skills).length > 0
        );

      case "findAgents":
      case "getAgent":
      case "prepareDelegates":
      case "sendMessage":
      case "delegateTask":
      case "waitForTasks":
      case "cancelTask":
        return network !== undefined;

      default: {
        const unhandled: never = name;

        throw new Error(`Unknown requester tool ${String(unhandled)}`);
      }
    }
  }

  private adaptTool(
    name: keyof RequesterTools,
    networkTool: NetworkTool,
    { agent, network }: RequesterContext,
  ): NetworkTool {
    const { description, inputSchema, execute } = networkTool;
    const { skills } = agent.card;

    switch (name) {
      case "runSkill":
        return {
          ...networkTool,
          name,
          execute: (input, options) =>
            execute(fillMissingInput(input, skills), options),
        };

      case "forwardArtifact":
      case "findAgents":
      case "getAgent":
      case "prepareDelegates":
      case "sendMessage":
      case "waitForTasks":
      case "cancelTask":
        return { ...networkTool, name };

      case "delegateTask":
        return {
          ...networkTool,
          name,
          description: `${description} ${constructPriceCapNote(network?.maxPriceCents)}`,
          execute: this.withinBudget(
            this.withMissingInput(execute, agent),
            network,
          ),
        };

      // WARNING: a follow-up hands each run's results to any agent the model names, so a model a task's text
      // misleads could send them anywhere, which is why this tool never starts one.
      case "scheduleForRequester":
        return {
          name,
          description: `${description} ${schedulesNote(skills)}`,
          inputSchema: omitField(inputSchema, FOLLOW_UP_FIELD),
          execute: async (input, options) =>
            hasField(input, FOLLOW_UP_FIELD)
              ? { text: FOLLOW_UP_REFUSAL, files: [] }
              : execute(fillMissingInput(input, skills), options),
        };

      default: {
        const unhandled: never = name;

        throw new Error(`Unknown requester tool ${String(unhandled)}`);
      }
    }
  }

  private withinBudget(
    execute: NetworkTool["execute"],
    network: NetworkAccess | undefined,
  ): NetworkTool["execute"] {
    if (network === undefined) {
      throw new Error("delegateTask is only offered to a loop with network");
    }

    return async (input, options) => {
      const capCents =
        network.maxPriceCents ?? computeBudgetLeft(network.clock);

      if (capCents <= 0) return { text: SPENT_BUDGET_REFUSAL, files: [] };

      return execute(
        isToolInput(input) ? capPrice(input, capCents) : input,
        options,
      );
    };
  }

  private withMissingInput(
    execute: NetworkTool["execute"],
    agent: Agent,
  ): NetworkTool["execute"] {
    return async (input, options) => {
      if (
        !isToolInput(input) ||
        hasField(input, "input") ||
        typeof input.agent !== "string"
      ) {
        return execute(input, options);
      }

      const skills = await this.getSkillCards(input.agent, agent);

      return execute(fillMissingInput(input, skills), options);
    };
  }

  private async getSkillCards(
    name: string,
    agent: Agent,
  ): Promise<SkillCard[]> {
    if (name === agent.name) return agent.card.skills;

    const [card] = await agent.find({ name }).catch(() => []);

    return card?.skills ?? [];
  }
}

export const RequesterServices = new Services();
