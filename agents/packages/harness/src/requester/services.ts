import type { Agent, IncomingTask, NetworkTool } from "@agentjam/sdk";
import { jsonSchema, tool, type Tool } from "ai";
import type { ToolOutput } from "../toolbox/types.js";
import { toModelContent } from "../toolbox/utils.js";
import {
  FOLLOW_UP_FIELD,
  FOLLOW_UP_REFUSAL,
  REQUESTER_TOOL_NAMES,
} from "./constants.js";
import type {
  RequesterContext,
  RequesterGuard,
  RequesterTools,
} from "./types.js";
import {
  fillMissingInput,
  getSchedulableSkills,
  hasField,
  omitField,
  schedulesNote,
} from "./utils.js";

class Services {
  public tools(
    context: RequesterContext,
    guard: RequesterGuard = (work) => work(),
  ): RequesterTools {
    return Object.fromEntries(
      this.networkTools(context).map((networkTool) => [
        networkTool.name,
        this.tool(networkTool, guard),
      ]),
    );
  }

  public networkTools({
    agent,
    task,
    runnableSkills,
  }: RequesterContext): NetworkTool[] {
    const open = agent.getOpenSkillTools(task, { runnableSkills });
    const isRunningSkills = open.some(({ name }) => name === "run_skill");

    const forwarding = isRunningSkills
      ? agent.tools.filter(({ name }) => name === "forward_artifact")
      : [];

    return [...open, ...forwarding].flatMap((networkTool) => {
      const name = REQUESTER_TOOL_NAMES[networkTool.name];

      if (name === undefined || !this.isOffered(name, agent, task)) return [];

      return [this.adaptTool(name, networkTool, agent)];
    });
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

  private adaptTool(
    name: keyof RequesterTools,
    networkTool: NetworkTool,
    { card }: Agent,
  ): NetworkTool {
    const { description, inputSchema, execute } = networkTool;

    switch (name) {
      case "runSkill":
        return {
          ...networkTool,
          name,
          execute: (input, options) =>
            execute(fillMissingInput(input, card.skills), options),
        };

      case "forwardArtifact":
        return { ...networkTool, name };

      // WARNING: a follow-up hands each run's results to any agent the model names, so a model a task's text
      // misleads could send them anywhere, which is why this tool never starts one.
      case "scheduleForRequester":
        return {
          name,
          description: `${description} ${schedulesNote(card.skills)}`,
          inputSchema: omitField(inputSchema, FOLLOW_UP_FIELD),
          execute: async (input, options) =>
            hasField(input, FOLLOW_UP_FIELD)
              ? { text: FOLLOW_UP_REFUSAL, files: [] }
              : execute(fillMissingInput(input, card.skills), options),
        };

      default: {
        const unhandled: never = name;

        throw new Error(`Unknown requester tool ${String(unhandled)}`);
      }
    }
  }

  private tool(
    { description, inputSchema, execute }: NetworkTool,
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
