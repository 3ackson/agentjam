import type { Change } from "@agentjam/lib-harness";
import { create, MemoryRelay, type Agent } from "@agentjam/sdk";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AGENT_NAME } from "../src/agent/constants.js";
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

  beforeEach(async () => {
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

  it("decline anything but a change to a running task, saying how to ask for work", async () => {
    const reply = await requester.send(AGENT_NAME, "Can you fix my tests?");

    expect(reply.text).toContain("only takes changes to a task it's running");
  });
});
