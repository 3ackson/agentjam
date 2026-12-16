import { testDescriptionLengths } from "@agentjam/lib-testing";
import { describe, expect, it } from "vitest";
import { OPEN_SKILL, PROSPECT_SKILL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";

const TEXT_READERS = [PROSPECT_SKILL, OPEN_SKILL];

testDescriptionLengths(AgentServices.profile());

describe("skill descriptions", () => {
  it("tell requesters that only prospect and the default skill read the task's text", () => {
    const { skills = [] } = AgentServices.profile();
    const prospect = skills.find(({ name }) => name === PROSPECT_SKILL);
    const open = skills.find(({ name }) => name === OPEN_SKILL);
    const others = skills.filter(({ name }) => !TEXT_READERS.includes(name));

    expect(prospect?.description).toContain(
      "The task's text is the request when the input has none",
    );

    expect(open?.description).toContain("The task's text is the request");
    expect(others.length).toBeGreaterThan(0);

    for (const { description } of others) {
      expect(description).toContain("The task's text isn't read");
    }
  });
});
