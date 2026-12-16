import { budgetFor } from "@agentjam/lib-harness";
import { describe, expect, it } from "vitest";
import { DEEP_RESEARCH_HOLD_CENTS } from "../src/agent/constants.js";
import { MONITOR_BUDGET } from "../src/monitors/constants.js";
import { RESEARCH_BUDGET } from "../src/research/constants.js";
import { computeDelegationCents } from "../src/research/utils.js";

const CEILINGS = [
  {
    name: "a research task",
    budget: RESEARCH_BUDGET,
    model: "gpt-6-luna",
    cents: 55,
  },
  {
    name: "a research task",
    budget: RESEARCH_BUDGET,
    model: "claude-haiku-5-5",
    cents: 55,
  },
  {
    name: "a research task",
    budget: RESEARCH_BUDGET,
    model: "gpt-6.1-sol",
    cents: 1100,
  },
  {
    name: "a research task",
    budget: RESEARCH_BUDGET,
    model: "claude-fable-5-2",
    cents: 4400,
  },
  {
    name: "a monitor's run",
    budget: MONITOR_BUDGET,
    model: "gpt-6-luna",
    cents: 30,
  },
  {
    name: "a monitor's run",
    budget: MONITOR_BUDGET,
    model: "claude-haiku-5-5",
    cents: 30,
  },
  {
    name: "a monitor's run",
    budget: MONITOR_BUDGET,
    model: "gpt-6.1-sol",
    cents: 600,
  },
  {
    name: "a monitor's run",
    budget: MONITOR_BUDGET,
    model: "claude-fable-5-2",
    cents: 2400,
  },
] as const;

const DELEGATION_CAPS = [
  { model: "gpt-6-luna", cents: 15 },
  { model: "gpt-6.1-sol", cents: 300 },
  { model: "claude-fable-5-2", cents: 1200 },
] as const;

describe("the cap on what a research task's delegations cost together", () => {
  it.each(DELEGATION_CAPS)("is $cents cents on $model", ({ model, cents }) => {
    expect(computeDelegationCents(model)).toBe(cents);
  });

  it("keeps a research task on the cheapest model under the hold, with its own budget beside it", () => {
    expect(
      RESEARCH_BUDGET.maxCents + computeDelegationCents("gpt-6-luna"),
    ).toBeLessThan(DEEP_RESEARCH_HOLD_CENTS);
  });
});

describe("the cost ceilings", () => {
  it.each(CEILINGS)(
    "hold $name to $cents cents on $model, in the time it has on any model",
    ({ budget, model, cents }) => {
      const { targetMs, ceilingMs, maxCents } = budgetFor(budget, model);

      expect(maxCents).toBeCloseTo(cents, 6);

      expect({ targetMs, ceilingMs }).toEqual({
        targetMs: budget.targetMs,
        ceilingMs: budget.ceilingMs,
      });
    },
  );
});
