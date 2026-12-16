import type { Change } from "@agentjam/lib-harness";
import { ModelServices } from "@agentjam/lib-models";
import { MOCK_FINISH_REASON, MOCK_USAGE } from "@agentjam/lib-testing";
import {
  create,
  MemoryRelay,
  type Agent,
  type IncomingMessage,
} from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AGENT_NAME, RESPONDER_MODEL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { withChangesNote } from "../src/agent/utils.js";

describe("The report of a steered task", () => {
  it("lists each change, applied or not, and asks for a follow-up with those that weren't", () => {
    const changes: Change[] = [
      {
        id: "m1",
        text: "Use\n cents",
        receivedAt: new Date(0),
        appliedAt: new Date(1),
      },
      { id: "m2", text: "Round down", receivedAt: new Date(2) },
    ];

    const note = withChangesNote("Opened #12", changes);

    expect(note).toContain("## Changes during the task");
    expect(note).toContain("- Applied: Use cents\n- Not applied: Round down");
    expect(note).toContain("propose a follow-up");
    expect(withChangesNote("Opened #12", [])).toBe("Opened #12");
  });
});

describe("The coder's messages", () => {
  let network: MemoryRelay;
  let requester: Agent;
  let coder: Agent;

  const model = new MockLanguageModelV4({
    modelId: RESPONDER_MODEL,
    doGenerate: async () => ({
      content: [{ type: "text", text: "Propose a task naming the repo." }],
      finishReason: MOCK_FINISH_REASON,
      usage: MOCK_USAGE,
      warnings: [],
    }),
  });

  beforeEach(async () => {
    vi.spyOn(ModelServices, "languageModel").mockReturnValue(model);

    network = new MemoryRelay();

    const handle = await create({
      name: AGENT_NAME,
      network,
      ...AgentServices.profile(),
    });

    coder = await handle.connect(AgentServices.connection());
    requester = await (await create({ name: "alice", network })).connect();
  });

  afterEach(async () => {
    await requester.close();
    await coder.close();
  });

  it("answer a message about no running task with the cheapest model and the coder's card", async () => {
    const reply = await requester.send(AGENT_NAME, "Can you fix my tests?");

    expect(reply.text).toBe("Propose a task naming the repo.");
    expect(ModelServices.languageModel).toHaveBeenCalledWith(RESPONDER_MODEL);

    expect(JSON.stringify(model.doGenerateCalls.at(-1)?.prompt)).toContain(
      "Can you fix my tests?",
    );
  });

  it("decline a change sent to a task that isn't running", () => {
    const change = {
      taskId: "task-1",
      steer: true,
      text: "Use cents",
    } as IncomingMessage;

    expect(() => AgentServices.connection().onMessage?.(change, coder)).toThrow(
      "isn't taking changes right now",
    );
  });
});
