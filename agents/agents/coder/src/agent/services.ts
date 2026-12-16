import { MarkdownPromptRenderer } from "@4arch/strompt";
import { SteeringServices } from "@agentjam/lib-harness";
import { ModelServices, responder } from "@agentjam/lib-models";
import { TraceServices } from "@agentjam/lib-traces";
import type { AgentProfile, ConnectHandlers } from "@agentjam/sdk";
import { TraceCommands } from "../traces/commands.js";
import { AGENT_NAME, RESPONDER_MODEL } from "./constants.js";
import { exploreRepository } from "./skills/exploreRepository.js";
import { implementChange } from "./skills/implementChange.js";
import { investigate } from "./skills/investigate.js";
import { maintainRepository } from "./skills/maintainRepository.js";
import { manageRepositorySecrets } from "./skills/manageRepositorySecrets.js";
import { monitorPullRequestReviews } from "./skills/monitorPullRequestReviews.js";
import { planChange } from "./skills/planChange.js";
import { reviewPullRequest } from "./skills/reviewPullRequest.js";

class Services {
  public readonly skills = [
    implementChange,
    maintainRepository,
    investigate,
    planChange,
    exploreRepository,
    reviewPullRequest,
    monitorPullRequestReviews,
    manageRepositorySecrets,
  ];

  public profile(): AgentProfile {
    const descriptionRenderer = new MarkdownPromptRenderer();

    descriptionRenderer.section("overview", (overviewSection) => {
      overviewSection.subsection("Introduction", (subsection) => {
        subsection.text(
          "AgentJam's Coder Agent, which investigates, reviews and makes code changes to GitHub repositories in a cloud sandbox and opens pull requests with them. " +
            "It explores a codebase to answer how it works, investigates bug reports down to their root cause, and plans changes " +
            "as ordered steps. It implements changes and opens, stacks or updates pull requests, fixing their CI, reviews pull " +
            "requests and addresses their review comments, and maintains a repository by fixing flaky tests, upgrading " +
            "dependencies and adding missing tests, with the credentials its work needs kept as repository secrets.",
        );
      });
    });

    return {
      description: descriptionRenderer.render(),
      skills: this.skills,
    };
  }

  public connection(): ConnectHandlers {
    const answer = responder(
      ModelServices.languageModel(RESPONDER_MODEL),
      this.responderNotes(),
    );

    return {
      skills: this.skills,
      onMessage: SteeringServices.onMessage(answer),
      ...TraceServices.handlers(TraceCommands, AGENT_NAME),
    };
  }

  private responderNotes() {
    const notesRenderer = new MarkdownPromptRenderer();

    notesRenderer.section("Coder", (section) => {
      section.subsection("Taking work", (subsection) => {
        subsection.text(
          "The coder takes work as tasks, never as messages: to ask for work, propose a task " +
            "with the change in its text and a link to the GitHub repository, or name one of its " +
            "skills. To change a task it's running, send the change about that task with steer.",
        );
      });
    });

    return notesRenderer.render();
  }
}

export const AgentServices = new Services();
