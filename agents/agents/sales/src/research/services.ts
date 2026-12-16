import { SteeringServices } from "@agentjam/lib-harness";
import { TraceServices } from "@agentjam/lib-traces";
import type { Agent } from "@agentjam/sdk";
import { RESEARCH_AGENT_NAME, RESEARCH_SKILL } from "./constants.js";
import type { ResearchOptions } from "./types.js";
import { computeResearchPriceCents } from "./utils.js";

class Services {
  public async research(
    agent: Agent,
    request: string,
    { model, signal, attachments = [], forwardFrom }: ResearchOptions,
  ): Promise<string> {
    const task = await agent.propose(RESEARCH_AGENT_NAME, request, {
      skill: RESEARCH_SKILL,
      input: { model },
      attachments,
      maxPriceCents: computeResearchPriceCents(model),
      signal,
    });

    // INVARIANT: the relay adds what the research was charged to the cost of the task that needs it, so the
    // caller never bills it itself.
    const artifacts = forwardFrom
      ? await SteeringServices.forward(
          forwardFrom.task,
          task,
          { model: forwardFrom.model, brief: request },
          {
            onApplied: (change) =>
              TraceServices.record(forwardFrom.task, { change }),
          },
        )
      : await task.result();

    return artifacts
      .map((artifact) =>
        artifact.type === "text" ? artifact.text : `[file ${artifact.name}]`,
      )
      .join("\n\n");
  }
}

export const ResearchServices = new Services();
