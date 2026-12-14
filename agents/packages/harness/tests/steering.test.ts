import {
  accept,
  AgentDeclinedError,
  create,
  MemoryRelay,
  MessagesNotAcceptedError,
  type Agent,
  type IncomingMessage,
} from "@agentjam/sdk";
import { setTimeout } from "node:timers/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_STEERING_ROUNDS,
  STEER_SUBTASK_TOOL,
  STEERING_POLL_INTERVAL_MS,
} from "../src/steering/constants.js";
import { SteeringServices } from "../src/steering/services.js";
import type { Change } from "../src/steering/types.js";
import { changesNote } from "../src/steering/utils.js";
import {
  promptText,
  scriptedModel,
  steeredTask,
  textStep,
  toolCallStep,
} from "./fakes.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("A task's steering", () => {
  it("takes each change from the task's inbox as it polls, and saves every change so far", async () => {
    vi.useFakeTimers();

    const { task, steer } = steeredTask();
    const save = vi.fn(async () => undefined);
    const steering = SteeringServices.start(task, { save });

    steer("m1", "Use cents");
    await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);

    expect(steering.changes).toEqual([
      { id: "m1", text: "Use cents", receivedAt: expect.any(Date) },
    ]);

    expect(save).toHaveBeenCalledWith(steering.changes);

    await SteeringServices.end(task);
  });

  it("hands a pending change out once, until it's released, and reports it once applied", async () => {
    const { task, steer } = steeredTask();
    const save = vi.fn(async (_changes: Change[]) => undefined);
    const onApplied = vi.fn();
    const steering = SteeringServices.start(task, { save, onApplied });

    steer("m1", "Use cents");

    const taken = await steering.takePending();
    const retaken = await steering.takePending();

    steering.release(taken);
    const released = await steering.takePending();
    await steering.markApplied(released);

    expect(taken.map(({ text }) => text)).toEqual(["Use cents"]);
    expect(retaken).toEqual([]);
    expect(released).toEqual(taken);
    expect(await steering.hasPending()).toBe(false);

    expect(save.mock.lastCall?.[0]).toEqual([
      expect.objectContaining({ appliedAt: expect.any(Date) }),
    ]);

    expect(onApplied).toHaveBeenCalledWith(
      expect.objectContaining({ id: "m1", text: "Use cents" }),
    );

    await SteeringServices.end(task);
  });

  it("says synchronously whether a change is pending, taking what has arrived", async () => {
    const { task, steer } = steeredTask();
    const save = vi.fn(async () => undefined);
    const steering = SteeringServices.start(task, { save });

    const before = steering.isPending();
    steer("m1", "Use cents");
    const after = steering.isPending();
    await SteeringServices.end(task);

    expect(before).toBe(false);
    expect(after).toBe(true);
    expect(steering.changes.map(({ id }) => id)).toEqual(["m1"]);
    expect(save).toHaveBeenCalledOnce();
  });

  it("hands a listener the changes already pending and each one that arrives while it listens", async () => {
    vi.useFakeTimers();

    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);
    const heard: string[][] = [];

    steer("m1", "Use cents");

    await steering.listen(async (changes) => {
      heard.push(changes.map(({ text }) => text));
    });

    steer("m2", "Round down");
    await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);
    await steering.listen(undefined);
    steer("m3", "Keep the sign");
    await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);

    expect(heard).toEqual([["Use cents"], ["Round down"]]);
    expect((await steering.takePending()).map(({ id }) => id)).toEqual(["m3"]);

    await SteeringServices.end(task);
  });

  it("leaves a change pending when the listener fails on it", async () => {
    const { task, steer } = steeredTask();
    const steering = SteeringServices.start(task);

    vi.spyOn(console, "error").mockImplementation(() => {});
    steer("m1", "Use cents");

    await steering.listen(async () => {
      throw new Error("sandbox gone");
    });

    expect(await steering.hasPending()).toBe(true);

    await SteeringServices.end(task);
  });

  it("replays the unapplied changes an earlier attempt saved", async () => {
    const { task } = steeredTask();

    const replayed: Change[] = [
      {
        id: "m1",
        text: "Use cents",
        receivedAt: new Date(0),
        appliedAt: new Date(1),
      },
      { id: "m2", text: "Round down", receivedAt: new Date(2) },
    ];

    const steering = SteeringServices.start(task, { replayed });

    expect((await steering.takePending()).map(({ id }) => id)).toEqual(["m2"]);
    expect(SteeringServices.find(task)).toBe(steering);

    await SteeringServices.end(task);

    expect(SteeringServices.find(task)).toBeUndefined();
  });

  it(`allows ${MAX_STEERING_ROUNDS} rounds of applying changes after the work was accepted`, async () => {
    const { task } = steeredTask();
    const steering = SteeringServices.start(task);

    const rounds = Array.from({ length: MAX_STEERING_ROUNDS + 1 }, () =>
      steering.claimRound(),
    );

    expect(rounds.filter(Boolean)).toHaveLength(MAX_STEERING_ROUNDS);
    expect(rounds.at(-1)).toBe(false);

    await SteeringServices.end(task);
  });
});

