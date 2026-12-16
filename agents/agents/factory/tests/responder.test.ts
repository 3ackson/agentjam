import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AGENT_ADDRESS, RESPONDER_MODEL } from "../src/agent/constants.js";
import { textStep } from "./fakes.js";
import { connectFactoryNetwork, type FactoryNetwork } from "./network.js";

const { stubOAuth } = vi.hoisted(() => ({
  stubOAuth: (provider: string) => ({
    provider,
    scopes: ["test"],
    authorize: async () => undefined,
    token: async () => `${provider}-test-token`,
    release: async () => {},
    watch: () => () => {},
  }),
}));

vi.mock("../src/connections/constants.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  githubOAuth: stubOAuth("github"),
  atlassianOAuth: stubOAuth("atlassian"),
  sentryOAuth: stubOAuth("sentry"),
  pagerDutyOAuth: stubOAuth("pagerduty"),
}));

const REPLY = "Send me any request about a repository.";

describe("the factory's responder", () => {
  let network: FactoryNetwork;

  afterEach(async () => {
    await network.close();
  });

  it("answers other agents' messages on the cheapest model", async () => {
    network = await connectFactoryNetwork(
      new MockLanguageModelV4({
        modelId: RESPONDER_MODEL,
        doGenerate: async () => textStep(REPLY),
      }),
    );

    const reply = await network.requester.send(
      AGENT_ADDRESS,
      "What can you do?",
    );

    expect(reply.text).toBe(REPLY);
    expect(network.connectModels).toEqual([RESPONDER_MODEL]);
    expect(network.chosenModels).toEqual([]);
  });
});
