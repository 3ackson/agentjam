import type {
  Agent,
  IncomingTask,
  NetworkTool,
  SkillCard,
} from "@agentjam/sdk";
import {
  FOLLOW_UP_FIELD,
  FOLLOW_UP_REFUSAL,
  PRICE_CAP_FIELD,
  REQUESTER_TOOL_NAMES,
  SPENT_BUDGET_REFUSAL,
} from "./constants.js";
import type {
  NetworkAccess,
  ReportedTask,
  RequesterContext,
  RequesterGuard,
  RequesterTools,
  SpendLedger,
} from "./types.js";
import {
  computeBudgetLeft,
  computePriceCap,
  constructGuardedTool,
  constructPriceCapNote,
  constructSpentTotalRefusal,
  fillMissingInput,
  getSchedulableSkills,
  hasField,
  isNetworkTool,
  isToolInput,
  listReportedTasks,
  omitField,
  schedulesNote,
} from "./utils.js";

class Services {
  private readonly ledgers = new WeakMap<IncomingTask, SpendLedger>();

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
    { agent, task, network }: RequesterContext,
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
      case "cancelTask":
        return { ...networkTool, name };

      case "waitForTasks":
        return {
          ...networkTool,
          name,
          execute: async (input, options) => {
            const result = await execute(input, options);
            await this.settleCharges(agent, task, listReportedTasks(result));

            return result;
          },
        };

      case "delegateTask":
        return {
          ...networkTool,
          name,
          description: `${description} ${constructPriceCapNote(network ?? {})}`,
          execute: this.withinBudget(
            this.withMissingInput(execute, agent),
            agent,
            task,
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
    agent: Agent,
    task: IncomingTask,
    network: NetworkAccess | undefined,
  ): NetworkTool["execute"] {
    if (network === undefined) {
      throw new Error("delegateTask is only offered to a loop with network");
    }

    const { clock, maxPriceCents, maxTotalCents = Infinity } = network;

    return async (input, options) => {
      const ledger = this.getLedger(task);
      const totalLeftCents = maxTotalCents - ledger.reservedCents;

      if (totalLeftCents <= 0) {
        return { text: constructSpentTotalRefusal(maxTotalCents), files: [] };
      }

      const capCents = Math.min(
        maxPriceCents ?? computeBudgetLeft(clock),
        totalLeftCents,
      );

      if (capCents <= 0) return { text: SPENT_BUDGET_REFUSAL, files: [] };

      if (!isToolInput(input)) return execute(input, options);

      const reserved = computePriceCap(input, capCents);

      // INVARIANT: a delegation reserves its price cap before its first await, so delegations started side by side
      // never pass the total together.
      ledger.reservedCents += reserved;

      const result = await execute(
        { ...input, [PRICE_CAP_FIELD]: reserved },
        options,
      ).catch((error: unknown) => {
        ledger.reservedCents -= reserved;
        throw error;
      });

      const [delegated] = listReportedTasks(result);

      if (delegated === undefined) return result;

      ledger.capsByTask.set(delegated.taskId, reserved);

      await this.settleCharges(agent, task, [delegated]);

      return result;
    };
  }

  private getLedger(task: IncomingTask) {
    const ledger = this.ledgers.get(task) ?? {
      reservedCents: 0,
      capsByTask: new Map<string, number>(),
    };

    this.ledgers.set(task, ledger);

    return ledger;
  }

  private async settleCharges(
    agent: Agent,
    task: IncomingTask,
    reported: ReportedTask[],
  ) {
    const ledger = this.getLedger(task);
    const ended = reported.filter((delegated) => delegated.ended);

    await Promise.all(
      ended.map(async ({ taskId }) => {
        const capCents = ledger.capsByTask.get(taskId);

        if (capCents === undefined) return;

        const view = await agent.inspectTask(taskId).catch(() => undefined);
        const chargedCents = view?.outcome?.chargedCents;

        if (chargedCents === undefined || !ledger.capsByTask.delete(taskId)) {
          return;
        }

        ledger.reservedCents += chargedCents - capCents;
      }),
    );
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
