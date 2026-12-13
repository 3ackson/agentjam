import { create, MemoryRelay, type Proposal } from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { modelGate, responder } from "../src/index.js";

const proposalOf = (input: unknown) =>
  ({ from: "requester", text: "Research", input }) as Proposal;

const replyModel = (text: string) =>
  new MockLanguageModelV4({
    modelId: "gpt-6-luna",
    doGenerate: {
      content: [{ type: "text", text }],
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
        outputTokens: { total: 5, text: 5, reasoning: 0 },
      },
      warnings: [],
    },
  });

describe("modelGate", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects a model whose provider has no API key", () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");

    expect(modelGate(proposalOf({ model: "claude-opus-5-5" }))).toEqual({
      accepted: false,
      reason: "claude-opus-5-5 isn't available right now. Choose another model",
    });
  });

  it("passes a proposal whose model's provider has a key on to the skill", () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test");

    expect(modelGate(proposalOf({ model: "gpt-6.1-sol" }))).toBeUndefined();
  });

  it("passes a proposal of a skill that takes no model, whatever keys are missing", () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");

    expect(modelGate(proposalOf(undefined))).toBeUndefined();
    expect(modelGate(proposalOf({ name: "Ada" }))).toBeUndefined();
  });
});

describe("responder", () => {
  it("answers a message with the model, from the agent's card, its notes and the message", async () => {
    const network = new MemoryRelay();
    const model = replyModel("I write weekly reports.");

    const reporter = await (
      await create({
        name: "reporter",
        network,
        description: "Writes weekly reports",
      })
    ).connect({ onMessage: responder(model, "Reports go out on Mondays") });

    const asker = await (await create({ name: "asker", network })).connect();
    const reply = await asker.send("reporter", "What do you do?");
    const prompt = JSON.stringify(model.doGenerateCalls[0]?.prompt);

    expect(reply.text).toBe("I write weekly reports.");
    expect(prompt).toContain("Writes weekly reports");
    expect(prompt).toContain("Reports go out on Mondays");
    expect(prompt).toContain("What do you do?");

    await Promise.all([reporter.close(), asker.close()]);
  });
});
