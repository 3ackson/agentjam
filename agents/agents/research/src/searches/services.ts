import type { ToolSet } from "ai";
import { SandboxCommands } from "../sandbox/commands.js";
import { SEARCH_CENTS } from "../sandbox/constants.js";
import type { SearchMeter } from "./types.js";

class Services {
  public meterBash(tools: ToolSet, meter: SearchMeter): ToolSet {
    const { bash } = tools;
    const run = bash?.execute;

    if (bash === undefined || run === undefined) return tools;

    return {
      ...tools,
      bash: {
        ...bash,
        execute: async (input, options) => {
          const output = await run(input, options);
          await this.spendNewSearches(meter);

          return output;
        },
      },
    };
  }

  public async spendNewSearches({
    task,
    clock,
    workspace,
    searches,
  }: SearchMeter) {
    const answered = await SandboxCommands.searches(workspace);

    // INVARIANT: nothing is awaited between reading `billed` and raising it, so meters running side by side bill each search once.
    const unbilled = answered - searches.billed;

    if (unbilled <= 0) return;

    searches.billed = answered;
    task.incrementCost(unbilled * SEARCH_CENTS);
    clock.spentCents += unbilled * SEARCH_CENTS;
  }
}

export const SearchServices = new Services();
