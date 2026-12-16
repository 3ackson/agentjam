import type { IncomingTask } from "@agentjam/sdk";
import { CatalogServices } from "../catalog/services.js";
import type { CatalogContext, CatalogTools } from "../catalog/types.js";
import { constructDestructiveRule } from "../catalog/utils.js";
import { RequesterServices } from "../requester/services.js";
import type { RequesterContext, RequesterGuard } from "../requester/types.js";
import { composeGuards } from "../requester/utils.js";
import {
  WITHHELD_WORKER_TOOLS,
  WORKERS_DIRECTORY,
} from "../subagents/constants.js";
import { SubagentServices } from "../subagents/services.js";
import type { SubagentContext } from "../subagents/types.js";
import { computeWorkerDirectory } from "../subagents/utils.js";
import { clockGuard, filteredTools } from "../toolbox/utils.js";
import type {
  DefaultLoopContext,
  DefaultLoopTools,
  ToolScope,
} from "./types.js";

class Services {
  public tools(context: DefaultLoopContext): DefaultLoopTools {
    const { clock, steps, closingTool, filter } = context;
    const requester = this.getRequesterContext(context);

    const loopScope = {
      directory: undefined,
      loop: {
        clock,
        steps,
        ...(closingTool !== undefined && { closingTool }),
        ...(filter && { filter }),
      },
    };

    const tools = {
      ...this.getScopedTools(context, loopScope, requester, context.guard),
      ...SubagentServices.tools(
        this.getSubagentContext(context, requester),
        clockGuard(context),
      ),
    };

    // INVARIANT: when the context has a `filter`, no result of the loop's or its workers' tools reaches a model
    // without passing through it.
    return filter === undefined ? tools : filteredTools(tools, filter);
  }

  public constructDestructiveRule(task: IncomingTask) {
    return constructDestructiveRule(task);
  }

  public renderDestructiveCalls(task: IncomingTask) {
    return CatalogServices.renderDestructiveCalls(task);
  }

  private getScopedTools(
    context: DefaultLoopContext,
    scope: ToolScope,
    requester: RequesterContext,
    guard: RequesterGuard | undefined,
    sources = context.sources,
  ) {
    const clocked = clockGuard(scope.loop);

    return {
      ...this.getCatalogTools(
        this.getCatalogContext(context, sources),
        clocked,
      ),
      ...RequesterServices.tools(requester, composeGuards(clocked, guard)),
      ...context.ownTools?.(scope),
    };
  }

  private getCatalogTools(
    catalog: CatalogContext,
    guard: RequesterGuard,
  ): Partial<CatalogTools> {
    return catalog.sources.length === 0
      ? {}
      : CatalogServices.tools(catalog, guard);
  }

  private getCatalogContext(
    { task, spill, files, filter }: DefaultLoopContext,
    sources: CatalogContext["sources"],
  ): CatalogContext {
    return {
      task,
      sources,
      ...(spill && { spill }),
      ...(files && { files }),
      ...(filter && { filter }),
    };
  }

  private getRequesterContext({
    agent,
    task,
    runnableSkills,
    network,
    clock,
  }: DefaultLoopContext): RequesterContext {
    return {
      agent,
      task,
      ...(runnableSkills && { runnableSkills }),
      ...(network && { network: { ...(network !== true && network), clock } }),
    };
  }

  private getSubagentContext(
    context: DefaultLoopContext,
    requester: RequesterContext,
  ): SubagentContext {
    const { task, model, clock, closingTool, filter, subagents = {} } = context;

    const {
      directory = WORKERS_DIRECTORY,
      sources,
      guard,
      withhold = [],
      ...settings
    } = subagents;

    const withheld = [
      ...WITHHELD_WORKER_TOOLS,
      ...withhold,
      ...(closingTool === undefined ? [] : [closingTool]),
    ];

    return {
      ...settings,
      task,
      model,
      clock,
      ...(closingTool !== undefined && { closingTool }),
      ...(filter && { filter }),
      tools: (piece, loop) => {
        const scope = {
          directory: computeWorkerDirectory(directory, piece),
          loop,
        };

        const tools = this.getScopedTools(
          context,
          scope,
          requester,
          guard,
          sources,
        );

        return Object.fromEntries(
          Object.entries(tools).filter(([name]) => !withheld.includes(name)),
        );
      },
    };
  }
}

export const DefaultLoopServices = new Services();
