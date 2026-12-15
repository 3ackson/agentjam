import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  ActionRequest,
  Agent,
  ConnectOptions,
  EnvelopeDraft,
  IncomingTask,
  OutgoingTask,
  Proposal,
  SkillCard,
  StartedSchedule,
  StartedScheduleOptions,
  StopReason,
  Trigger,
  TriggerContext,
  TriggerSchedule,
} from "../src/index.js";
import {
  accept,
  AgentJamError,
  InvalidInputError,
  MemoryRelay,
  reject,
  TaskFailedError,
} from "../src/index.js";
import { googleConnection } from "../src/platforms/google.js";
import {
  card,
  idTokenOf,
  join,
  launch,
  type LaunchOptions,
  readToolText,
} from "./helpers.js";
import { ScriptedRelay } from "./scriptedRelay.js";

const hour = 60 * 60 * 1000;
const day = 24 * hour;

const start = new Date("2026-01-05T08:00:00Z");

const expiry = new Date(start.getTime() + 30 * day);

const settle = () => vi.advanceTimersByTimeAsync(0);

const postConfig = {
  type: "object",
  properties: { postId: { type: "string" } },
  required: ["postId"],
};

const watchReplies: StartedScheduleOptions = {
  skill: "watch-post",
  trigger: { name: "reply", config: { postId: "p1" } },
  expiresAt: expiry,
};

const createPostCard = {
  name: "create-post",
  description: "Publish a post other agents can reply to",
} satisfies SkillCard;

const watchPostCard = {
  name: "watch-post",
  description: "Report each new reply to a post",
  runsAs: ["trigger"],
  triggers: [
    {
      name: "reply",
      description: "A new reply on the post",
      config: postConfig,
    },
  ],
} satisfies SkillCard;

const digestCard = {
  name: "digest",
  description: "Summarize the day's replies",
  runsAs: ["cron"],
} satisfies SkillCard;

const reply = (id: string) => ({
  eventKeys: ["post:p1:reply"],
  id,
  summary: `Reply ${id}`,
});

/** A "reply" trigger that records the schedules it watches and why each stopped. */
const constructWatcher = () => {
  const started: TriggerSchedule[] = [];
  const stopped: StopReason[] = [];
  const trigger: Trigger = {
    description: "A new reply on the post",
    config: postConfig,
    onScheduleActive: (schedule) => {
      started.push(schedule);

      return {
        eventKeys: [`post:${String(schedule.config.postId)}:reply`],
        stop: ({ reason }) => {
          stopped.push(reason);
        },
      };
    },
  };

  return { started, stopped, trigger };
};

type Starter = (task: IncomingTask) => Promise<unknown>;

/** Publishes post p1 after `starting` starts its schedules, or reports a run of one. */
const constructPost =
  (
    starting: Starter = (task) => task.schedule("Report replies", watchReplies),
  ) =>
  async (task: IncomingTask) => {
    if (task.scheduleId !== undefined)
      return `Saw ${task.event?.id ?? "a run"}`;

    await starting(task);
    return "Posted p1";
  };

const textOf = async (task: OutgoingTask) => {
  const [artifact] = await task.result();
  return artifact?.type === "text" ? artifact.text : undefined;
};

/** Connects a "forum" whose create-post tasks start schedules on its other skills for their requester, and an "alice" to post. */
const setup = async (
  { starting, ...forum }: Partial<LaunchOptions> & { starting?: Starter } = {},
  alice: Partial<LaunchOptions> = {},
) => {
  const relay = new ScriptedRelay();
  const watcher = constructWatcher();
  const executor = await launch({
    name: "forum",
    network: relay,
    skills: [
      createPostCard,
      { ...watchPostCard, triggers: { reply: watcher.trigger } },
      digestCard,
    ],
    run: constructPost(starting),
    ...forum,
  });

  const requester = await launch({ name: "alice", network: relay, ...alice });
  return { relay, watcher, executor, requester };
};

const proposePost = (requester: Agent, options: { schedules?: boolean } = {}) =>
  requester.propose("forum", "Ask about rate limits", {
    skill: "create-post",
    ...options,
  });

/** Starts each schedule `starting` lists from a task, keeping what each call resolved or threw. */
const recordStarts = (...starting: StartedScheduleOptions[]) => {
  const outcomes: (StartedSchedule | Error)[] = [];
  const starter: Starter = async (task) => {
    for (const options of starting) {
      outcomes.push(
        await task
          .schedule("Report replies", options)
          .catch((error: Error) => error),
      );
    }
  };

  return { outcomes, starter };
};

