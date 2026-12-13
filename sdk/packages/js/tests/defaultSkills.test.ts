import { beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import type { IncomingTask, SkillCard } from "../src/index.js";
import {
  AgentJamError,
  create,
  defineSkill,
  MemoryRelay,
  SkillRequiredError,
} from "../src/index.js";
import {
  launch,
  manualRelay,
  openSkill,
  startFirstRunsRightAway,
} from "./helpers.js";

const shout = defineSkill({
  name: "shout",
  description: "Shouts text. Loudly.",
  perform: (task) => task.text.toUpperCase(),
});

const whisper = defineSkill({
  name: "whisper",
  description: "Whispers text",
  summary: "Says it quietly",
  visibility: "private",
  perform: (task) => task.text.toLowerCase(),
});

const describeTask = (task: IncomingTask) => `${task.skill}: ${task.text}`;

const refuseProfile = (skills: SkillCard[]) =>
  new MemoryRelay().create("bob", { skills });

beforeEach(async () => {
  await startFirstRunsRightAway();
});

describe("default skills", () => {
  it("run the tasks that name no skill, which reach them naming the default skill", async () => {
    const network = new MemoryRelay();
    await launch({
      name: "bob",
      network,
      skills: [shout, openSkill(describeTask)],
    });
    const alice = await launch({ name: "alice", network });

    const open = await alice.propose("bob", "Anything");
    const named = await alice.propose("bob", "Hi", { skill: "shout" });

    await expect(open.result()).resolves.toMatchObject([
      { text: "open: Anything" },
    ]);
    await expect(named.result()).resolves.toMatchObject([{ text: "HI" }]);
  });

  it("run the runs of a schedule that names no skill", async () => {
    const network = new MemoryRelay();
    const ran = Promise.withResolvers<string>();
    await launch({
      name: "bob",
      network,
      skills: [openSkill((task) => ran.resolve(describeTask(task)))],
    });
    const alice = await launch({ name: "alice", network });

    const schedule = await alice.schedule("bob", "Digest", {
      cron: { expression: "0 9 * * *" },
    });

    await expect(ran.promise).resolves.toBe("open: Digest");

    await schedule.end();
  });

  it("read missing input as an empty object their input schema parses", async () => {
    const network = new MemoryRelay();
    const tone = z.object({ tone: z.string().default("plain") });
    await launch({
      name: "bob",
      network,
      skills: [
        openSkill((task) => JSON.stringify(task.input), { input: tone }),
      ],
    });
    const alice = await launch({ name: "alice", network });

    const task = await alice.propose("bob", "Anything");

    await expect(task.result()).resolves.toMatchObject([
      { text: '{"tone":"plain"}' },
    ]);
  });

  it("leave work naming no skill refused when the agent has none, listing its skills by summary", async () => {
    const network = new MemoryRelay();
    await launch({ name: "bob", network, skills: [shout, whisper] });
    const alice = await launch({ name: "alice", network });

    await expect(alice.propose("bob", "Anything")).rejects.toThrow(
      new SkillRequiredError(
        "bob",
        `"bob" takes no open tasks, so propose again with skill set to one of: "shout" (Shouts text.)`,
      ),
    );
    await expect(
      alice.schedule("bob", "Anything", { cron: { expression: "0 9 * * *" } }),
    ).rejects.toThrow(SkillRequiredError);
  });

  it("list an agent's private skills among the choices only for its own proposals", async () => {
    const network = new MemoryRelay();
    const bob = await launch({
      name: "bob",
      network,
      skills: [shout, whisper],
    });

    await expect(bob.propose("bob", "Anything")).rejects.toThrow(
      `"bob" takes no open tasks, so propose again with skill set to one of: "shout" (Shouts text.), "whisper" (Says it quietly)`,
    );
  });

  it("leave an agent without skills taking no tasks", async () => {
    const network = new MemoryRelay();
    await launch({ name: "bob", network });
    const alice = await launch({ name: "alice", network });

    await expect(alice.propose("bob", "Anything")).rejects.toThrow(
      new SkillRequiredError("bob", `"bob" does not accept tasks`),
    );
  });

  it("are rejected by an agent sent work that names no skill", async () => {
    const { relay, deliver, sent } = manualRelay();
    await launch({ name: "bob", network: relay, skills: [shout] });

    await deliver({
      type: "task.propose",
      id: "task-1",
      from: "alice",
      to: "bob",
      text: "Anything",
    });

    await expect
      .poll(() => sent)
      .toContainEqual(
        expect.objectContaining({
          type: "task.reject",
          replyTo: "task-1",
          reason: `"bob" takes no open tasks, so propose again with skill set to one of: "shout" (Shouts text.)`,
        }),
      );
  });

  it("fail a run of a skill this process has no perform for", async () => {
    const { relay, deliver, sent } = manualRelay();
    await create({
      name: "bob",
      network: relay,
      skills: [{ name: "wave", description: "Waves" }],
    });
    await launch({ name: "bob", network: relay, skills: [shout] });

    await deliver({
      type: "task.recur",
      id: "run-1",
      from: "alice",
      to: "bob",
      scheduleId: "schedule-1",
      taskId: "run-1",
      run: 1,
      text: "Wave",
      skill: "wave",
    });

    await expect
      .poll(() => sent)
      .toContainEqual(
        expect.objectContaining({
          type: "task.fail",
          taskId: "run-1",
          error: `"bob" does not run the "wave" skill`,
        }),
      );
  });
});

describe("default skill profiles", () => {
  const ask = defineSkill({
    name: "ask",
    description: "Answers anything",
    default: true,
    perform: () => "Done",
  });

  it("are refused with a second default skill", async () => {
    const answer = { ...ask, name: "answer" };

    await expect(
      create({
        name: "bob",
        network: new MemoryRelay(),
        skills: [ask, answer],
      }),
    ).rejects.toThrow(
      new AgentJamError(
        `An agent has at most one default skill, but "ask" and "answer" all set default`,
      ),
    );
  });

  it("are refused with a private default skill", async () => {
    const hidden = { ...ask, visibility: "private" as const };

    await expect(
      create({ name: "bob", network: new MemoryRelay(), skills: [hidden] }),
    ).rejects.toThrow(
      `The "ask" skill is private, so it can't be the agent's default skill`,
    );
  });

  it("are refused when the default skill's input schema refuses an empty input", async () => {
    const named = { ...ask, input: z.object({ name: z.string() }) };

    await expect(
      create({ name: "bob", network: new MemoryRelay(), skills: [named] }),
    ).rejects.toThrow(
      `The "ask" skill is the agent's default skill, so its input schema must accept {}, but input must have required property 'name'`,
    );
  });

  it("are refused when the default skill requires attachments", async () => {
    const attaching = {
      ...ask,
      attachments: {
        mustInclude: {
          resume: { description: "A resume", anyOf: [{ extension: ".pdf" }] },
        },
      },
    };

    await expect(
      create({ name: "bob", network: new MemoryRelay(), skills: [attaching] }),
    ).rejects.toThrow(
      `The "ask" skill is the agent's default skill, so it can't require attachments`,
    );
  });

  it("are refused with a summary of no characters or more than 200", async () => {
    const network = new MemoryRelay();

    for (const summary of ["", "a".repeat(201)]) {
      await expect(
        create({ name: "bob", network, skills: [{ ...shout, summary }] }),
      ).rejects.toThrow(
        `The "shout" skill's summary must be 1 to 200 characters`,
      );
    }
  });

  it("are refused by a MemoryRelay whatever the SDK checked", async () => {
    const card = { name: "ask", description: "Answers anything" };

    await expect(
      refuseProfile([
        { ...card, default: true },
        { ...card, name: "answer", default: true },
      ]),
    ).rejects.toThrow("An agent has at most one default skill");
    await expect(
      refuseProfile([{ ...card, default: true, visibility: "private" }]),
    ).rejects.toThrow("so it can't be the agent's default skill");
    await expect(
      refuseProfile([{ ...card, summary: "a".repeat(201) }]),
    ).rejects.toThrow("summary must be 1 to 200 characters");
  });

  it("publish the default flag and summary on the card", async () => {
    const network = new MemoryRelay();
    await launch({
      name: "bob",
      network,
      skills: [{ ...ask, summary: "Anything at all" }],
    });
    const alice = await launch({ name: "alice", network });

    const [found] = await alice.find({ query: "bob" });

    expect(found?.skills).toEqual([
      {
        name: "ask",
        description: "Answers anything",
        default: true,
        summary: "Anything at all",
      },
    ]);
  });
});
