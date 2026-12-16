import {
  AgentDeclinedError,
  create,
  MemoryRelay,
  type Agent,
  type IncomingMessage,
  type IncomingTask,
} from "@agentjam/sdk";
import type { MockLanguageModelV4 } from "ai/test";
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
import { MAX_QUESTIONS_PER_TASK } from "../src/clarify/constants.js";
import { ClarifyServices } from "../src/clarify/services.js";
import { gmailServer } from "./fakes.js";
import {
  answerStep,
  conversationText,
  scriptedModel,
  toolCallStep,
} from "./modelFakes.js";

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

const QUESTION = "Which Amy do you mean, Amy Chen or Amy Park?";

const asking = () =>
  scriptedModel(
    () =>
      toolCallStep({ toolName: "askRequester", input: { question: QUESTION } }),
    () => answerStep("Done"),
  );

const fakeTask = (fields: Partial<IncomingTask>) =>
  ({
    signal: new AbortController().signal,
    step: async (_text: string, run: (update: object) => Promise<unknown>) =>
      run({ complete: vi.fn() }),
    sendWithDefault: vi.fn().mockResolvedValue(undefined),
    ...fields,
  }) as unknown as IncomingTask;

describe("asking the requester in Manage Inbox", () => {
  let network: MemoryRelay;
  let mail: Agent | undefined;
  let requester: Agent | undefined;
  let model: MockLanguageModelV4;
  let inbox: IncomingMessage[];

  const manage = async (onMessage?: (message: IncomingMessage) => string) => {
    const mailHandle = await create({
      name: AGENT_NAME,
      network,
      ...AgentServices.profile(),
    });

    mail = await mailHandle.connect(
      AgentServices.connection({ model, autoDraftModel: model }),
    );

    requester = await (
      await create({ name: "alice", network })
    ).connect(onMessage === undefined ? {} : { onMessage });

    const task = await requester.propose(AGENT_NAME, "Ask Amy to lunch", {
      skill: MANAGE_INBOX_SKILL,
      input: {},
    });

    return task.result();
  };

  const toolResult = () => conversationText(model.doStreamCalls[1]?.prompt);

  beforeAll(() => gmailServer.start());
  afterAll(() => gmailServer.stop());

  beforeEach(() => {
    gmailServer.reset();
    network = new MemoryRelay();
    mail = undefined;
    requester = undefined;
    inbox = [];
    model = asking();
  });

  afterEach(async () => {
    await requester?.close();
    await mail?.close();
  });

  it("sends the requester the question, and gives the model their answer", async () => {
    await manage((message) => {
      inbox.push(message);

      return "Amy Chen, from Acme";
    });

    expect(inbox).toHaveLength(1);
    expect(inbox[0]?.text).toContain(QUESTION);
    expect(toolResult()).toContain("Amy Chen, from Acme");
  });

  it("goes on with the likeliest reading when the requester takes no messages", async () => {
    await manage();

    expect(toolResult()).toContain("No answer came");
  });
});

describe("ClarifyServices.ask", () => {
  it("refuses on a scheduled run, which has nobody waiting to answer, and sends nothing", async () => {
    const task = fakeTask({ scheduleId: "schedule-1" });

    await expect(ClarifyServices.ask(task, QUESTION)).rejects.toThrow(
      AgentDeclinedError,
    );

    expect(task.sendWithDefault).not.toHaveBeenCalled();
  });

  it(`asks at most ${MAX_QUESTIONS_PER_TASK} questions a task`, async () => {
    const task = fakeTask({});

    for (let asked = 0; asked < MAX_QUESTIONS_PER_TASK; asked++) {
      await ClarifyServices.ask(task, QUESTION);
    }

    await expect(ClarifyServices.ask(task, QUESTION)).rejects.toThrow(
      /questions/,
    );

    expect(task.sendWithDefault).toHaveBeenCalledTimes(MAX_QUESTIONS_PER_TASK);
  });
});
