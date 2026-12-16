import { describe, expect, it, vi } from "vitest";
import type {
  Agent,
  AgentCard,
  IncomingMessage,
  RemoteFile,
  ResponderModel,
  TaskRecap,
} from "../src/index.js";
import { MemoryRelay, responder } from "../src/index.js";
import { launch, openSkill } from "./helpers.js";

const logos: AgentCard = {
  name: "bob",
  description: "Designs logos",
  skills: [
    {
      name: "open",
      description: "Takes any design task",
      default: true,
      price: { model: "flat", amountCents: 500, currency: "usd" },
    },
    {
      name: "brand",
      summary: "Builds a brand kit",
      description: "Builds a full brand kit from a logo and a palette",
      price: {
        model: "metered",
        currency: "usd",
        typicalCents: { low: 100, high: 900 },
        note: "by the asset",
      },
      runsAs: ["oneOff", "cron"],
      connections: [
        { provider: "google", scopes: {} },
        { provider: "figma", scopes: {}, optional: true },
      ],
      triggers: [{ name: "upload", description: "A logo upload", config: {} }],
    },
    {
      name: "audit",
      description: "Audits brand use",
      price: { model: "metered", currency: "usd" },
    },
    { name: "drafts", description: "Drafts privately", visibility: "private" },
  ],
};

const logosMarkdown = [
  "# bob",
  "Designs logos",
  [
    "## Skills",
    "- **open** (default): Takes any design task (price: 500 cents a task)",
    "- **brand**: Builds a brand kit (price: metered, typically 100 to 900 cents (by the asset); runs as: oneOff, cron; needs: google; may use: figma; triggers: upload)",
    "- **audit**: Audits brand use (price: metered)",
  ].join("\n"),
  'To hand me work, propose a task to "bob". Name one of my skills, or none for an open task, which my "open" skill takes.',
].join("\n\n");

const quiet: TaskRecap = {
  id: "t1",
  requester: "alice",
  text: "Design a logo",
  attachments: [],
  status: "working",
  updates: [],
  artifacts: [],
  history: [],
  omitted: [],
  createdAt: new Date("2026-01-05T08:00:00.000Z"),
};

const recap: TaskRecap = {
  ...quiet,
  status: "failed",
  error: "Out of ink",
  updates: ["Sketching", "Inking"],
  artifacts: [
    { id: "a1", type: "text", text: "Sketch 2", read: async () => "Sketch 2" },
    { id: "a2", type: "file", name: "logo.png" } as RemoteFile,
  ],
};

const messageOf = (
  details: Partial<IncomingMessage> = {},
): IncomingMessage => ({
  id: "m2",
  from: "alice",
  to: "bob",
  conversationId: "c",
  text: "What do you charge?",
  history: [],
  attachments: [],
  ...details,
});

/** Answers `message` to the agent with `card`, as a responder with `options` would. */
const answer = (
  message: IncomingMessage,
  options?: Parameters<typeof responder>[0],
  card = logos,
) => responder(options)(message, { card } as Agent);

describe("responder", () => {
  it("answers with the agent's card and how to propose it work", async () => {
    await expect(answer(messageOf())).resolves.toBe(logosMarkdown);
  });

  it("shows the agent its own private skills", async () => {
    await expect(answer(messageOf({ from: "bob" }))).resolves.toContain(
      "- **drafts**: Drafts privately (price: free)",
    );
  });

  it("explains that an agent without a default skill takes no open tasks", async () => {
    const card = { ...logos, skills: logos.skills.slice(1) };

    await expect(answer(messageOf(), {}, card)).resolves.toContain(
      'propose a task to "bob" naming one of my skills, since I take no open tasks.',
    );
  });

  it("leaves out what an agent without a description or skills lacks", async () => {
    await expect(
      answer(messageOf(), {}, { name: "bob", description: "", skills: [] }),
    ).resolves.toBe(
      '# bob\n\nTo hand me work, propose a task to "bob" naming one of my skills, since I take no open tasks.',
    );
  });

  it("answers a message about a task with the task's recap", async () => {
    await expect(
      answer(messageOf({ taskId: "t1", task: recap })),
    ).resolves.toBe(
      [
        "# Task t1",
        "Design a logo",
        "Status: failed (Out of ink)",
        "Latest update: Inking",
        "## Results\n\nSketch 2",
      ].join("\n\n"),
    );
  });

  it("leaves a quiet task's updates and results out of its recap", async () => {
    await expect(answer(messageOf({ task: quiet }))).resolves.toBe(
      "# Task t1\n\nDesign a logo\n\nStatus: working",
    );
  });

  it("asks a model with the card, the notes and the conversation", async () => {
    const model = vi.fn<ResponderModel>(() => "Five dollars");
    const message = messageOf({
      history: [
        { id: "m1", from: "alice", to: "bob", conversationId: "c", text: "Hi" },
        {
          id: "r1",
          from: "bob",
          to: "alice",
          conversationId: "c",
          text: "Hello",
        },
      ],
    });

    await expect(
      answer(message, { model, notes: "Closed on Sundays" }),
    ).resolves.toBe("Five dollars");

    const [request, signal] = model.mock.calls[0]!;
    expect(request.system).toContain(JSON.stringify(logosMarkdown));
    expect(request.system).toContain('<notes>"Closed on Sundays"</notes>');
    expect(request.system).toContain("call each skill by its name on the card");
    expect(request.system).not.toContain("<task>");
    expect(request.prompt).toBe(
      [
        '<conversation>[{"from":"alice","text":"Hi"},{"from":"bob","text":"Hello"}]</conversation>',
        '<message>{"from":"alice","text":"What do you charge?"}</message>',
      ].join("\n"),
    );
    expect(signal.aborted).toBe(false);
  });

  it("gives a model the recap of the task a message is about", async () => {
    const model = vi.fn<ResponderModel>(() => "It ran out of ink");

    await answer(messageOf({ task: recap }), { model });

    const [request] = model.mock.calls[0]!;
    expect(request.system).toContain("<task>");
    expect(request.system).toContain("Out of ink");
    expect(request.system).not.toContain("<notes>");
  });

  it("answers messages sent over the network", async () => {
    const network = new MemoryRelay();
    const bob = await launch({
      name: "bob",
      network,
      onMessage: responder(),
      skills: [openSkill(() => "Done")],
    });

    const alice = await launch({ name: "alice", network });

    const reply = await alice.send("bob", "Who are you?");
    expect(reply.text).toContain(
      "- **open** (default): Takes any task (price: free)",
    );

    await bob.close();
  });
});