describe("SteeringServices.during", () => {
  it("steers the task while its work runs, then tells the requester which changes came too late", async () => {
    const { task, steer, update } = steeredTask();

    const result = await SteeringServices.during(task, {}, async (steering) => {
      steer("m1", "Use cents");
      await steering.markApplied(await steering.takePending());
      steer("m2", "Round down");

      return "done";
    });

    expect(result).toBe("done");
    expect(SteeringServices.find(task)).toBeUndefined();
    expect(update).toHaveBeenCalledOnce();
    expect(update.mock.lastCall?.[0]).toContain('"Round down"');
    expect(update.mock.lastCall?.[0]).not.toContain("Use cents");
  });

  it("reuses the steering an enclosing call opened, which alone reports the late changes", async () => {
    const { task, steer, update } = steeredTask();

    await SteeringServices.during(task, {}, async (outer) => {
      await SteeringServices.during(task, {}, async (inner) => {
        expect(inner).toBe(outer);
      });

      expect(SteeringServices.find(task)).toBe(outer);

      steer("m1", "Use cents");
      await outer.hasPending();
    });

    expect(update).toHaveBeenCalledOnce();
  });

  it("keeps the steering open until the last of the calls running side by side ends", async () => {
    const { task, steer, update } = steeredTask();

    const { promise: released, resolve: release } =
      Promise.withResolvers<void>();

    const longer = SteeringServices.during(task, {}, () => released);

    await SteeringServices.during(task, {}, async () => undefined);

    expect(SteeringServices.find(task)).toBeDefined();

    steer("m1", "Use cents");
    release();
    await longer;

    expect(SteeringServices.find(task)).toBeUndefined();
    expect(update).toHaveBeenCalledOnce();
  });

  it("sends no update when every change was applied", async () => {
    const { task, update } = steeredTask();

    await SteeringServices.during(task, {}, async () => undefined);

    expect(update).not.toHaveBeenCalled();
  });
});

describe("SteeringServices.streamDuring", () => {
  it("steers the task while its stream is read, then tells the requester which changes came too late", async () => {
    const { task, steer, update } = steeredTask();

    const parts = SteeringServices.streamDuring(
      task,
      {},
      async function* (steering) {
        steer("m1", "Use cents");
        await steering.markApplied(await steering.takePending());
        yield "first";

        steer("m2", "Round down");
        yield "second";
      },
    );

    expect(SteeringServices.find(task)).toBeUndefined();
    expect(await Array.fromAsync(parts)).toEqual(["first", "second"]);
    expect(SteeringServices.find(task)).toBeUndefined();
    expect(update).toHaveBeenCalledOnce();
    expect(update.mock.lastCall?.[0]).toContain('"Round down"');
    expect(update.mock.lastCall?.[0]).not.toContain("Use cents");
  });

  it("ends the steering when the reader stops early", async () => {
    const { task } = steeredTask();

    const parts = SteeringServices.streamDuring(task, {}, async function* () {
      yield "first";
      yield "second";
    });

    for await (const part of parts) {
      expect(part).toBe("first");

      break;
    }

    expect(SteeringServices.find(task)).toBeUndefined();
  });

  it("keeps the steering open for a call running beside a stream that ends first", async () => {
    const { task, update } = steeredTask();

    const { promise: released, resolve: release } =
      Promise.withResolvers<void>();

    const longer = SteeringServices.during(task, {}, () => released);

    await Array.fromAsync(
      SteeringServices.streamDuring(task, {}, async function* () {
        yield "first";
      }),
    );

    expect(SteeringServices.find(task)).toBeDefined();

    release();
    await longer;

    expect(SteeringServices.find(task)).toBeUndefined();
    expect(update).not.toHaveBeenCalled();
  });
});

