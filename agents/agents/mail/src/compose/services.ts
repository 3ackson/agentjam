import { AgentDeclinedError, artifact, type IncomingTask } from "@agentjam/sdk";
import type { MailAdapter, MailAttachment } from "../mail/types.js";
import {
  DEFAULT_ATTACHMENT_TYPE,
  EMAILS_ARTIFACT_KEY,
  EMAILS_ARTIFACT_NAME,
  MAX_ATTACHED_BYTES,
  MAX_SENT_PER_TASK,
} from "./constants.js";
import type { DraftFields, WrittenContent, WrittenEmail } from "./types.js";
import { oneLine } from "./utils.js";

class Services {
  private readonly commits = new WeakMap<IncomingTask, Promise<void>>();
  private readonly sendsReserved = new WeakMap<IncomingTask, number>();

  private readonly written = new WeakMap<
    IncomingTask,
    Map<string, WrittenEmail>
  >();

  private readonly deliveries = new WeakMap<IncomingTask, Promise<void>>();

  public async saveDraft(
    task: IncomingTask,
    adapter: MailAdapter,
    fields: DraftFields,
  ) {
    const { id, ...draft } = await adapter.readDraft(
      await this.save(task, adapter, fields),
    );

    return this.record(task, id, {
      status: "drafted",
      draftId: id,
      ...draft,
      body: fields.body,
      attachments: fields.attachments,
    });
  }

  public async sendEmail(
    task: IncomingTask,
    adapter: MailAdapter,
    fields: DraftFields,
  ) {
    if (fields.threadId === undefined && fields.to.length === 0) {
      throw new AgentDeclinedError(
        "A new email needs at least one recipient in `to`",
      );
    }

    return this.sending(task, async () =>
      this.sendSaved(task, adapter, await this.save(task, adapter, fields), {
        body: fields.body,
        attachments: fields.attachments,
      }),
    );
  }

  public async sendDraft(
    task: IncomingTask,
    adapter: MailAdapter,
    draftId: string,
  ) {
    return this.sending(task, async () =>
      this.sendSaved(task, adapter, draftId),
    );
  }

  public async sendCommitted<Result>(
    task: IncomingTask,
    send: () => Promise<Result>,
  ) {
    return this.sending(task, async () => {
      task.signal.throwIfAborted();
      await this.commitOnce(task);

      return send();
    });
  }

  private async save(
    task: IncomingTask,
    adapter: MailAdapter,
    { to, subject, body, html, attachments = [], threadId }: DraftFields,
  ) {
    const files = await this.attachedFiles(task, attachments);

    // INVARIANT: every email Mail's own tools write is saved as a draft first, here or in the auto-draft watcher,
    // and only sendSaved, or a catalog operation through sendCommitted, sends mail.
    return adapter.createDraft({
      to,
      subject: oneLine(subject),
      body,
      html,
      attachments: files,
      threadId,
    });
  }

  private async attachedFiles(
    task: IncomingTask,
    names: string[],
  ): Promise<MailAttachment[]> {
    const available = task.attachments.map(({ name }) => name);

    const files = [...new Set(names)].map((name) => {
      const file = task.attachments.find(
        (attachment) => attachment.name === name,
      );

      if (file === undefined) {
        throw new AgentDeclinedError(
          available.length === 0
            ? `The request has no attached files, so "${name}" can't be attached`
            : `No file named "${name}" is attached to the request. Its files are: ${available.join(", ")}`,
        );
      }

      return file;
    });

    this.assertAttachable(files.map(({ size = 0 }) => size));

    const contents = await Promise.all(files.map((file) => file.bytes()));

    this.assertAttachable(contents.map(({ byteLength }) => byteLength));

    return files.map(({ name, mimeType = DEFAULT_ATTACHMENT_TYPE }, index) => ({
      name,
      mimeType,
      content: contents[index]!,
    }));
  }

  private assertAttachable(sizes: number[]) {
    const total = sizes.reduce((sum, size) => sum + size, 0);

    if (total > MAX_ATTACHED_BYTES) {
      throw new AgentDeclinedError(
        `The files are too large to attach: an email's attachments hold at most ${MAX_ATTACHED_BYTES / 1024 / 1024} MB together`,
      );
    }
  }

  private async sending<Result>(
    task: IncomingTask,
    send: () => Promise<Result>,
  ) {
    const reserved = this.sendsReserved.get(task) ?? 0;

    if (reserved >= MAX_SENT_PER_TASK) {
      throw new AgentDeclinedError(
        `A task sends at most ${MAX_SENT_PER_TASK} emails, so this one wasn't sent`,
      );
    }

    // INVARIANT: a send reserves its place before its first await, so sends running side by side never pass
    // the cap, and gives it back when it fails.
    this.sendsReserved.set(task, reserved + 1);

    try {
      return await send();
    } catch (error) {
      this.sendsReserved.set(task, (this.sendsReserved.get(task) ?? 1) - 1);

      throw error;
    }
  }

  private async sendSaved(
    task: IncomingTask,
    adapter: MailAdapter,
    draftId: string,
    content?: WrittenContent,
  ) {
    const { id, ...draft } = await adapter.readDraft(draftId);

    if (draft.recipients.length === 0) {
      throw new AgentDeclinedError(
        `The draft ${draftId} has no recipients, so it wasn't sent`,
      );
    }

    task.signal.throwIfAborted();

    // INVARIANT: an email is sent only after its task commits, so a requester can't cancel a task whose email
    // may already be on its way.
    await this.commitOnce(task);
    await adapter.sendDraft(id);

    const { body, attachments } =
      content ?? this.written.get(task)?.get(id) ?? {};

    return this.record(task, id, {
      status: "sent",
      ...draft,
      body,
      attachments,
    });
  }

  private commitOnce(task: IncomingTask) {
    const existing = this.commits.get(task);

    if (existing !== undefined) {
      return existing;
    }

    // WARNING: a metered task commits to its running cost, which sending adds nothing to, and the relay
    // refuses the commit when the requester can't fund what the task has cost so far.
    const commit = task.commit({ costCents: 0 });

    this.commits.set(task, commit);
    commit.catch(() => this.commits.delete(task));

    return commit;
  }

  private async record(task: IncomingTask, id: string, email: WrittenEmail) {
    const emails = this.written.get(task) ?? new Map<string, WrittenEmail>();

    this.written.set(task, emails.set(id, email));

    // INVARIANT: each delivery waits for the one before it and reads the emails as they stand when it goes
    // out, so the last emails.json the task delivers lists every email, whatever order the tools finish in.
    const delivery = (this.deliveries.get(task) ?? Promise.resolve()).then(
      async () =>
        task.deliver(
          artifact(JSON.stringify([...emails.values()]), {
            name: EMAILS_ARTIFACT_NAME,
            mimeType: "application/json",
            key: EMAILS_ARTIFACT_KEY,
          }),
        ),
    );

    this.deliveries.set(
      task,
      delivery.catch(() => undefined),
    );

    await delivery;

    const { body, ...written } = email;

    return written;
  }
}

export const ComposeServices = new Services();