beforeEach(() => {
  vi.useFakeTimers({ now: start });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("started schedules", () => {
  it("resolve with the schedule the network checked", async () => {
    const { outcomes, starter } = recordStarts(watchReplies);
    const { requester } = await setup({ starting: starter });

    const task = await proposePost(requester);
    await task.result();

    expect(outcomes).toEqual([
      {
        scheduleId: `${task.id}:schedule:1`,
        skill: "watch-post",
        requiresAction: false,
      },
    ]);
  });

  it("open once the task completes, as trigger schedules the executor watches", async () => {
    const { watcher, requester } = await setup();

    const task = await proposePost(requester);
    const schedules = await task.getSchedules();
    await settle();

    expect(schedules).toMatchObject([
      { id: `${task.id}:schedule:1`, to: "forum", expiresAt: expiry },
    ]);
    expect(watcher.started).toEqual([
      expect.objectContaining({
        id: `${task.id}:schedule:1`,
        from: "alice",
        text: "Report replies",
        skill: "watch-post",
        trigger: "reply",
        config: { postId: "p1" },
        expiresAt: expiry,
      }),
    ]);
  });

  it("stream a run for each event the executor dispatches", async () => {
    const { executor, requester } = await setup();
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();
    const runs = schedule!.runs()[Symbol.asyncIterator]();
    await settle();

    await executor.dispatch(reply("r1"));
    const run = await runs.next();

    expect(run.value).toMatchObject({
      to: "forum",
      scheduleId: schedule!.id,
      event: { id: "r1", summary: "Reply r1" },
    });
    expect(await textOf(run.value as OutgoingTask)).toBe("Saw r1");
  });

  it("run on their cron", async () => {
    const { requester } = await setup({
      starting: (task) =>
        task.schedule("Summarize replies", {
          skill: "digest",
          cron: { expression: "0 9 * * *", timeZone: "UTC" },
        }),
    });
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();
    const runs = schedule!.runs()[Symbol.asyncIterator]();

    await vi.advanceTimersByTimeAsync(hour);
    const run = await runs.next();

    expect(run.value).toMatchObject({ scheduleId: `${task.id}:schedule:1` });
    expect(await textOf(run.value as OutgoingTask)).toBe("Saw a run");
  });

  it("hand their runs to onRun while nothing reads them", async () => {
    const onRun = vi.fn<NonNullable<ConnectOptions["onRun"]>>();
    const { executor, requester } = await setup({}, { onRun });
    const task = await proposePost(requester);
    await task.result();
    await settle();

    await executor.dispatch(reply("r1"));
    await settle();

    expect(onRun).toHaveBeenCalledWith(
      expect.objectContaining({ scheduleId: `${task.id}:schedule:1` }),
      requester,
    );
  });

  it("open in the order the task started them", async () => {
    const digest = {
      skill: "digest",
      cron: { expression: "0 9 * * *", timeZone: "UTC" },
    };
    const { requester } = await setup({
      starting: recordStarts(watchReplies, digest).starter,
    });

    const task = await proposePost(requester);
    const schedules = await task.getSchedules();

    expect(schedules.map(({ id }) => id)).toEqual([
      `${task.id}:schedule:1`,
      `${task.id}:schedule:2`,
    ]);
  });

  it("call for the executor's default skill when they name none", async () => {
    const { outcomes, starter } = recordStarts({
      cron: { expression: "0 9 * * *", timeZone: "UTC" },
    });
    const { requester } = await setup({
      skills: [
        createPostCard,
        { ...digestCard, default: true, perform: () => "Digest" },
      ],
      starting: starter,
    });

    await (await proposePost(requester)).result();

    expect(outcomes).toEqual([expect.objectContaining({ skill: "digest" })]);
  });

  it("end once the requester ends them, stopping the executor's trigger", async () => {
    const { watcher, requester } = await setup();
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();
    await settle();

    await schedule!.end("Done watching");
    await settle();

    await expect(schedule!.ended()).resolves.toBe("Done watching");
    expect(watcher.stopped).toEqual(["ended"]);
  });

  it("end at their expiry", async () => {
    const { requester } = await setup();
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();

    await vi.advanceTimersByTimeAsync(31 * day);

    await expect(schedule!.ended()).resolves.toBe(
      "The schedule reached its expiry",
    );
  });

  it("open none once the task fails", async () => {
    const { watcher, requester } = await setup({
      starting: async (task) => {
        await task.schedule("Report replies", watchReplies);
        throw new Error("The post was flagged");
      },
    });

    const task = await proposePost(requester);
    await settle();

    await expect(task.getSchedules()).rejects.toThrow(TaskFailedError);
    expect(watcher.started).toEqual([]);
  });

  it("are refused before consider once the requester opts out, which the task's proposal shows", async () => {
    const proposals: Proposal[] = [];
    const { outcomes, starter } = recordStarts(watchReplies);
    const { watcher, requester } = await setup({
      starting: starter,
      onProposal: (proposal) => {
        proposals.push(proposal);
        return accept();
      },
    });

    const task = await proposePost(requester, { schedules: false });
    const schedules = await task.getSchedules();
    await settle();

    expect(schedules).toEqual([]);
    expect(outcomes).toEqual([
      new AgentJamError("The requester opted out of schedules for this task"),
    ]);
    expect(proposals).toEqual([
      expect.objectContaining({ skill: "create-post", schedules: false }),
    ]);
    expect(watcher.started).toEqual([]);
  });

  it.each([
    ["opted out", { schedules: false }, false],
    ["didn't opt out", {}, undefined],
  ])(
    "show the task whether its requester %s",
    async (_case, options, schedules) => {
      const seen: IncomingTask["schedules"][] = [];
      const { requester } = await setup({
        starting: async (task) => {
          seen.push(task.schedules);
        },
      });

      await (await proposePost(requester, options)).result();

      expect(seen).toEqual([schedules]);
    },
  );

  it("are refused past 15 for one task", async () => {
    const { outcomes, starter } = recordStarts(
      ...Array.from({ length: 16 }, () => watchReplies),
    );
    const { requester } = await setup({ starting: starter });

    const task = await proposePost(requester);
    const schedules = await task.getSchedules();

    expect(schedules).toHaveLength(15);
    expect(outcomes.at(-1)).toEqual(
      new AgentJamError(
        `Task "${task.id}" already started 15 schedules, the most one task can`,
      ),
    );
  });

  it("are refused for a run of a schedule", async () => {
    const outcomes: unknown[] = [];
    const { executor, requester } = await setup({
      run: async (task) => {
        if (task.scheduleId === undefined) {
          await task.schedule("Report replies", watchReplies);
          return "Posted p1";
        }

        outcomes.push(
          await task
            .schedule("Report replies", watchReplies)
            .catch((error: unknown) => error),
        );
        return "Saw it";
      },
    });
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();
    const runs = schedule!.runs()[Symbol.asyncIterator]();
    await settle();

    await executor.dispatch(reply("r1"));
    await (await runs.next()).value.result();

    expect(outcomes).toEqual([
      new AgentJamError(
        `Task "${schedule!.id}:1" is a run of schedule ${schedule!.id}, so it can't start schedules`,
      ),
    ]);
  });

  it("are refused for a task the executor proposed to itself", async () => {
    const outcomes: unknown[] = [];
    const { executor } = await setup({
      starting: async (task) => {
        outcomes.push(
          await task
            .schedule("Report replies", watchReplies)
            .catch((error: unknown) => error),
        );
      },
    });

    const task = await executor.propose("forum", "Post", {
      skill: "create-post",
    });
    await task.result();

    expect(outcomes).toEqual([
      new AgentJamError(
        `Task "${task.id}" was proposed by its own executor, so it can't start schedules`,
      ),
    ]);
  });

  it("are refused once the task ended", async () => {
    let ended: IncomingTask | undefined;
    const { requester } = await setup({
      starting: async (task) => {
        ended = task;
      },
    });

    const task = await proposePost(requester);
    await task.result();

    await expect(
      ended!.schedule("Report replies", watchReplies),
    ).rejects.toThrow(new AgentJamError(`Task "${task.id}" has ended`));
  });

  it("go to the skill's consider as a proposal from the requester, rejecting without reaching the network", async () => {
    const considered: Proposal[] = [];
    const { outcomes, starter } = recordStarts(watchReplies);
    const { relay, requester } = await setup({
      starting: starter,
      skills: [
        createPostCard,
        {
          ...watchPostCard,
          triggers: { reply: constructWatcher().trigger },
          consider: (proposal) => {
            considered.push(proposal);
            return reject("Only posts with replies enabled");
          },
        },
        digestCard,
      ],
    });

    const task = await proposePost(requester);
    await task.result();

    expect(outcomes).toEqual([
      new AgentJamError("Only posts with replies enabled"),
    ]);
    expect(considered).toEqual([
      expect.objectContaining({
        from: "alice",
        principal: "guest:alice",
        text: "Report replies",
        skill: "watch-post",
        trigger: { name: "reply", config: { postId: "p1" } },
        expiresAt: expiry,
      }),
    ]);
    expect(relay.sent.map(({ type }) => type)).not.toContain("task.schedule");
  });

  it("go to consider marked with the task that started them, which a direct proposal never is", async () => {
    const considered: Proposal[] = [];
    const watchStarted = {
      ...watchPostCard,
      triggers: { reply: constructWatcher().trigger },
      consider: (proposal: Proposal) => {
        considered.push(proposal);
        return proposal.startedBy === undefined
          ? reject("Only this agent's posts start watches")
          : accept();
      },
    };
    const { outcomes, starter } = recordStarts(watchReplies);
    const { relay, requester } = await setup({
      starting: starter,
      skills: [createPostCard, watchStarted, digestCard],
    });
    const bob = await join(relay, card("bob"));

    const task = await proposePost(requester);
    await task.result();
    await bob.connection.send({
      type: "task.propose",
      id: "direct",
      to: "forum",
      text: "Report replies",
      skill: "watch-post",
      trigger: { name: "reply", config: { postId: "p1" } },
      startedBy: task.id,
    } as EnvelopeDraft);
    await settle();

    expect(outcomes).toEqual([
      expect.objectContaining({ scheduleId: `${task.id}:schedule:1` }),
    ]);
    expect(bob.inbox).toContainEqual(
      expect.objectContaining({
        type: "task.reject",
        reason: "Only this agent's posts start watches",
      }),
    );
    expect(considered).toEqual([
      expect.objectContaining({ from: "alice", startedBy: task.id }),
      expect.not.objectContaining({ startedBy: expect.anything() }),
    ]);
  });

  it("are refused when the trigger's schema refuses their config", async () => {
    const { outcomes, starter } = recordStarts({
      ...watchReplies,
      trigger: { name: "reply", config: {} },
    });
    const { requester } = await setup({ starting: starter });

    await (await proposePost(requester)).result();

    expect(outcomes).toEqual([
      new AgentJamError(
        "Config for the \"reply\" trigger doesn't match its schema: config must have required property 'postId'",
      ),
    ]);
  });

  it("are refused when they name a skill the executor lacks", async () => {
    const { outcomes, starter } = recordStarts({
      ...watchReplies,
      skill: "unknown",
    });
    const { requester } = await setup({ starting: starter });

    await (await proposePost(requester)).result();

    expect(outcomes).toEqual([
      expect.objectContaining({
        message: expect.stringContaining('"unknown"'),
      }),
    ]);
  });
});

const gmailScope = "https://www.googleapis.com/auth/gmail.readonly";

const revokeUrl = "https://oauth2.googleapis.com/revoke";

/** The callback URL Google redirects the human to after they open a link. */
const callbackOf = (url: string) => {
  const state = new URL(url).searchParams.get("state");

  return `/oauth/callback?code=code-1&state=${state}`;
};

/** Connects a "forum" whose watch-post skill reads Gmail, and an "alice" whose human connects what the post task asks for. */
const setupConnected = async ({
  connectFirst = true,
  starting,
}: { connectFirst?: boolean; starting?: Starter } = {}) => {
  const relay = new ScriptedRelay();
  const google = googleConnection({
    clientId: "client-1",
    clientSecret: "secret-1",
    scopes: [gmailScope],
    redirectUri: "https://forum.example/oauth/callback",
    revokeOnEnd: true,
  });
  const contexts: TriggerContext[] = [];
  const watcher: Trigger = {
    ...constructWatcher().trigger,
    onScheduleActive: (_schedule, context) => {
      contexts.push(context);

      return { eventKeys: ["post:p1:reply"] };
    },
  };
  const forum = await launch({
    name: "forum",
    network: relay,
    skills: [
      { ...createPostCard, ...(connectFirst && { connections: [google] }) },
      { ...watchPostCard, triggers: { reply: watcher }, connections: [google] },
    ],
    run: constructPost(starting),
  });

  const requester = await launch({
    name: "alice",
    network: relay,
    onActionRequired: async ({ actions: [action] }: ActionRequest) => {
      await google.callback(callbackOf(action!.url));
    },
  });

  return { relay, google, contexts, forum, requester };
};

describe("started schedules on a skill with connections", () => {
  const fetch = vi.fn<typeof globalThis.fetch>();

  beforeEach(() => {
    fetch.mockImplementation(async (url) =>
      url === revokeUrl
        ? new Response(null, { status: 200 })
        : Response.json({
            access_token: "access-1",
            refresh_token: "refresh-1",
            expires_in: 3600,
            id_token: idTokenOf({ sub: "1234" }),
          }),
    );
    vi.stubGlobal("fetch", fetch);
  });

  afterEach(() => {
    fetch.mockReset();
    vi.unstubAllGlobals();
  });

  const revocations = () =>
    fetch.mock.calls.filter(([url]) => url === revokeUrl).length;

  it("let their runs use the accounts the task held", async () => {
    const { google, contexts, forum, requester } = await setupConnected();

    const task = await proposePost(requester);
    await task.getSchedules();
    await settle();

    expect(contexts).toHaveLength(1);
    await expect(contexts[0]!.credentials(google)).resolves.toBe("access-1");
    expect(revocations()).toBe(0);
    await expect(forum.grants(google)).resolves.toEqual([
      expect.objectContaining({ id: `${task.id}:schedule:1` }),
    ]);
  });

  it("revoke the accounts only once the schedule ends, with revokeOnEnd", async () => {
    const { google, forum, requester } = await setupConnected();
    const task = await proposePost(requester);
    const [schedule] = await task.getSchedules();
    await settle();
    const revokedBeforeEnd = revocations();

    await schedule!.end("Done watching");
    await settle();

    expect(revokedBeforeEnd).toBe(0);
    expect(revocations()).toBe(1);
    await expect(forum.grants(google)).resolves.toEqual([]);
  });

  it("carry the links the requester's human must open, opening once they connect", async () => {
    const { relay, google, contexts, requester } = await setupConnected({
      connectFirst: false,
    });

    const task = await proposePost(requester);
    await task.getSchedules();
    await settle();
    const contextsBeforeConnecting = contexts.length;
    const draft = relay.sent.find(({ type }) => type === "task.schedule");
    const [action] =
      draft?.type === "task.schedule" ? (draft.actions ?? []) : [];
    await google.callback(callbackOf(action!.url));
    await settle();

    expect(contextsBeforeConnecting).toBe(0);
    expect(action).toMatchObject({ kind: "oauth", provider: "google" });
    expect(contexts).toHaveLength(1);
  });

  it("release the accounts handed over once the completion is refused", async () => {
    const { relay, google, forum, requester } = await setupConnected();
    relay.refuseNext("task.complete", new AgentJamError("Refused"));

    await proposePost(requester);
    await settle();

    expect(revocations()).toBe(1);
    await expect(forum.grants(google)).resolves.toEqual([]);
  });

  it("release their accounts once the network refuses one, though the executor never saw it open", async () => {
    const { relay, google, contexts, forum, requester } =
      await setupConnected();
    relay.withholdNextStart();
    const task = await proposePost(requester);
    await task.result();
    await settle();

    relay.refuseStartedSchedule({
      requester: "alice",
      executor: "forum",
      scheduleId: `${task.id}:schedule:1`,
    });
    await settle();

    expect(contexts).toEqual([]);
    expect(revocations()).toBe(1);
    await expect(forum.grants(google)).resolves.toEqual([]);
  });
});

/** Joins a "forum" and an "alice", proposing alice's task "post" to the forum, which accepts it unless told otherwise. */
const acceptPost = async (
  proposal: Record<string, unknown> = {},
  { isAccepted = true }: { isAccepted?: boolean } = {},
) => {
  const relay = new MemoryRelay();
  const forum = await join(
    relay,
    card("forum", [
      createPostCard,
      {
        ...watchPostCard,
        connections: [{ provider: "github", scopes: { default: ["repo"] } }],
      },
      digestCard,
    ]),
  );
  const alice = await join(relay, card("alice"));
  await alice.connection.send({
    type: "task.propose",
    id: "post",
    to: "forum",
    text: "Post",
    skill: "create-post",
    ...proposal,
  });
  await settle();
  if (isAccepted) {
    await forum.connection.send({
      type: "task.accept",
      id: "accept",
      to: "alice",
      replyTo: "post",
    });
  }

  return { relay, forum, alice };
};

const scheduleDraft = {
  type: "task.schedule",
  id: "start-1",
  to: "alice",
  taskId: "post",
  text: "Report replies",
  skill: "watch-post",
  trigger: { name: "reply", config: { postId: "p1" } },
  expiresAt: expiry.toISOString(),
} as const;

const completion = {
  type: "task.complete",
  id: "done",
  to: "alice",
  taskId: "post",
} as const;

const githubAction = {
  kind: "oauth",
  provider: "github",
  url: "https://github.example/connect",
} as const;

describe("the memory relay", () => {
  it("answers a schedule a task started with its id and skill, telling the requester at completion", async () => {
    const { forum, alice } = await acceptPost();

    await forum.connection.send(scheduleDraft);
    await settle();
    const answer = forum.inbox.at(-1);
    await forum.connection.send(completion);
    await settle();

    expect(answer).toEqual({
      type: "task.scheduled",
      id: expect.any(String),
      from: "alice",
      to: "forum",
      replyTo: "start-1",
      scheduleId: "post:schedule:1",
      skill: "watch-post",
      requiresAction: false,
    });
    expect(alice.inbox.at(-1)).toEqual({
      ...completion,
      from: "forum",
      schedules: [
        {
          scheduleId: "post:schedule:1",
          skill: "watch-post",
          trigger: "reply",
          expiresAt: expiry.toISOString(),
          requiresAction: false,
        },
      ],
    });
    expect(forum.inbox.at(-1)).toMatchObject({
      type: "schedule.start",
      from: "alice",
      scheduleId: "post:schedule:1",
      text: "Report replies",
      skill: "watch-post",
      trigger: "reply",
      config: { postId: "p1" },
    });
  });

  it("names a cron schedule's cadence to the requester", async () => {
    const { forum, alice } = await acceptPost();
    const cron = { expression: "0 9 * * *", timeZone: "UTC" };

    await forum.connection.send({
      type: "task.schedule",
      id: "start-1",
      to: "alice",
      taskId: "post",
      text: "Summarize replies",
      skill: "digest",
      cron,
    });
    await forum.connection.send(completion);
    await settle();

    expect(alice.inbox.at(-1)).toMatchObject({
      schedules: [{ scheduleId: "post:schedule:1", skill: "digest", cron }],
    });
  });

  it("ignores the schedules an executor puts on its completion", async () => {
    const { forum, alice } = await acceptPost();

    await forum.connection.send({
      ...completion,
      schedules: [
        { scheduleId: "made-up", skill: "digest", requiresAction: false },
      ],
    });
    await settle();

    expect(alice.inbox.at(-1)).toEqual({ ...completion, from: "forum" });
  });

  it("opens none for a task that fails", async () => {
    const { forum, alice } = await acceptPost();

    await forum.connection.send(scheduleDraft);
    await forum.connection.send({
      type: "task.fail",
      id: "failed",
      to: "alice",
      taskId: "post",
      error: "Broke",
    });
    await settle();

    expect(alice.inbox.at(-1)).not.toHaveProperty("schedules");
    expect(forum.inbox.map(({ type }) => type)).not.toContain("schedule.start");
  });

  it("opens one with actions only once the requester's human connects", async () => {
    const { forum, alice } = await acceptPost();

    await forum.connection.send({ ...scheduleDraft, actions: [githubAction] });
    await settle();
    const answer = forum.inbox.at(-1);
    await forum.connection.send(completion);
    await settle();
    const typesBeforeConnecting = forum.inbox.map(({ type }) => type);
    await forum.connection.send({
      type: "connection.ready",
      id: "ready",
      to: "alice",
      proposalId: "post",
      provider: "github",
    });
    await settle();

    expect(answer).toMatchObject({ requiresAction: true });
    expect(
      alice.inbox.find(({ type }) => type === "task.complete"),
    ).toMatchObject({
      schedules: [{ scheduleId: "post:schedule:1", requiresAction: true }],
    });
    expect(typesBeforeConnecting).not.toContain("schedule.start");
    expect(forum.inbox.at(-1)).toMatchObject({
      type: "schedule.start",
      scheduleId: "post:schedule:1",
    });
  });

  it("opens one right away when the human connected before the task completed", async () => {
    const { forum } = await acceptPost();

    await forum.connection.send({ ...scheduleDraft, actions: [githubAction] });
    await forum.connection.send({
      type: "connection.ready",
      id: "ready",
      to: "alice",
      proposalId: "post",
      provider: "github",
    });
    await forum.connection.send(completion);
    await settle();

    expect(forum.inbox.at(-1)).toMatchObject({ type: "schedule.start" });
  });

  it.each<[string, Record<string, unknown>, string]>([
    [
      "a skill that runs only on a trigger, on a cron",
      { trigger: undefined, cron: { expression: "0 9 * * *" } },
      'The "watch-post" skill runs only as',
    ],
    [
      "neither a cron nor a trigger",
      { trigger: undefined },
      "A schedule needs exactly one of cron and trigger",
    ],
    [
      "a trigger the skill doesn't declare",
      { trigger: { name: "like", config: {} } },
      'The "watch-post" skill has no trigger named "like"',
    ],
    [
      "a config the trigger's schema refuses",
      { trigger: { name: "reply", config: {} } },
      'Config for the "reply" trigger doesn\'t match its schema',
    ],
    [
      "a skill the executor lacks",
      { skill: "unknown" },
      '"forum" has no "unknown" skill',
    ],
    [
      "actions for a provider the skill doesn't declare",
      { actions: [{ ...githubAction, provider: "slack" }] },
      'The "watch-post" skill declares no "slack" connection, so the schedule can\'t ask for it',
    ],
    [
      "a follow-up",
      { then: { agent: "carol", condition: "Any bugs?" } },
      "MemoryRelay doesn't run schedule follow-ups",
    ],
  ])("refuses a schedule with %s", async (_case, fields, message) => {
    const { forum } = await acceptPost();

    await expect(
      forum.connection.send({ ...scheduleDraft, ...fields }),
    ).rejects.toThrow(message);
  });

  it("refuses input the skill's schema doesn't accept", async () => {
    const relay = new MemoryRelay();
    const forum = await join(
      relay,
      card("forum", [
        createPostCard,
        {
          ...digestCard,
          inputSchema: {
            type: "object",
            properties: { topic: { type: "string" } },
            required: ["topic"],
          },
        },
      ]),
    );
    const alice = await join(relay, card("alice"));
    await alice.connection.send({
      type: "task.propose",
      id: "post",
      to: "forum",
      text: "Post",
      skill: "create-post",
    });
    await forum.connection.send({
      type: "task.accept",
      id: "accept",
      to: "alice",
      replyTo: "post",
    });

    await expect(
      forum.connection.send({
        type: "task.schedule",
        id: "start-1",
        to: "alice",
        taskId: "post",
        text: "Summarize",
        skill: "digest",
        cron: { expression: "0 9 * * *" },
      }),
    ).rejects.toThrow(InvalidInputError);
  });

  it.each<[string, Record<string, unknown>, { isAccepted?: boolean }, string]>([
    [
      "a task the executor hasn't accepted",
      {},
      { isAccepted: false },
      '"forum" runs no working one-off task "post" for "alice"',
    ],
    [
      "a requester that opted out",
      { schedules: false },
      {},
      "The requester opted out of schedules for this task",
    ],
    [
      "a preparation",
      {
        prepare: true,
        parent: { kind: "task", requester: "carol", id: "launch" },
      },
      {},
      'Task "post" is a preparation, which can\'t start schedules',
    ],
  ])(
    "refuses a schedule from %s",
    async (_case, proposal, options, message) => {
      const { forum } = await acceptPost(proposal, options);

      await expect(forum.connection.send(scheduleDraft)).rejects.toThrow(
        message,
      );
    },
  );

  it("refuses a schedule from a task another agent runs", async () => {
    const { relay } = await acceptPost();
    const mallory = await join(relay, card("mallory"));

    await expect(mallory.connection.send(scheduleDraft)).rejects.toThrow(
      '"mallory" runs no working one-off task "post" for "alice"',
    );
  });

  it("refuses a schedule from a task its executor proposed to itself", async () => {
    const relay = new MemoryRelay();
    const forum = await join(
      relay,
      card("forum", [createPostCard, digestCard]),
    );
    await forum.connection.send({
      type: "task.propose",
      id: "post",
      to: "forum",
      text: "Post",
      skill: "create-post",
    });
    await forum.connection.send({
      type: "task.accept",
      id: "accept",
      to: "forum",
      replyTo: "post",
    });

    await expect(
      forum.connection.send({
        type: "task.schedule",
        id: "start-1",
        to: "forum",
        taskId: "post",
        text: "Summarize",
        skill: "digest",
        cron: { expression: "0 9 * * *" },
      }),
    ).rejects.toThrow(
      'Task "post" was proposed by its own executor, so it can\'t start schedules',
    );
  });

  it("refuses a sixteenth schedule from one task", async () => {
    const { forum } = await acceptPost();

    for (let index = 1; index <= 15; index++) {
      await forum.connection.send({ ...scheduleDraft, id: `start-${index}` });
    }

    await expect(forum.connection.send(scheduleDraft)).rejects.toThrow(
      'Task "post" already started 15 schedules, the most one task can',
    );
  });
});

const callTool = async (agent: Agent, name: string, toolInput: unknown) => {
  const found = agent.tools.find((tool) => tool.name === name);
  if (!found) throw new Error(`${agent.name} has no tool named ${name}`);

  const { data, notes } = readToolText((await found.execute(toolInput)).text);

  return { data: data as Record<string, unknown>, notes };
};

const delegatePost = (agent: Agent, fields: Record<string, unknown> = {}) =>
  callTool(agent, "delegate_task", {
    agent: "forum",
    task: "Ask about rate limits",
    skill: "create-post",
    ...fields,
  });

describe("network tools", () => {
  it("delegate_task reports the schedules a task started", async () => {
    const { requester } = await setup();

    const { data: delegated, notes } = await delegatePost(requester);

    expect(delegated).toMatchObject({
      schedules: [
        {
          scheduleId: `${String(delegated.taskId)}:schedule:1`,
          expiresAt: expiry.toISOString(),
        },
      ],
    });
    expect(notes).toEqual([
      '"forum" started the schedules listed in the data for you, which run until they expire or you end them.',
    ]);
  });

  it("delegate_task opts out of schedules", async () => {
    const proposals: Proposal[] = [];
    const { requester } = await setup({
      starting: recordStarts(watchReplies).starter,
      onProposal: (proposal) => {
        proposals.push(proposal);
        return accept();
      },
    });

    const { data: delegated, notes } = await delegatePost(requester, {
      schedules: false,
    });

    expect(delegated).not.toHaveProperty("schedules");
    expect(notes).toEqual([]);
    expect(proposals[0]).toMatchObject({ schedules: false });
  });

  it("wait_for_tasks reports the schedules a task started", async () => {
    const { requester } = await setup();
    const { taskId } = (await delegatePost(requester, { wait: false })).data;

    const waited = await callTool(requester, "wait_for_tasks", {
      taskIds: [taskId],
    });

    expect(waited.notes).toEqual([
      `Task "${String(taskId)}": "forum" started the schedules listed in the data for you, which run until they expire or you end them.`,
    ]);
    expect(waited.data).toMatchObject({
      tasks: [
        {
          taskId,
          status: "completed",
          schedules: [{ scheduleId: `${String(taskId)}:schedule:1` }],
        },
      ],
    });
  });

  it("get_schedule and end_schedule act on a started schedule", async () => {
    const { executor, requester, watcher } = await setup();
    const { data: delegated } = await delegatePost(requester);
    const { scheduleId } = (
      delegated.schedules as { scheduleId: string }[]
    )[0]!;
    await settle();

    await executor.dispatch(reply("r1"));
    await settle();
    const { data: checked } = await callTool(requester, "get_schedule", {
      scheduleId,
    });
    await requester.tools
      .find(({ name }) => name === "end_schedule")
      ?.execute({ scheduleId });
    await settle();

    expect(checked).toMatchObject({
      scheduleId,
      agent: "forum",
      status: "active",
      expiresAt: expiry.toISOString(),
      runs: 1,
      finished: [{ taskId: `${scheduleId}:1`, status: "completed" }],
    });
    expect(watcher.stopped).toEqual(["ended"]);
  });
});