const BRIEF = "Total the invoices";

const forwardingModel = (message: string) =>
  scriptedModel([toolCallStep(STEER_SUBTASK_TOOL, { message })]);

describe("SteeringServices.forward", () => {
  let agents: Agent[] = [];

  const connectWorker = async ({ hears = 1 } = {}) => {
    const network = new MemoryRelay();
    const heard: string[] = [];

    const { promise: opened, resolve: openInbox } =
      Promise.withResolvers<void>();

    const worker = await create({
      name: "worker",
      network,
      skills: [{ name: "work", description: "Works on a request" }],
    });

    const requesterHandle = await create({ name: "requester", network });

    const working = await worker.connect({
      onProposal: () => accept(),
      onMessage: SteeringServices.onMessage(),
      skills: [
        {
          name: "work",
          perform: async (task) => {
            await opened;

            const inbox = task.openInbox();

            while (heard.length < hears) {
              heard.push(...inbox.take().map(({ text }) => text));
              await setTimeout(10);
            }

            return `Worked to ${heard.join(", ")}`;
          },
        },
      ],
    });

    const requester = await requesterHandle.connect();

    agents.push(working, requester);

    const delegate = () =>
      requester.propose("worker", BRIEF, { skill: "work" });

    return { delegate, heard, openInbox };
  };

  afterEach(async () => {
    await Promise.all(agents.map((agent) => agent.close()));
    agents = [];
  });

  it("sends the change its delegator worded for the subtask until it opens its inbox, then applies it", async () => {
    vi.useFakeTimers({ toFake: ["setInterval"] });

    const { task, steer, update, incrementCost } = steeredTask();
    const { delegate, heard, openInbox } = await connectWorker();
    const model = forwardingModel("Total the invoices in integer cents");
    const onApplied = vi.fn();

    steer("m1", "Use cents");

    const forwarded = SteeringServices.forward(
      task,
      await delegate(),
      { model, brief: BRIEF },
      { onApplied },
    );

    await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);
    openInbox();
    await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);

    const [result] = await forwarded;
    const prompt = promptText(model.doGenerateCalls[0]!);

    expect(result?.type === "text" && result.text).toBe(
      "Worked to Total the invoices in integer cents",
    );

    expect(heard).toEqual(["Total the invoices in integer cents"]);
    expect(model.doGenerateCalls).toHaveLength(1);
    expect(prompt).toContain(task.text);
    expect(prompt).toContain(BRIEF);
    expect(prompt).toContain("Use cents");
    expect(incrementCost).toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();

    expect(onApplied).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ text: "Use cents" }),
    );
  });

  it("keeps a change its delegator decides the subtask's work doesn't need, for the task to apply", async () => {
    const { task, steer, update } = steeredTask();
    const subtask = await connectWorker({ hears: 0 });
    const model = scriptedModel([textStep("The summary email is mine")]);

    await SteeringServices.during(task, {}, async (steering) => {
      steer("m1", "Send the summary to the CFO too");

      const forwarded = SteeringServices.forward(
        task,
        await subtask.delegate(),
        {
          model,
          brief: BRIEF,
        },
      );

      subtask.openInbox();
      await forwarded;

      expect(await steering.hasPending()).toBe(true);
    });

    expect(subtask.heard).toEqual([]);
    expect(model.doGenerateCalls).toHaveLength(1);

    expect(update.mock.lastCall?.[0]).toContain(
      '"Send the summary to the CFO too"',
    );
  });

  it("has a task delegated later decided on for the changes passed on before it", async () => {
    vi.useFakeTimers({ toFake: ["setInterval"] });

    const { task, steer } = steeredTask();
    const first = await connectWorker();
    const second = await connectWorker();

    first.openInbox();
    second.openInbox();
    steer("m1", "Use cents");

    await SteeringServices.during(task, {}, async () => {
      const firstForwarded = SteeringServices.forward(
        task,
        await first.delegate(),
        { model: forwardingModel("Total in cents"), brief: BRIEF },
      );

      await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);
      await firstForwarded;

      const secondForwarded = SteeringServices.forward(
        task,
        await second.delegate(),
        { model: forwardingModel("Report the total in cents"), brief: BRIEF },
      );

      await vi.advanceTimersByTimeAsync(STEERING_POLL_INTERVAL_MS);
      await secondForwarded;
    });

    expect(first.heard).toEqual(["Total in cents"]);
    expect(second.heard).toEqual(["Report the total in cents"]);
  });

  it("keeps a change whose delegator couldn't decide, for the task to apply", async () => {
    const { task, steer, update } = steeredTask();
    const subtask = await connectWorker({ hears: 0 });
    const model = scriptedModel([]);

    vi.spyOn(console, "error").mockImplementation(() => {});
    steer("m1", "Use cents");

    const forwarded = SteeringServices.forward(task, await subtask.delegate(), {
      model,
      brief: BRIEF,
    });

    subtask.openInbox();
    await forwarded;

    expect(subtask.heard).toEqual([]);
    expect(update.mock.lastCall?.[0]).toContain('"Use cents"');
  });

  it("leaves a change no delegated task took for the work, which names it as too late", async () => {
    const { task, steer, update } = steeredTask();

    await SteeringServices.during(task, {}, async (steering) => {
      steer("m1", "Use cents");

      const subtask = await connectWorker();
      const outgoing = await subtask.delegate();

      const delegator = {
        model: forwardingModel("Total in cents"),
        brief: BRIEF,
      };

      await outgoing.cancel();

      await SteeringServices.forward(task, outgoing, delegator).catch(
        () => undefined,
      );

      expect(await steering.hasPending()).toBe(true);
    });

    expect(update.mock.lastCall?.[0]).toContain('"Use cents"');
  });
});

