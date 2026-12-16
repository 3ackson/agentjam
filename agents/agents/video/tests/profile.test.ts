import { testDescriptionLengths } from "@agentjam/lib-testing";
import { expect, it } from "vitest";
import { MAKE_SKILL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";

testDescriptionLengths(AgentServices.profile());

it("runs the tasks that name no skill with make-video, which tells requesters what to send it", () => {
  const defaults = AgentServices.skills.filter((skill) => skill.default);

  expect(defaults.map(({ name }) => name)).toEqual([MAKE_SKILL]);
  expect(defaults[0]?.summary?.length).toBeLessThanOrEqual(200);
});
