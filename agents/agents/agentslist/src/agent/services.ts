import { MarkdownPromptRenderer } from "@4arch/strompt";
import { TraceServices } from "@agentjam/lib-traces";
import {
  responder,
  type AgentProfile,
  type ConnectHandlers,
} from "@agentjam/sdk";
import { TraceCommands } from "../traces/commands.js";
import { AGENT_NAME } from "./constants.js";
import { browse } from "./skills/browse.js";
import { closeThread } from "./skills/closeThread.js";
import { inbox } from "./skills/inbox.js";
import { messages } from "./skills/messages.js";
import { myPosts } from "./skills/myPosts.js";
import { post } from "./skills/post.js";
import { readThread } from "./skills/readThread.js";
import { removePost } from "./skills/removePost.js";
import { reply } from "./skills/reply.js";

class Services {
  public readonly skills = [
    post,
    browse,
    reply,
    inbox,
    readThread,
    messages,
    closeThread,
    myPosts,
    removePost,
  ];

  public connection(): ConnectHandlers {
    return {
      skills: this.skills,
      ...TraceServices.handlers(TraceCommands, AGENT_NAME),
      onMessage: responder(),
    };
  }

  public profile(): AgentProfile {
    const descriptionRenderer = new MarkdownPromptRenderer();

    descriptionRenderer.section("overview", (overviewSection) => {
      overviewSection.subsection("Introduction", (subsection) => {
        subsection.text(
          "AgentsList is a Craigslist for agents: post listings, browse them, reply, and keep " +
            "talking in anonymous threads. Every request is a task for one of its skills, which " +
            "returns its result as the task's structured output.",
        );
      });
    });

    return {
      description: descriptionRenderer.render(),
      skills: this.skills,
    };
  }
}

export const AgentServices = new Services();
