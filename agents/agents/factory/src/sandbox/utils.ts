import { WorkspaceCommands, type Workspace } from "@agentjam/lib-harness";
import { SANDBOX_HEARTBEAT_MS, SANDBOX_TIMEOUT_MS } from "./constants.js";

export const keepSandboxRunning = async <T>(
  workspace: Workspace,
  work: () => Promise<T>,
): Promise<T> => {
  const { sandbox } = workspace;

  const heartbeat = setInterval(() => {
    WorkspaceCommands.setTimeout(sandbox, SANDBOX_TIMEOUT_MS).catch(
      (error: unknown) =>
        console.error(`Failed to extend sandbox ${sandbox.sandboxId}`, error),
    );
  }, SANDBOX_HEARTBEAT_MS);

  try {
    return await work();
  } finally {
    clearInterval(heartbeat);
  }
};