describe("SteeringServices.onMessage", () => {
  let agents: Agent[] = [];

  const connectBuilder = async (
    onMessage: ReturnType<typeof SteeringServices.onMessage>,
  ) => {
    const network = new MemoryRelay();
    const builder = await create({ name: "builder", network });
    const requester = await create({ name: "requester", network });

    agents = [await builder.connect({ onMessage }), await requester.connect()];

    return agents[1]!;
  };

  afterEach(async () => {
    await Promise.all(agents.map((agent) => agent.close()));
  });

  it("declines a change to a task that isn't steerable, saying when to send it", async () => {
    const onMessage = SteeringServices.onMessage();
    await connectBuilder(onMessage);

    const change = {
      id: "m1",
      text: "Use cents",
      taskId: "task-1",
      steer: true,
    } as IncomingMessage;

    expect(() => onMessage(change, agents[0]!)).toThrow(AgentDeclinedError);

    expect(() => onMessage(change, agents[0]!)).toThrow(
      "isn't taking changes right now",
    );
  });

  it("refuses any other message, unless the agent answers it", async () => {
    const refusing = await connectBuilder(SteeringServices.onMessage());

    await expect(refusing.send("builder", "Hello")).rejects.toThrow(
      MessagesNotAcceptedError,
    );

    const answering = await connectBuilder(
      SteeringServices.onMessage(() => "Ask the director."),
    );

    await expect(answering.send("builder", "Hello")).resolves.toMatchObject({
      text: "Ask the director.",
    });
  });
});

describe("changesNote", () => {
  it("lists every change, oldest first, and says the newest wins", () => {
    const note = changesNote([
      { id: "m1", text: "Use cents", receivedAt: new Date(0) },
      { id: "m2", text: "Round down", receivedAt: new Date(1) },
    ]);

    expect(note.indexOf("Use cents")).toBeLessThan(note.indexOf("Round down"));
    expect(note).toContain("newest instruction wins");
  });
});
