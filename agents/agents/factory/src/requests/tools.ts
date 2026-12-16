import { artifact, attachment, type Delegate } from "@agentjam/sdk";
import { tool, type ToolSet } from "ai";
import { EMAIL_ATTACHMENT_NAME } from "../bugReports/constants.js";
import {
  CODER_AGENT_NAME,
  EXPLORE_REPOSITORY_DELEGATE,
  IMPLEMENT_CHANGE_DELEGATE,
  REVIEW_PULL_REQUEST_DELEGATE,
  REVIEW_SUBSCRIPTION_DAYS,
} from "../coder/constants.js";
import { CoderServices } from "../coder/services.js";
import { IncidentServices } from "../incidents/services.js";
import { pullRequestReport } from "../incidents/utils.js";
import { MAX_LISTED_INCIDENTS, REVIEW_REPORT_NAME } from "./constants.js";
import {
  exploreRepositoryToolSchema,
  implementChangeToolSchema,
  listIncidentsToolSchema,
  reviewPullRequestToolSchema,
  type RequestLoop,
} from "./types.js";
import { describeIncident, runTimed } from "./utils.js";

class Tools {
  /**
   * The tools a request's loop works on the factory's own records and the coder agent with, each running
   * against the loop's clock. A coder task gets the request's files, all but the email, and the task's model.
   *
   * @param loop The request's task, agent, model and clock.
   * @return implementChange, exploreRepository, reviewPullRequest and listIncidents.
   */
  public tools(loop: RequestLoop): ToolSet {
    const { task, agent } = loop;
    const { model } = task.input;

    // INVARIANT: the email holds the sender's and recipients' addresses, which never reach the coder agent.
    const attachments = loop.files
      .filter(({ name }) => name !== EMAIL_ATTACHMENT_NAME)
      .map((file) => attachment(file, { name: file.name }));

    const coderTask = (delegate: Delegate, work: () => Promise<string>) =>
      runTimed(loop, async () => {
        await task.prepare([delegate]);

        return work();
      });

    return {
      implementChange: tool({
        description:
          `Has ${CODER_AGENT_NAME} make a change to a repository's code in its own sandbox and open a pull ` +
          "request with it, or push it to an open pull request. It waits for the pull request's CI unless " +
          `monitorCi is off, and addresses its review feedback for ${REVIEW_SUBSCRIPTION_DAYS} days. The requester gets its ` +
          "pull-request.md, and you get the same report.",
        inputSchema: implementChangeToolSchema,
        execute: ({ request, ...input }) =>
          coderTask(IMPLEMENT_CHANGE_DELEGATE, async () => {
            const { report } = await CoderServices.implementChange(
              agent,
              task,
              { ...input, model },
              request,
              { model: loop.model, attachments },
            );

            await task.deliver(pullRequestReport(report));

            return report;
          }),
      }),
      exploreRepository: tool({
        description:
          `Has ${CODER_AGENT_NAME} answer a question about a repository's code by reading it in its own ` +
          "sandbox, without changing anything. You get its answer, which reaches the requester only through yours.",
        inputSchema: exploreRepositoryToolSchema,
        execute: ({ question, ...input }) =>
          coderTask(EXPLORE_REPOSITORY_DELEGATE, () =>
            CoderServices.exploreRepository(
              agent,
              task,
              { ...input, model },
              question,
              { model: loop.model, attachments },
            ),
          ),
      }),
      reviewPullRequest: tool({
        description:
          `Has ${CODER_AGENT_NAME} review an open pull request of a repository, without changing it. The ` +
          `requester gets its ${REVIEW_REPORT_NAME}, and you get the same review.`,
        inputSchema: reviewPullRequestToolSchema,
        execute: ({ focus, ...input }) =>
          coderTask(REVIEW_PULL_REQUEST_DELEGATE, async () => {
            const { report } = await CoderServices.reviewPullRequest(
              agent,
              task,
              { ...input, model },
              focus,
              { model: loop.model, attachments },
            );

            await task.deliver(
              artifact(report, {
                name: REVIEW_REPORT_NAME,
                mimeType: "text/markdown",
              }),
            );

            return report;
          }),
      }),
      listIncidents: tool({
        description:
          `Lists the requester's latest ${MAX_LISTED_INCIDENTS} incidents of a repository, newest first: the ` +
          "errors, alerts, bug reports and issues the factory's skills investigated or fixed for them, with " +
          "each one's id, status, source and the links of its issue and pull request. An incident's id or " +
          "link names it to a skill such as Write Postmortem or Verify Fix.",
        inputSchema: listIncidentsToolSchema,
        execute: ({ repository }) =>
          runTimed(loop, async () => {
            const incidents = await IncidentServices.listLatest(
              task,
              repository,
              MAX_LISTED_INCIDENTS,
            );

            return incidents.length === 0
              ? `The factory has handled no incident in ${repository} for the requester.`
              : incidents.map(describeIncident).join("\n");
          }),
      }),
    };
  }
}

export const RequestTools = new Tools();
