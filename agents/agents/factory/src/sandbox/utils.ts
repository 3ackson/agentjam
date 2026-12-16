import { WorkspaceCommands, type Workspace } from "@agentjam/lib-harness";
import { SANDBOX_HEARTBEAT_MS, SANDBOX_TIMEOUT_MS } from "./constants.js";

export const startSandboxHeartbeat = ({ sandbox }: Workspace) => {
  const heartbeat = setInterval(() => {
    WorkspaceCommands.setTimeout(sandbox, SANDBOX_TIMEOUT_MS).catch(
      (error: unknown) =>
        console.error(`Failed to extend sandbox ${sandbox.sandboxId}`, error),
    );
  }, SANDBOX_HEARTBEAT_MS);

  return () => clearInterval(heartbeat);
};
