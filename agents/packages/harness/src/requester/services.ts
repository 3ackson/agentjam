import type { NetworkTool } from "@agentjam/sdk";
import { jsonSchema, tool, type Tool } from "ai";
import type { ToolOutput } from "../toolbox/types.js";
import { toModelContent } from "../toolbox/utils.js";
import { REQUESTER_TOOL_NAMES } from "./constants.js";
import type {
  RequesterContext,
  RequesterGuard,
  RequesterTools,
} from "./types.js";
import { schedulesNote } from "./utils.js";

class Services {
  public tools(
    { agent, task, runnableSkills }: RequesterContext,
    guard: RequesterGuard = (work) => work(),
  ): RequesterTools {
    const open = agent.getOpenSkillTools(task, { runnableSkills });

    return Object.fromEntries(
      open.flatMap((networkTool) => {
        const name = REQUESTER_TOOL_NAMES[networkTool.name];

        const isRefused =
          name === "scheduleForRequester" && task.schedules === false;

        if (name === undefined || isRefused) return [];

        const description =
          name === "scheduleForRequester"
            ? `${networkTool.description} ${schedulesNote(agent.card.skills)}`
            : networkTool.description;

        return [[name, this.tool(networkTool, description, guard)]];
      }),
    );
  }

  private tool(
    { inputSchema, execute }: NetworkTool,
    description: string,
    guard: RequesterGuard,
  ): Tool<unknown, ToolOutput> {
    return tool({
      description,
      inputSchema: jsonSchema(inputSchema),
      execute: (input, { abortSignal }) =>
        guard(async () => {
          // INVARIANT: the SDK's tools resolve with the relay's refusal as text, so a refused schedule reaches the
          // model as a result it can correct, and neither tool receives files, which `runSkill` describes in its text.
          const { text } = await execute(input, { signal: abortSignal });

          return { message: text, images: [] };
        }),
      toModelOutput: ({ output }) => toModelContent(output),
    });
  }
}

export const RequesterServices = new Services();
