import {
  findRecappedFile,
  type Agent,
  type Attachment,
  type IncomingTask,
  type Proposal,
  type RemoteFile,
  type TaskRecap,
} from "@agentjam/sdk";
import { MAKE_SKILL } from "../agent/constants.js";
import { DEFAULT_CANVAS_SECONDS } from "../editing/constants.js";
import {
  canvasSchema,
  type Canvas,
  type SourceFootage,
} from "../editing/types.js";
import {
  editableFile,
  editDocuments,
  editImages,
  referenceFiles,
} from "../editing/utils.js";
import { PROJECT_FILE } from "../production/constants.js";
import { EDIT_PROJECT_FILE, EDITED_FILE } from "../studio/constants.js";
import type {
  EarlierProject,
  EditInput,
  EditRequest,
  ProposedEdit,
} from "./types.js";

class Services {
  /**
   * Says why a task has nothing it can be made from, or nothing when it does. An `EDIT_PROJECT_FILE`
   * sent to a new task needs its video or a canvas, since neither its name nor its manifest says
   * which it was made on.
   *
   * @param proposal The proposed task, with its input, attachments and the task it follows up on.
   * @return The reason to decline, or undefined when the task has something to be made from.
   */
  public findSourceProblem({
    input,
    attachments,
    previous,
  }: Proposal<ProposedEdit>) {
    const attached = editableFile(attachments);

    const delivered = editableFile(
      previous?.artifacts.filter(
        (artifact): artifact is RemoteFile => artifact.type === "file",
      ) ?? [],
    );

    if (input.canvas !== undefined && attached?.kind === "project") {
      return `A canvas makes a video from nothing, so it can't also remake the attached ${attached.file.name}`;
    }

    if (input.canvas !== undefined || attached || delivered) return undefined;

    if (
      !previous &&
      attachments.some(({ name }) => name === EDIT_PROJECT_FILE)
    ) {
      return (
        `${EDIT_PROJECT_FILE} needs the video it was edited from attached with it, or canvas set when it was ` +
        "made on a canvas, whose size and length it keeps"
      );
    }

    if (!previous) return undefined;

    return (
      `The task this follows up on delivered no video or ${PROJECT_FILE} to edit. Attach one, or set canvas ` +
      "to make a video from nothing"
    );
  }

  public editInput({
    input,
    text,
    previous,
  }: IncomingTask<ProposedEdit>): EditInput {
    const { instructions } = input;

    // WARNING: a follow-up of the same skill inherits the earlier task's input, so instructions equal to
    // the earlier task's were inherited, and the follow-up's own text says what to change now.
    const isInherited =
      instructions !== undefined &&
      instructions === previous?.input?.instructions;

    return {
      ...input,
      instructions:
        instructions === undefined || isInherited ? text : instructions,
    };
  }

  /**
   * Works out what an edit task edits. A project file attached to the task wins, then a video, unless
   * the task sets a canvas, which the edit is built over instead. A task that follows up on nothing
   * and attaches nothing to edit is built over a default canvas. Otherwise, a follow-up edits the
   * explainer project the earlier task delivered, or changes the earlier task's edit: the
   * `EDIT_PROJECT_FILE` that edit delivered, on the video or canvas it was made on, reading only the
   * files attached to the follow-up, since the earlier ones are already in the project. A project
   * from the recap names the task that delivered it, whose sandbox the edit can take over. The
   * platform leaves earlier artifacts out of a recap past its attachment limit, so a follow-up whose
   * earlier project is missing says so and starts the edit over from the earlier task's files.
   *
   * @param task The edit task, whose `previous` recaps the task it follows up on, if any.
   * @param agent The agent running the task, which recalls earlier tasks in a chain of follow-ups.
   * @return The project, video or canvas to edit, or undefined when there's nothing to edit.
   */
  public async editRequest(
    task: IncomingTask<ProposedEdit>,
    agent: Agent,
  ): Promise<EditRequest | undefined> {
    const { attachments, previous, input } = task;
    const { canvas } = input;
    const attached = editableFile(attachments);

    const attachedProject = attachments.find(
      ({ name }) => name === EDIT_PROJECT_FILE,
    );

    const earlier = attachedProject && {
      project: attachedProject,
      added: attachments,
    };

    // INVARIANT: `findSourceProblem` refuses a task that follows up on nothing and sends an
    // `EDIT_PROJECT_FILE` without its video or a canvas, so only a task with nothing to edit gets this.
    const blank = previous
      ? undefined
      : canvasSchema.parse({
          durationSeconds: input.maxDurationSeconds ?? DEFAULT_CANVAS_SECONDS,
        });

    // INVARIANT: `findSourceProblem` refuses a canvas sent with a project to remake.
    if (attached?.kind === "project") return attached;

    if ((attached !== undefined && canvas === undefined) || !previous)
      return this.studioRequest(attachments, canvas, blank, earlier);

    const project =
      canvas === undefined
        ? findRecappedFile(previous, PROJECT_FILE)
        : undefined;

    if (project) return { kind: "project", file: project };

    const files = [
      ...(await this.chainAttachments(previous, task.from, agent)),
      ...attachments,
    ];

    const recappedProject = findRecappedFile(previous, EDIT_PROJECT_FILE);

    if (earlier) return this.studioRequest(files, canvas, blank, earlier);

    if (recappedProject) {
      return this.studioRequest(files, canvas, blank, {
        project: recappedProject,
        follows: {
          taskId: previous.id,
          video: findRecappedFile(previous, EDITED_FILE),
        },
        added: attachments,
      });
    }

    if (previous.skill === MAKE_SKILL && previous.status === "completed") {
      await task.update(
        `The earlier edit's ${EDIT_PROJECT_FILE} didn't come with this follow-up, so the edit starts over`,
      );
    }

    return this.studioRequest(files, canvas, blank);
  }

  private studioRequest(
    files: Attachment[],
    canvas: Canvas | undefined,
    blank: Canvas | undefined,
    earlier?: EarlierProject,
  ): EditRequest | undefined {
    const footage = this.findFootage(files, canvas, blank);

    if (!footage) return undefined;

    const added = earlier?.added ?? files;

    return {
      kind: "studio",
      source: {
        footage,
        images: editImages(added),
        guidance: editDocuments(added),
        references: referenceFiles(added, footage),
        project: earlier?.project,
        follows: earlier?.follows,
      },
    };
  }

  private findFootage(
    files: Attachment[],
    canvas: Canvas | undefined,
    blank: Canvas | undefined,
  ): SourceFootage | undefined {
    if (canvas) return { kind: "canvas", canvas };

    const editable = editableFile(files);

    if (editable?.kind === "video")
      return { kind: "video", video: editable.file };

    return blank && { kind: "canvas", canvas: blank };
  }

  private async chainAttachments(
    recap: TaskRecap,
    requester: string,
    agent: Agent,
  ): Promise<Attachment[]> {
    if (
      recap.followUp === undefined ||
      editableFile(recap.attachments) !== undefined
    )
      return recap.attachments;

    const earlier = await agent.recallTask({
      requester,
      taskId: recap.followUp.previous,
    });

    return [
      ...(await this.chainAttachments(earlier, requester, agent)),
      ...recap.attachments,
    ];
  }
}

export const FollowUpServices = new Services();
