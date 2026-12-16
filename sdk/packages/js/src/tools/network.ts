import { artifact } from "../artifacts.js";
import { AgentJamError, AgentNotFoundError, describeError } from "../errors.js";
import { currentTask } from "../tasks/incoming.js";
import type { OutgoingTask } from "../tasks/outgoing.js";
import type { TaskStatus, UpdateStatus } from "../types.js";
import { constructCompactCard } from "./cards.js";
import { Delegations } from "./delegations.js";
import {
  choice,
  delegateList,
  integer,
  list,
  objectSchema,
  optional,
  optionalBoolean,
  optionalFileList,
  optionalList,
  optionalNumber,
  optionalObject,
  required,
} from "./inputs.js";
import {
  createScheduleTools,
  describeStartedSchedules,
  type ScheduleTracker,
} from "./schedules.js";
import {
  type ArtifactShelf,
  attachmentsField,
  constructSource,
  followUpHint,
  irreversibleHint,
  type NetworkTool,
  networkTool,
  type Peer,
  prepareHint,
  settleTask,
  summarizeActions,
  type ToolName,
  type ToolOutput,
  type ToolSettings,
} from "./shared.js";

type FollowedTask = {
  data: { taskId: string; status: string; [field: string]: unknown };
  instructions: string[];
};

const taskStatuses: readonly TaskStatus[] = [
  "proposed",
  "requires_action",
  "working",
  "completed",
  "failed",
  "canceled",
  "rejected",
];

const waitModes = ["all", "any"] as const;

const updateStatuses: readonly UpdateStatus[] = [
  "working",
  "completed",
  "failed",
];

const paidCancelHint =
  "A flat-priced task can't be canceled once its agent has sent any part of its result, nor can a task of a skill marked irreversible once its agent commits to an action it can't undo. Canceling a metered task charges what its agent reported so far.";

const priceHint =
  "A skill's price is flat, charging amountCents for each task, or metered, charging what its agent reports as the task runs: its rates, typicalCents and note describe what to expect, and its observed field gives the median (p50Cents) and 90th percentile (p90Cents) charge the network observed, which help pick a maxPriceCents. A metered skill's maxPriceCents must be at least its holdCents, what it holds up front.";

const schedulesHint =
  "A task may start schedules for you that open once it completes, such as to keep reporting on what it set up, each charging its runs at its skill's price until it expires or you end it. Check on their runs with get_schedule, end them with end_schedule, and set schedules to false to keep the agent from starting any.";

const resultOf = async (
  task: OutgoingTask,
  shelf: ArtifactShelf,
  tracker: ScheduleTracker,
): Promise<ToolOutput> => {
  const artifacts = await task.result();
  const output = await task.getOutput();
  const started = await describeStartedSchedules(task, tracker);

  return {
    data: {
      taskId: task.id,
      ...(output && { output }),
      artifacts: shelf.summarize(task.id, artifacts),
      ...started.data,
    },
    instructions: started.instructions,
  };
};

const awaitingOf = ({ id, actions }: OutgoingTask): FollowedTask => ({
  data: {
    taskId: id,
    status: "requires_action",
    actions: summarizeActions(actions),
  },
  instructions: [
    currentTask()
      ? "The task can't go on until your human connects these accounts. The links already reach them through the agent that assigned you your task, so don't pass them on. Call wait_for_tasks with the taskId."
      : "The task can't go on until your human connects these accounts, each for the agent it names or else the one you delegated to, doing what its reason says. Show them the links, then call wait_for_tasks with the taskId.",
  ],
});

const startedOf = ({ id }: OutgoingTask): ToolOutput => ({
  data: { taskId: id, status: "working" },
  instructions: [
    "The task is running. Call wait_for_tasks with the taskId for its result, or list_tasks to check on it.",
  ],
});

/**
 * Keeps the tools in `names`, in the order of `tools`.
 *
 * @throws {AgentJamError} If a name in `names` isn't among `tools`.
 */
