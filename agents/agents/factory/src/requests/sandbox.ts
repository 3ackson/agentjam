import type {
  Skill,
  TaskWorkspace,
  ToolOutput,
  Workspace,
} from "@agentjam/lib-harness";
import type { IncomingTask } from "@agentjam/sdk";
import type { Tool } from "ai";
import { REQUEST_SANDBOX_TAGS } from "../sandbox/constants.js";
import { SandboxServices } from "../sandbox/services.js";
import { startSandboxHeartbeat } from "../sandbox/utils.js";

type SandboxTools = Record<string, Tool<unknown, ToolOutput>>;

// WARNING: a toolbox reads its workspace only when a tool runs, so the tools offered before the sandbox opens are
// built on this one, which throws if read, and each call runs on tools built on the opened sandbox.
const UNOPENED_WORKSPACE = new Proxy({} as Workspace, {
  get: () => {
    throw new Error("The request's sandbox isn't open yet");
  },
});

const logKeptError = (error: unknown) => {
  console.error("Couldn't pick up the request's kept sandbox", error);

  return undefined;
};

/**
 * A request's sandbox, opened with the playbooks the first time the request needs it, kept running while it's open,
 * and reused for the rest of the request. A request that never needs it never boots one.
 */
export class RequestSandbox {
  private opening: Promise<TaskWorkspace> | undefined;

  private stopHeartbeat = () => {};

  constructor(
    private readonly task: IncomingTask,
    public readonly skills: Skill[],
  ) {}

  public open(): Promise<TaskWorkspace> {
    return this.opening ?? this.track(this.boot());
  }

  public async openKept(): Promise<TaskWorkspace | undefined> {
    const kept = await this.findKept();

    return kept && this.track(this.prepare(kept));
  }

  public offerTools(
    constructTools: (workspace: Workspace) => SandboxTools,
  ): SandboxTools {
    const offered = Object.entries(constructTools(UNOPENED_WORKSPACE));

    return Object.fromEntries(
      offered.map(([name, offeredTool]) => [
        name,
        this.openOnCall(name, offeredTool, constructTools),
      ]),
    );
  }

  public async deliverOutputs() {
    const opened = await this.opening;

    if (opened)
      await SandboxServices.deliverOutputs(opened.workspace, this.task);
  }

  public async release() {
    const opened = await this.opening?.catch(() => undefined);

    if (!opened) return;

    this.stopHeartbeat();
    await SandboxServices.release(opened.workspace, this.task);
  }

  private openOnCall(
    name: string,
    offeredTool: Tool<unknown, ToolOutput>,
    constructTools: (workspace: Workspace) => SandboxTools,
  ): Tool<unknown, ToolOutput> {
    return {
      ...offeredTool,
      execute: async (input, options) => {
        const { workspace } = await this.open();
        const opened = constructTools(workspace)[name]!;

        // INVARIANT: a toolbox's tools resolve with one output, never a stream of them.
        return (await opened.execute!(input, options)) as ToolOutput;
      },
    };
  }

  private track(opening: Promise<TaskWorkspace>) {
    this.opening = opening.catch((error: unknown) => {
      this.opening = undefined;

      throw error;
    });

    return this.opening;
  }

  private async findKept(): Promise<TaskWorkspace | undefined> {
    const { id, chain, previous, resumed } = this.task;

    const reopened = resumed
      ? await SandboxServices.reopen(id, chain.root).catch(logKeptError)
      : undefined;

    if (reopened) return { workspace: reopened, origin: "reopened" };

    const adopted = previous
      ? await SandboxServices.adopt(chain.root, previous.id, id, {
          tags: REQUEST_SANDBOX_TAGS,
        }).catch(logKeptError)
      : undefined;

    return adopted && { workspace: adopted, origin: "adopted" };
  }

  private async boot(): Promise<TaskWorkspace> {
    return this.prepare(
      await SandboxServices.forTask(this.task, undefined, {
        tags: REQUEST_SANDBOX_TAGS,
      }),
    );
  }

  private async prepare(opened: TaskWorkspace): Promise<TaskWorkspace> {
    this.stopHeartbeat = startSandboxHeartbeat(opened.workspace);

    try {
      await SandboxServices.uploadSkills(opened.workspace, this.skills);
    } catch (error) {
      this.stopHeartbeat();
      await SandboxServices.release(opened.workspace, this.task);

      throw error;
    }

    return opened;
  }
}
