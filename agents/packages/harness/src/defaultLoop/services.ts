import { CatalogServices } from "../catalog/services.js";
import type { CatalogContext, CatalogTools } from "../catalog/types.js";
import { RequesterServices } from "../requester/services.js";
import type { RequesterContext, RequesterGuard } from "../requester/types.js";
import { composeGuards } from "../requester/utils.js";
import { SubagentServices } from "../subagents/services.js";
import type { SubagentContext } from "../subagents/types.js";
import { clockGuard, filteredTools } from "../toolbox/utils.js";
import type { DefaultLoopContext, DefaultLoopTools } from "./types.js";

class Services {
  public tools(context: DefaultLoopContext): DefaultLoopTools {
    const guard = clockGuard(context);
    const catalog = this.getCatalogContext(context);
    const requester = this.getRequesterContext(context);

    const tools = {
      ...this.getCatalogTools(catalog, guard),
      ...SubagentServices.tools(
        this.getSubagentContext(context, catalog, requester),
        guard,
      ),
      ...RequesterServices.tools(
        requester,
        composeGuards(guard, context.guard),
      ),
    };

    // INVARIANT: when the context has a `filter`, no result of the loop's or its workers' tools reaches a model
    // without passing through it.
    return context.filter === undefined
      ? tools
      : filteredTools(tools, context.filter);
  }

  private getCatalogTools(
    catalog: CatalogContext,
    guard: RequesterGuard,
  ): Partial<CatalogTools> {
    return catalog.sources.length === 0
      ? {}
      : CatalogServices.tools(catalog, guard);
  }

  private getCatalogContext({
    task,
    sources,
    spill,
  }: DefaultLoopContext): CatalogContext {
    return { task, sources, ...(spill && { spill }) };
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
    {
      task,
      model,
      clock,
      closingTool,
      filter,
      subagents = {},
    }: DefaultLoopContext,
    catalog: CatalogContext,
    requester: RequesterContext,
  ): SubagentContext {
    const {
      tools: ownTools,
      sources = catalog.sources,
      guard: workerGuard,
      ...settings
    } = subagents;

    const workerCatalog = { ...catalog, sources };

    return {
      ...settings,
      task,
      model,
      clock,
      ...(closingTool !== undefined && { closingTool }),
      ...(filter && { filter }),
      tools: (piece, loop) => {
        const guard = clockGuard(loop);

        return {
          ...this.getCatalogTools(workerCatalog, guard),
          ...RequesterServices.delegatingTools(
            requester,
            composeGuards(guard, workerGuard),
          ),
          ...ownTools?.(piece, loop),
        };
      },
    };
  }
}

export const DefaultLoopServices = new Services();