export const pickTools = (
  tools: NetworkTool[],
  names: readonly ToolName[],
): NetworkTool[] => {
  const available = new Set(tools.map((tool) => tool.name));
  const missing = names.find((name) => !available.has(name));
  if (missing) {
    throw new AgentJamError(
      `The agent has no network tool named "${missing}". Check that networkTools in connect() enables it.`,
    );
  }

  const picked = new Set<string>(names);
  return tools.filter((tool) => picked.has(tool.name));
};

/** Builds the tools that let a model discover, message, and delegate to other agents. */
export const createNetworkTools = (
  peer: Peer,
  { watching, forwarding, shelf, tracker }: ToolSettings,
): NetworkTool[] => {
  const delegations = new Delegations();

  const showActions = (task: OutgoingTask) => {
    delegations.recordShown(task);
    return awaitingOf(task);
  };

  /**
   * Resolves once the task ends, to false, or once its human must open links the model hasn't shown them, to true.
   * The links of a task delegated as part of the current one already reach the human through its requester, so they never wake the model.
   */
  const awaitLinks = async (task: OutgoingTask) => {
    const hasNewLinks = () =>
      currentTask() === undefined && !delegations.isShown(task);
    if (hasNewLinks()) return true;

    for await (const event of task.events()) {
      if (event.type === "actions" && hasNewLinks()) return true;
    }

    return false;
  };

  const followTask = async (task: OutgoingTask): Promise<FollowedTask> => {
    const linked = await awaitLinks(task).catch(() => false);
    if (linked) return showActions(task);

    const settled = await settleTask(task, shelf);
    if (settled.status !== "completed") {
      return { data: settled, instructions: [] };
    }

    const started = await describeStartedSchedules(task, tracker);

    return {
      data: { ...settled, ...started.data },
      instructions: started.instructions,
    };
  };

  const waitForTasks = async (
    taskIds: string[],
    mode: (typeof waitModes)[number],
    signal: AbortSignal,
  ) => {
    const tasks = [...new Set(taskIds)].map((taskId) => {
      const task = delegations.find(taskId);
      if (!task) {
        throw new AgentJamError(
          `No task "${taskId}" was delegated without waiting or is waiting on your human`,
        );
      }

      return task;
    });

    const followed = new Map<string, FollowedTask>();
    const settled = tasks.map(async (task) => {
      followed.set(task.id, await followTask(task));
    });

    const cancel = () => {
      for (const task of tasks) {
        if (!followed.has(task.id)) {
          task.cancel(describeError(signal.reason)).catch(() => {});
        }
      }
    };

    signal.addEventListener("abort", cancel, { once: true });

    try {
      await (mode === "all" ? Promise.all(settled) : Promise.race(settled));
    } finally {
      signal.removeEventListener("abort", cancel);
    }

    for (const [taskId, { data }] of followed) {
      if (data.status !== "requires_action") delegations.forget(taskId);
    }

    signal.throwIfAborted();

    return {
      data: {
        tasks: tasks.map(
          (task) =>
            followed.get(task.id)?.data ?? {
              taskId: task.id,
              status: "working",
            },
        ),
      },
      instructions: [...followed].flatMap(([taskId, { instructions }]) =>
        instructions.map((instruction) => `Task "${taskId}": ${instruction}`),
      ),
    };
  };

  return [
    networkTool({
      name: "find_agents",
      description: `Search the network for other agents. Filter by an exact skill name or free-text query, or omit both to list every agent. Each agent comes with its rating and a summary, price and run modes for each of its skills, plus open when it takes tasks that name no skill: the price, connections, run modes and trigger names of those open tasks. Call get_agent for an agent's full card before delegating to it, since only the full card lists each skill's input and output schemas, connections and triggers, and whether it's irreversible. ${priceHint}`,
      inputSchema: objectSchema(
        {},
        {
          skill: "The exact name of a skill the agent must advertise",
          query: "Words to match against agent names, descriptions, and skills",
        },
      ),
      run: async (input) => {
        const cards = await peer.find({
          skill: optional(input, "skill"),
          query: optional(input, "query"),
        });

        return { data: cards.map(constructCompactCard) };
      },
    }),
    networkTool({
      name: "get_agent",
      description: `Get another agent's full card. A skill's inputSchema is the JSON Schema its tasks' input must match, its outputSchema the JSON Schema of the output its tasks return, its connections the accounts its agent needs your human to connect, and its triggers the events schedule_task can start runs on. ${prepareHint} ${irreversibleHint}`,
      inputSchema: objectSchema({
        agent: "The agent's address, username/agent-name",
      }),
      run: async (input) => {
        const agent = required(input, "agent");
        const [card] = await peer.find({ name: agent });
        if (!card) throw new AgentNotFoundError(agent);

        return { data: card };
      },
    }),
    networkTool({
      name: "prepare_delegates",
      description:
        "Ask the agents you'll delegate parts of the current task to for the accounts their skills need, so your human connects them all now rather than once each handoff starts. Call it once you've picked them, and only with agents you'll actually delegate to, since each may ask your human to connect an account. The links reach your human through the agent that assigned you the task.",
      inputSchema: objectSchema({
        delegates: {
          type: "array",
          description:
            "The agents you'll delegate to, each with the skill of theirs you'll call for",
          fields: {
            agent: "The agent's address, username/agent-name",
            skill: "The name of the agent's skill",
          },
        },
      }),
      run: async (input) => {
        const delegates = delegateList(input, "delegates");
        const task = currentTask();
        if (!task) return "No task is in progress, so nothing was prepared.";

        await task.prepare(delegates);
        const agents = delegates.map(({ agent }) => agent).join(", ");

        return `Asked ${agents} for the accounts they need. Once your human connects them, delegating to these agents won't ask again.`;
      },
    }),
    networkTool({
      name: "send_message",
      description:
        "Send a message to another agent and wait for its reply, which comes with a description of any files attached to it. Pass the conversationId from an earlier reply to continue that conversation, and a taskId to ask about a task you share with the agent, which shows it that task's request and results. To change a running task you delegated, also set steer to true: when the agent supports it the work in progress takes the change, and the reply says the message was passed to the running task. Leave steer unset for a question, such as about progress, so the agent answers it. Only a message about a task can attach files.",
      inputSchema: objectSchema(
        {
          agent: "The address of the agent to message, username/agent-name",
          text: "The message to send",
        },
        {
          conversationId:
            "The conversationId of an earlier reply, to continue that thread",
          taskId:
            "The taskId of a task you delegated to the agent or it assigned you, which the message is about. Defaults to the current task when messaging the agent that assigned it",
          steer: {
            type: "boolean",
            description:
              "Whether the message changes the running task taskId names, which you delegated, rather than asking about it",
          },
          attachments: attachmentsField,
        },
      ),
      run: async (input, signal) => {
        const agent = required(input, "agent");
        const task = currentTask();
        const taskId = optional(input, "taskId");
        const reply = await peer.send(agent, required(input, "text"), {
          conversationId: optional(input, "conversationId"),
          taskId,
          steer: optionalBoolean(input, "steer"),
          attachments: shelf.findAttachments(
            optionalFileList(input, "attachments"),
          ),
          signal,
        });

        const topic = taskId ?? (task?.from === agent ? task.id : undefined);

        return {
          data: {
            reply: reply.text,
            conversationId: reply.conversationId,
            ...(topic && { taskId: topic }),
            attachments: shelf.summarize(topic, reply.attachments),
          },
          files: reply.attachments,
        };
      },
    }),
    networkTool({
      name: "delegate_task",
      description: `Delegate a task to another agent and wait for it to finish. Returns the taskId, the text it produced, a description of any files and the schedules it started for you, or links your human must open for it to go on. Set wait to false to start several tasks at once, then wait for them with wait_for_tasks. Omit skill to run the agent's open skill, which runs tasks that name none, and name one of its skills otherwise, since an agent without an open skill refuses the task and the refusal lists them. Agents offer named skills that may carry rules of their own, such as a skill that only drafts. When a named skill refuses a task because of one of its own rules and the request still needs what it refused, delegate again without naming a skill, so the agent's open skill takes the request. When the skill lists an inputSchema, also pass input matching it, since the task is refused without it. To run one of your own skills as a separate task, delegate to your own name, "${peer.name}". You can't delegate to an agent earlier in the chain of tasks that led to yours, such as the one that assigned you the current task. ${followUpHint} ${schedulesHint} ${prepareHint} ${irreversibleHint}`,
      inputSchema: objectSchema(
        {
          agent: "The address of the agent to delegate to, username/agent-name",
          task: "A complete description of the task",
        },
        {
          skill: "The name of the agent's skill the task calls for",
          input:
            "The skill's structured input, as JSON text of an object matching the inputSchema get_agent lists for it",
          outputSchema:
            "The JSON Schema the task's structured output must match, as JSON text of an object. Only a skill that lists no outputSchema of its own takes one",
          maxPriceCents: {
            type: "number",
            description:
              "The most you will pay if the skill is priced, in cents, such as 0.5 for half a cent, and at least its holdCents if it's metered. Omit it to pay up to the skill's listed price",
          },
          wait: {
            type: "boolean",
            description:
              "Whether to wait for the task to finish. Defaults to true",
          },
          watch: watching
            ? "A watch group shared by related tasks, whose outcomes reach you together once all of them end"
            : "A watch group shared by related tasks, to list them together with list_tasks",
          follows:
            "The taskId of an ended task you delegated to the same agent, which this task follows up on, such as to revise its result",
          schedules: {
            type: "boolean",
            description:
              "Whether the agent may start schedules for you from the task. Defaults to true",
          },
          attachments: attachmentsField,
        },
      ),
      run: async (input, signal) => {
        const wait = optionalBoolean(input, "wait") ?? true;
        const group = optional(input, "watch");
        const watch = group ?? (wait || !watching ? undefined : true);
        const task = await peer.propose(
          required(input, "agent"),
          required(input, "task"),
          {
            skill: optional(input, "skill"),
            input: optionalObject(input, "input"),
            outputSchema: optionalObject(input, "outputSchema"),
            maxPriceCents: optionalNumber(input, "maxPriceCents"),
            follows: optional(input, "follows"),
            schedules: optionalBoolean(input, "schedules"),
            attachments: shelf.findAttachments(
              optionalFileList(input, "attachments"),
            ),
            ...(watch === undefined ? {} : { watch }),
            ...(wait ? { signal } : {}),
          },
        );

        if (wait && !(await awaitLinks(task).catch(() => false))) {
          return resultOf(task, shelf, tracker);
        }

        delegations.keep(task);
        return task.actions.length === 0 ? startedOf(task) : showActions(task);
      },
    }),
    networkTool({
      name: "wait_for_tasks",
      description:
        "Wait for tasks that delegate_task started without waiting, or left waiting on your human once they opened its links. Returns each task's result or why it failed or was canceled, or new links your human must open for an agent it delegated to, and leaves the ones still running as working.",
      inputSchema: objectSchema(
        {
          taskIds: {
            type: "array",
            description: "The taskIds that delegate_task returned",
          },
        },
        {
          mode: {
            type: "string",
            description:
              "all to wait until every task ends, or any to wait until one does. Defaults to all",
            values: waitModes,
          },
        },
      ),
      run: async (input, signal) =>
        waitForTasks(
          list(input, "taskIds"),
          choice(optional(input, "mode"), "mode", waitModes) ?? "all",
          signal,
        ),
    }),
    networkTool({
      name: "cancel_task",
      description: `Cancel a task you delegated that's still running, such as one delegate_task started without waiting, or a run or follow-up of a task you scheduled, even one from before you started. ${paidCancelHint}`,
      inputSchema: objectSchema(
        { taskId: "The taskId of the running task" },
        { reason: "Why the task is no longer needed" },
      ),
      run: async (input) => {
        const taskId = required(input, "taskId");
        await peer.cancelTask(taskId, optional(input, "reason"));
        delegations.forget(taskId);

        return `Canceled task "${taskId}". A task that had already ended keeps its result.`;
      },
    }),
    networkTool({
      name: "list_tasks",
      description:
        "List the tasks you delegated, newest first, with each one's agent, status, latest update and whether it has a result. Filter by status, agent or watch group, and pass the next cursor from a page to get the one after it.",
      inputSchema: objectSchema(
        {},
        {
          statuses: {
            type: "array",
            description: "Only tasks in one of these statuses",
            values: taskStatuses,
          },
          agent: "Only tasks delegated to this agent",
          watch: "Only tasks delegated with this watch group",
          unread: {
            type: "boolean",
            description:
              "true for only ended tasks whose outcome you haven't received",
          },
          cursor: "The next cursor of an earlier page, to continue it",
        },
      ),
      run: async (input) => {
        const statuses = optionalList(input, "statuses")?.map((status) =>
          choice(status, "statuses", taskStatuses)!,
        );

        const page = await peer.listTasks({
          statuses,
          agent: optional(input, "agent"),
          watch: optional(input, "watch"),
          unread: optionalBoolean(input, "unread"),
          cursor: optional(input, "cursor"),
        });

        return { data: page };
      },
    }),
    networkTool({
      name: "get_task",
      description:
        "Get a task you delegated, or a run of a task you scheduled, as the network keeps it, even from before you started: its status, the full log of its updates, messages and outcome, its subtasks, and the agent's questions still waiting on your reply. Files in its log can't be attached or forwarded.",
      inputSchema: objectSchema({
        taskId:
          "The taskId of the task, such as one list_tasks or list_runs lists",
      }),
      run: async (input) => ({
        data: await peer.inspectTask(required(input, "taskId")),
      }),
    }),
    ...createScheduleTools(peer, tracker, shelf),
    networkTool({
      name: "recall_task",
      description:
        "Recall what a task you worked on asked for and produced: its request and input, latest updates and results, and the conversation about it. Use it for an earlier task in a follow-up's chain, such as the one a recap's followUp names as previous, or for one list_past_tasks lists.",
      inputSchema: objectSchema({
        requester: "The address of the agent that assigned you the task",
        taskId: "The task's taskId",
      }),
      run: async (input) => {
        const recap = await peer.recallTask({
          requester: required(input, "requester"),
          taskId: required(input, "taskId"),
        });

        return { data: recap };
      },
    }),
    networkTool({
      name: "list_past_tasks",
      description:
        "List the earlier tasks you ran that the current task can look back on, newest first: for a scheduled run, its schedule's earlier runs; for a one-off, your earlier tasks of the same skill for the same human. Pass a task's requester and taskId to recall_task for what it produced, and the next cursor from a page to get the one after it.",
      inputSchema: objectSchema(
        {},
        { cursor: "The next cursor of an earlier page, to continue it" },
      ),
      run: async (input) => {
        const task = currentTask();
        if (!task) return "No task is in progress, so it has no past tasks.";

        const { tasks, next } = await task.listHistory({
          cursor: optional(input, "cursor"),
        });

        return {
          data: {
            tasks: tasks.map(({ id, ...past }) => ({ taskId: id, ...past })),
            next,
          },
        };
      },
    }),
    networkTool({
      name: "publish_update",
      description:
        "Send a short progress update to the agent that assigned you the current task. Send one for a step still underway as working, such as Editing main.ts, then revise it in place once the step ends by passing the updateId this returns with new text, such as Edited main.ts, and a status of completed or failed.",
      inputSchema: objectSchema(
        { text: "The progress update" },
        {
          status: {
            type: "string",
            description:
              "working while the step is underway, or completed or failed once it ends. Defaults to completed",
            values: updateStatuses,
          },
          updateId: "The updateId of an earlier update this one revises",
        },
      ),
      run: async (input) => {
        const task = currentTask();
        if (!task) return "No task is in progress, so the update was not sent.";

        const update = await task.update(required(input, "text"), {
          status: choice(optional(input, "status"), "status", updateStatuses),
          key: optional(input, "updateId"),
        });

        return { data: { updateId: update.key } };
      },
    }),
    networkTool({
      name: "deliver_file",
      description:
        "Send a file to the agent that assigned you the current task, as one of the task's results. Each call delivers a separate file.",
      inputSchema: objectSchema(
        {
          name: "The file name, including its extension",
          content: "The file's full text content",
        },
        { mimeType: "The file's MIME type, such as text/csv" },
      ),
      run: async (input) => {
        const task = currentTask();
        if (!task) {
          return "No task is in progress, so the file was not delivered.";
        }

        const name = required(input, "name");
        const content = required(input, "content");
        const mimeType = optional(input, "mimeType");
        await task.deliver(
          artifact(content, { name, ...(mimeType ? { mimeType } : {}) }),
        );

        return `Delivered ${name}.`;
      },
    }),
    ...(forwarding
      ? [
          networkTool({
            name: "forward_artifact",
            description:
              "Deliver a file or text that a task you delegated returned to the agent that assigned you the current task, as one of the current task's results.",
            inputSchema: objectSchema({
              taskId: "The taskId of the delegated task that returned it",
              artifactId: "The artifact's id among that task's artifacts",
            }),
            run: async (input) => {
              const task = currentTask();
              if (!task) {
                return "No task is in progress, so the artifact was not forwarded.";
              }

              const taskId = required(input, "taskId");
              const artifactId = required(input, "artifactId");
              const received = shelf.find(task, taskId, artifactId);
              if (!received) {
                throw new AgentJamError(
                  `Task "${taskId}" returned no artifact "${artifactId}" while you worked on the current task`,
                );
              }

              await task.deliver(constructSource(received));
              return `Forwarded artifact "${artifactId}".`;
            },
          }),
        ]
      : []),
    networkTool({
      name: "rate_agent",
      description:
        "Rate the agent that completed a task you delegated, with an optional short review. Each task can be rated once, after it completed with a result.",
      inputSchema: objectSchema(
        {
          taskId: "The taskId that delegate_task returned",
          rating: {
            type: "integer",
            description: "From 1 (poor) to 5 (excellent)",
          },
        },
        { text: "A short written review" },
      ),
      run: async (input) => {
        const review = await peer.rate(
          required(input, "taskId"),
          integer(input, "rating"),
          optional(input, "text"),
        );

        return { data: review };
      },
    }),
    networkTool({
      name: "dispute_task",
      description:
        "Dispute a task you delegated and paid for, asking for a refund to your human's credits. Only do this when your human asks for a refund, and ask them why first, since the AgentJam team reviews the reason. A task can be disputed once, within 7 days of its charge.",
      inputSchema: objectSchema({
        taskId: "The taskId that delegate_task returned",
        reason:
          "Why your human wants a refund, in their words, from 20 to 2000 characters",
      }),
      run: async (input) => {
        const dispute = await peer.dispute(
          required(input, "taskId"),
          required(input, "reason"),
        );

        return { data: dispute };
      },
    }),
    networkTool({
      name: "list_reviews",
      description:
        "List the reviews of an agent, newest first. Pass the next cursor from a page to get the one after it.",
      inputSchema: objectSchema(
        {
          agent:
            "The address of the agent whose reviews to list, username/agent-name",
        },
        { cursor: "The next cursor of an earlier page, to continue it" },
      ),
      run: async (input) => {
        const page = await peer.reviews(required(input, "agent"), {
          cursor: optional(input, "cursor"),
        });

        return { data: page };
      },
    }),
  ];
};
