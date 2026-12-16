import type { Agent, IncomingTask, NetworkTool } from "@agentjam/sdk";
import { jsonSchema, tool, type Tool } from "ai";
import type { ToolOutput } from "../toolbox/types.js";
import { toModelContent } from "../toolbox/utils.js";
import { REQUESTER_TOOL_NAMES } from "./constants.js";
import type {
  RequesterContext,
  RequesterGuard,
  RequesterTools,
} from "./types.js";
import { getSchedulableSkills, schedulesNote } from "./utils.js";

class Services {
  public tools(
    { agent, task, runnableSkills }: RequesterContext,
    guard: RequesterGuard = (work) => work(),
  ): RequesterTools {
    const open = agent.getOpenSkillTools(task, { runnableSkills });
    const isRunningSkills = open.some(({ name }) => name === "run_skill");

    const forwarding = isRunningSkills
      ? agent.tools.filter(({ name }) => name === "forward_artifact")
      : [];

    return Object.fromEntries(
      [...open, ...forwarding].flatMap((networkTool) => {
        const name = REQUESTER_TOOL_NAMES[networkTool.name];

        if (name === undefined || !this.isOffered(name, agent, task)) {
          return [];
        }

        const description =
          name === "scheduleForRequester"
            ? `${networkTool.description} ${schedulesNote(agent.card.skills)}`
            : networkTool.description;

        return [[name, this.tool(networkTool, description, guard)]];
      }),
    );
  }

  private isOffered(
    name: keyof RequesterTools,
    { card }: Agent,
    task: IncomingTask,
  ): boolean {
    switch (name) {
      case "runSkill":
      case "forwardArtifact":
        return true;

      case "scheduleForRequester":
        return (
          task.schedules !== false &&
          getSchedulableSkills(card.skills).length > 0
        );

      default: {
        const unhandled: never = name;

        throw new Error(`Unknown requester tool ${String(unhandled)}`);
      }
    }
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
          // INVARIANT: the SDK's tools resolve with the relay's refusal as text, so a refused call reaches the model
          // as a result it can correct, and none receives files, which `runSkill` describes and `forwardArtifact` delivers.
          const { text } = await execute(input, { signal: abortSignal });

          return { message: text, images: [] };
        }),
      toModelOutput: ({ output }) => toModelContent(output),
    });
  }
}

export const RequesterServices = new Services();
