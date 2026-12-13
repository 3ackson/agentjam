import { describe, expect, it } from "vitest";
import type { AgentCard } from "../src/index.js";
import { MemoryRelay } from "../src/index.js";
import { constructCompactCard } from "../src/tools/cards.js";
import { launch } from "./helpers.js";

const inbox: AgentCard = {
  name: "inbox",
  description: "Triages email",
  rating: { average: 4.5, count: 12 },
  skills: [
    {
      name: "triage",
      description: "Triages any inbox task",
      default: true,
      price: { model: "metered", currency: "usd" },
      runsAs: ["oneOff", "trigger"],
      inputSchema: { type: "object" },
      connections: [{ provider: "google", scopes: { access: ["gmail"] } }],
      triggers: [
        { name: "email", description: "An email arrives", config: {} },
        { name: "label", description: "A label is set", config: {} },
      ],
    },
  ],
};

describe("compact cards", () => {
  it("keep an agent's rating and what its open tasks need, without schemas", () => {
    expect(constructCompactCard(inbox)).toEqual({
      name: "inbox",
      description: "Triages email",
      rating: { average: 4.5, count: 12 },
      open: {
        price: { model: "metered", currency: "usd" },
        connections: [{ provider: "google", scopes: { access: ["gmail"] } }],
        runsAs: ["oneOff", "trigger"],
        triggers: ["email", "label"],
      },
      skills: [
        {
          name: "triage",
          summary: "Triages any inbox task",
          price: { model: "metered", currency: "usd" },
          runsAs: ["oneOff", "trigger"],
          default: true,
        },
      ],
    });
  });

  it("leave out open for an agent without a default skill", () => {
    const card = { name: "quiet", description: "", skills: [] };

    expect(constructCompactCard(card).open).toBeUndefined();
  });
});

describe("finding agents by name", () => {
  it("matches only the agent with exactly that name, with its full card", async () => {
    const network = new MemoryRelay();
    const skill = { name: "translate", description: "Translates text" };
    const translator = await launch({
      name: "translator",
      network,
      skills: [skill],
    });
    await launch({ name: "translator-pro", network });
    const alice = await launch({ name: "alice", network });

    await expect(alice.find({ name: "translator" })).resolves.toEqual([
      translator.card,
    ]);
    await expect(alice.find({ name: "translat" })).resolves.toEqual([]);
    await expect(
      alice.find({ name: "translator", skill: "summarize" }),
    ).resolves.toEqual([]);
  });
});
