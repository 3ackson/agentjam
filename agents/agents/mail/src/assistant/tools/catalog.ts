import {
  ApiServices,
  type CatalogEntry,
  type CatalogSource,
  type SpillWriter,
} from "@agentjam/lib-harness";
import type { IncomingTask } from "@agentjam/sdk";
import { tool, type Tool } from "ai";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { z } from "zod";
import { ComposeServices } from "../../compose/services.js";
import { emailConnection } from "../../connections/constants.js";
import type {
  MailApi,
  MailOperationGroup,
  MailProvider,
} from "../../mail/types.js";
import { MAX_RESULT_READ_CHARS, RESULTS_DIRECTORY } from "../constants.js";

const constructCommittedSend = (
  entry: CatalogEntry,
  task: IncomingTask,
): CatalogEntry => ({
  ...entry,
  execute: (input, options) =>
    ComposeServices.sendCommitted(task, () => entry.execute(input, options)),
});

export const mailCatalogSource = (
  { baseUrl, operations, headers, groups }: MailApi,
  provider: MailProvider,
  withheld: MailOperationGroup[],
): CatalogSource => {
  const sending = new Set(groups.sending);

  const source = ApiServices.source({
    name: provider,
    baseUrl,
    connection: emailConnection,
    operations,
    exclude: withheld.flatMap((group) => groups[group]),
    ...(headers && { headers }),
  });

  // INVARIANT: an operation that sends commits the task and takes a place under its send cap first, as sendEmail does.
  return {
    ...source,
    entries: async (task) =>
      (await source.entries(task)).map((entry) =>
        sending.has(entry.name) ? constructCommittedSend(entry, task) : entry,
      ),
  };
};

/** Where a task keeps the catalog results too large to show, on the host, which its loop and workers read back. */
export class ResultFiles {
  private readonly directory: string;

  public constructor(taskId: string) {
    this.directory = join(RESULTS_DIRECTORY, basename(taskId));
  }

  public readonly spill: SpillWriter = async (name, content) => {
    const file = basename(name);

    await mkdir(this.directory, { recursive: true });
    await writeFile(join(this.directory, file), content);

    return file;
  };

  public tools(): Record<"readResult", Tool> {
    return {
      readResult: tool({
        description:
          "Reads a result too large to show, from the file callTool named, starting `offset` characters in. " +
          `It returns at most ${MAX_RESULT_READ_CHARS} characters, and the offset to read the rest from`,
        inputSchema: z.object({
          file: z.string().min(1),
          offset: z.number().int().min(0).default(0),
        }),
        execute: ({ file, offset }) => this.read(file, offset),
      }),
    };
  }

  public async remove() {
    await rm(this.directory, { recursive: true, force: true });
  }

  private async read(file: string, offset: number) {
    const content = await readFile(
      join(this.directory, basename(file)),
      "utf8",
    ).catch(() => undefined);

    if (content === undefined) return `No result file is named ${file}`;

    const end = offset + MAX_RESULT_READ_CHARS;

    return JSON.stringify({
      text: content.slice(offset, end),
      nextOffset: end < content.length ? end : undefined,
    });
  }
}
