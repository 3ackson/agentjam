import {
  create,
  MemoryRelay,
  type Agent,
  type IncomingMessage,
  type MessageReply,
  type OutgoingTask,
} from "@agentjam/sdk";
import { MockLanguageModelV4 } from "ai/test";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { AGENT_NAME, MANAGE_INBOX_SKILL } from "../src/agent/constants.js";
import { AgentServices } from "../src/agent/services.js";
import { gmailServer } from "./fakes.js";
import { answerStep, conversationText, toolCallStep } from "./modelFakes.js";

vi.mock("ioredis", async () => ({
  Redis: (await import("./fakes.js")).OfflineRedis,
}));

vi.mock("../src/connections/constants.js", async () => ({
  emailConnection: (await import("./fakes.js")).fakeEmailConnection,
}));

vi.mock("../src/mail/commands.js", async () => {
  const fakes = await import("./fakes.js");
  const { GmailAdapter } = await import("../src/mail/adapters/gmail.js");

  return {
    createMailAdapter: (_provider: string, accessToken: string) =>
      new GmailAdapter(accessToken, fakes.gmailServer.rootUrl),
  };
});

const CHANGE = "Only archive the newsletters from this week.";

const READ_GUIDE = toolCallStep({
  toolName: "readSkill",
  input: { name: "gmail-search" },
});

const promptOf = (model: MockLanguageModelV4, call: number) =>
  conversationText(model.doStreamCalls[call]?.prompt);

type Step = ReturnType<typeof toolCallStep> | ReturnType<typeof answerStep>;

describe("steering a running Manage Inbox task", () => {
  let network: MemoryRelay;
  let mail: Agent | undefined;
  let requester: Agent;
  let task: OutgoingTask | undefined;
  let steered: Promise<MessageReply> | undefined;

  const steeringModel = (...steps: Step[]) =>
    new MockLanguageModelV4({
      modelId: "gpt-6-luna",
      doStream: async () => {
        const step = steps.shift()!;

        if (steered === undefined) {
          steered = task!.send(CHANGE, { steer: true });
          await steered;
        }

        return step;
      },
    });

  const manage = async (model: MockLanguageModelV4) => {
    const mailHandle = await create({
      name: AGENT_NAME,
      network,
      ...AgentServices.profile(),
    });

    mail = await mailHandle.connect(
      AgentServices.connection({ model, autoDraftModel: model }),
    );

    task = await requester.propose(AGENT_NAME, "Archive the newsletters", {
      skill: MANAGE_INBOX_SKILL,
      input: {},
    });

    const [answer] = await task.result();

    return answer?.type === "text" ? answer.text : undefined;
  };

  beforeAll(() => gmailServer.start());
  afterAll(() => gmailServer.stop());

  beforeEach(async () => {
    gmailServer.reset();
    network = new MemoryRelay();
    mail = undefined;
    task = undefined;
    steered = undefined;
    requester = await (await create({ name: "alice", network })).connect();
  });

  afterEach(async () => {
    await requester.close();
    await mail?.close();
  });

  it("passes a change sent mid-loop to the model's next step", async () => {
    const model = steeringModel(READ_GUIDE, answerStep("Archived 3 threads."));

    const answer = await manage(model);

    expect((await steered!).text).toContain("Passed your message");
    expect(model.doStreamCalls).toHaveLength(2);
    expect(promptOf(model, 1)).toContain(CHANGE);
    expect(promptOf(model, 1)).toContain("readSkill");
    expect(answer).toBe("Archived 3 threads.");
  });

  it("takes an answer back for a change sent while it was written", async () => {
    const model = steeringModel(
      answerStep("Archived every newsletter."),
      answerStep(" Then put back all but this week's."),
    );

    const answer = await manage(model);

    expect(model.doStreamCalls).toHaveLength(2);
    expect(promptOf(model, 1)).toContain("Archived every newsletter.");
    expect(promptOf(model, 1)).toContain(CHANGE);

    expect(answer).toBe(
      "Archived every newsletter. Then put back all but this week's.",
    );
  });

  it("declines a change sent to a task that isn't running", () => {
    const change = {
      taskId: "task-1",
      steer: true,
      text: CHANGE,
    } as IncomingMessage;

    const { onMessage } = AgentServices.connection({
      model: steeringModel(),
      autoDraftModel: steeringModel(),
    });

    expect(() => onMessage?.(change, requester)).toThrow(
      "isn't taking changes right now",
    );
  });
});
