import { testDescriptionLengths } from "@agentjam/lib-testing";
import { describe, expect, it } from "vitest";
import { PROSPECT_SKILL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";

testDescriptionLengths(AgentServices.profile());

describe("skill descriptions", () => {
  it("tell requesters that only prospect reads the task's text", () => {
    const { skills = [] } = AgentServices.profile();
    const prospect = skills.find(({ name }) => name === PROSPECT_SKILL);
    const others = skills.filter(({ name }) => name !== PROSPECT_SKILL);

    expect(prospect?.description).toContain(
      "The task's text is the request when the input has none",
    );

    expect(others.length).toBeGreaterThan(0);

    for (const { description } of others) {
      expect(description).toContain("The task's text isn't read");
    }
  });
});
