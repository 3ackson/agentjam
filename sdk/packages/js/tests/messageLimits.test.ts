import { afterEach, describe, expect, it, vi } from "vitest";
import type { MessageLimits } from "../src/index.js";
import {
  AgentJamError,
  HttpRelay,
  MemoryRelay,
  RateLimitedError,
  serveRelay,
} from "../src/index.js";
import { failureError, failureOf } from "../src/relay/frames.js";
import { aborted, failed, launch, openSkill } from "./helpers.js";

const hour = 60 * 60 * 1000;

/** Connects a "bob" that answers every message, and the senders named in `senders`, to a relay with `limits`. */
const connectBob = async (limits: MessageLimits, senders = ["alice"]) => {
  const network = new MemoryRelay({ messageLimits: limits });
  const bob = await launch({
    name: "bob",
    network,
    onMessage: () => "Hi",
    skills: [openSkill((task) => aborted(task.signal))],
  });

  const agents = await Promise.all(
    senders.map((name) => launch({ name, network })),
  );

  return { bob, agents };
};

describe("message limits", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("refuse a sender's messages past its limit for the hour", async () => {
    const {
      agents: [alice],
    } = await connectBob({ perPair: 2 });
    vi.useFakeTimers({ toFake: ["Date"] });

    await alice!.send("bob", "1");
    await alice!.send("bob", "2");
    const sending = alice!.send("bob", "3");

    await expect(sending).rejects.toThrow(
      '"bob" is taking no more messages from you right now; try again in 3600 seconds',
    );
    await expect(sending).rejects.toMatchObject({
      agent: "bob",
      retryAfterMs: hour,
    });
  });

  it("count each sender apart", async () => {
    const {
      agents: [alice, carol],
    } = await connectBob({ perPair: 1 }, ["alice", "carol"]);

    await alice!.send("bob", "1");

    await expect(carol!.send("bob", "1")).resolves.toMatchObject({
      text: "Hi",
    });
    await expect(alice!.send("bob", "2")).rejects.toThrow(RateLimitedError);
  });

  it("refuse every sender once the recipient took its limit", async () => {
    const {
      agents: [alice, carol],
    } = await connectBob({ perRecipient: 2 }, ["alice", "carol"]);

    await alice!.send("bob", "1");
    await carol!.send("bob", "1");

    await expect(alice!.send("bob", "2")).rejects.toThrow(RateLimitedError);
    await expect(carol!.send("bob", "2")).rejects.toThrow(RateLimitedError);
  });

  it("take messages again once the oldest leaves the hour", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const {
      agents: [alice],
    } = await connectBob({ perPair: 2 });

    await alice!.send("bob", "1");
    vi.setSystemTime(Date.now() + hour / 2);
    await alice!.send("bob", "2");

    await expect(alice!.send("bob", "3")).rejects.toThrow(
      new RateLimitedError("bob", hour / 2),
    );

    vi.setSystemTime(Date.now() + hour / 2 + 1);

    await expect(alice!.send("bob", "3")).resolves.toMatchObject({
      text: "Hi",
    });
  });

  it("don't count a refused message", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const {
      agents: [alice],
    } = await connectBob({ perPair: 1 });

    await alice!.send("bob", "1");
    await expect(alice!.send("bob", "2")).rejects.toThrow(RateLimitedError);
    vi.setSystemTime(Date.now() + hour + 1);

    await expect(alice!.send("bob", "2")).resolves.toMatchObject({
      text: "Hi",
    });
  });

  it("wait for the later of the two limits", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const {
      agents: [alice, carol],
    } = await connectBob({ perPair: 1, perRecipient: 2 }, ["alice", "carol"]);

    await carol!.send("bob", "1");
    vi.setSystemTime(Date.now() + hour / 4);
    await alice!.send("bob", "1");
    vi.setSystemTime(Date.now() + hour / 4);

    await expect(alice!.send("bob", "2")).rejects.toThrow(
      new RateLimitedError("bob", (hour * 3) / 4),
    );
  });

  it("leave messages about a task uncounted", async () => {
    const {
      agents: [alice],
    } = await connectBob({ perPair: 1, perRecipient: 1 });

    await alice!.send("bob", "1");
    const task = await alice!.propose("bob", "Wait");

    await expect(task.send("2")).resolves.toMatchObject({ text: "Hi" });
    await expect(task.send("3")).resolves.toMatchObject({ text: "Hi" });

    await task.cancel();
  });

  it("default to 1000 messages from each sender", async () => {
    const {
      agents: [alice],
    } = await connectBob({});

    for (let sent = 0; sent < 1000; sent++) await alice!.send("bob", "Hi");

    await expect(alice!.send("bob", "Hi")).rejects.toThrow(RateLimitedError);
  });

  it("refuse through send_message with the refusal's text", async () => {
    const {
      agents: [alice],
    } = await connectBob({ perPair: 1 });
    const sendMessage = alice!.tools.find(
      (tool) => tool.name === "send_message",
    )!;

    await sendMessage.execute({ agent: "bob", text: "1" });

    await expect(
      sendMessage.execute({ agent: "bob", text: "2" }),
    ).resolves.toMatchObject({
      text: failed(
        '"bob" is taking no more messages from you right now; try again in 3600 seconds',
      ),
    });
  });

  it("reach agents of a served relay as RateLimitedError", async () => {
    const server = await serveRelay(
      new MemoryRelay({ messageLimits: { perPair: 1 } }),
      { port: 0 },
    );
    const network = new HttpRelay({ url: server.url });
    const bob = await launch({ name: "bob", network, onMessage: () => "Hi" });
    const alice = await launch({ name: "alice", network });

    await alice.send("bob", "1");

    await expect(alice.send("bob", "2")).rejects.toMatchObject({
      name: "RateLimitedError",
      agent: "bob",
      retryAfterMs: expect.any(Number),
    });

    await Promise.all([alice.close(), bob.close()]);
    await server.close();
  });
});

describe("rate_limited failures", () => {
  const request = {
    type: "send" as const,
    ref: "r",
    envelope: {
      type: "message" as const,
      id: "m",
      to: "bob",
      conversationId: "c",
      text: "Hi",
    },
  };

  it("carry how long to wait", () => {
    expect(failureOf(new RateLimitedError("bob", 1500))).toEqual({
      code: "rate_limited",
      message:
        '"bob" is taking no more messages from you right now; try again in 2 seconds',
      retryAfterMs: 1500,
    });
  });

  it("become a RateLimitedError naming the recipient", () => {
    const error = failureError(
      {
        type: "failed",
        ref: "r",
        code: "rate_limited",
        message: "Slow down",
        retryAfterMs: 1500,
      },
      request,
    );

    expect(error).toEqual(new RateLimitedError("bob", 1500));
    expect(error).toMatchObject({ retryAfterMs: 1500 });
  });

  it("become a plain error without a wait", () => {
    expect(
      failureError(
        {
          type: "failed",
          ref: "r",
          code: "rate_limited",
          message: "Slow down",
        },
        request,
      ),
    ).toEqual(new AgentJamError("Slow down"));
  });
});
