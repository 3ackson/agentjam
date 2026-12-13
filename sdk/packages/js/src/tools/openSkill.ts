import type { OpenSkillToolOptions } from "../agent.js";
import { AgentJamError } from "../errors.js";
import type { IncomingTask } from "../tasks/incoming.js";
import type { SkillCard } from "../types.js";
import {
  choice,
  objectSchema,
  optionalFileList,
  optionalObject,
  required,
} from "./inputs.js";
import { readScheduleOptions, scheduleFields } from "./schedules.js";
import {
  attachmentsField,
  type NetworkTool,
  networkTool,
  type Peer,
  settleTask,
  type ToolSettings,
} from "./shared.js";

const describeSkill = ({ name, description, inputSchema }: SkillCard) => ({
  name,
  description,
  ...(inputSchema && { inputSchema }),
});

const createRunSkillTool = (
  peer: Peer,
  skills: SkillCard[],
  { shelf }: Pick<ToolSettings, "shelf">,
) => {
  const names = skills.map(({ name }) => name);

  return networkTool({
    name: "run_skill",
    description: `Run one of your own skills as a separate task of the current one and wait for it to finish. Returns the taskId, the text it produced, a description of any files, which you can forward, and its structured output. When the skill lists an inputSchema, also pass input matching it. Pass attachments to hand it files, such as the ones the current task came with, since it receives none otherwise. Your skills: ${JSON.stringify(skills.map(describeSkill))}`,
    inputSchema: objectSchema(
      {
        skill: {
          type: "string",
          description: "The name of the skill to run",
          values: names,
        },
        task: "A complete description of the task",
      },
      {
        input:
          "The skill's structured input, as JSON text of an object matching its inputSchema",
        attachments: attachmentsField,
      },
    ),
    run: async (input, signal) => {
      const task = await peer.propose(peer.name, required(input, "task"), {
        skill: choice(required(input, "skill"), "skill", names),
        input: optionalObject(input, "input"),
        attachments: shelf.findAttachments(
          optionalFileList(input, "attachments"),
        ),
        signal,
      });

      return JSON.stringify(await settleTask(task, shelf));
    },
  });
};

const createScheduleTool = (task: IncomingTask) =>
  networkTool({
    name: "schedule_for_requester",
    description: `Start a schedule that runs one of your skills for "${task.from}", who assigned you the current task, on a cron or each time one of the skill's triggers fires, such as to keep reporting on what the task set up. Pass exactly one of cron and trigger. It opens once the current task completes, and is refused if the skill rejects it or "${task.from}" opted out of schedules. Returns the schedule's id, its skill, and whether "${task.from}"'s human must connect accounts before its first run.`,
    inputSchema: objectSchema(
      { task: "A complete description of what each run does" },
      scheduleFields,
    ),
    run: async (input) => {
      const started = await task.schedule(
        required(input, "task"),
        readScheduleOptions(input),
      );

      return JSON.stringify(started);
    },
  });

/**
 * Picks the skills `run_skill` offers: the ones `runnableSkills` lists, else all of them, never the task's own or
 * the agent's default skill, so no loop starts an open loop from inside itself.
 *
 * @throws {AgentJamError} If `runnableSkills` names the default skill or a skill the agent doesn't have.
 */
const pickRunnableSkills = (
  skills: SkillCard[],
  task: IncomingTask,
  runnableSkills: string[] | undefined,
) => {
  const names = new Set(skills.map(({ name }) => name));
  const unknown = runnableSkills?.find((name) => !names.has(name));
  if (unknown !== undefined) {
    throw new AgentJamError(
      `The agent has no skill named "${unknown}" for run_skill to run`,
    );
  }

  const defaultSkill = skills.find((skill) => skill.default)?.name;
  if (defaultSkill !== undefined && runnableSkills?.includes(defaultSkill)) {
    throw new AgentJamError(
      `The "${defaultSkill}" skill is the agent's default, which run_skill never runs`,
    );
  }

  return skills.filter(
    ({ name }) =>
      name !== task.skill &&
      name !== defaultSkill &&
      (runnableSkills?.includes(name) ?? true),
  );
};

/**
 * Builds the tools a default skill's model gets beside the network tools while it runs `task`: `run_skill`, which
 * runs another of the agent's skills as a subtask, offered while one is runnable, and `schedule_for_requester`,
 * which starts a schedule for the task's requester, offered unless the task is a schedule run or this agent's own.
 */
export const createOpenSkillTools = (
  peer: Peer,
  task: IncomingTask,
  {
    runnableSkills,
    ...settings
  }: Pick<ToolSettings, "shelf"> & OpenSkillToolOptions,
): NetworkTool[] => {
  const skills = pickRunnableSkills(peer.card.skills, task, runnableSkills);
  const isStartingSchedules =
    task.scheduleId === undefined && task.from !== peer.name;

  return [
    ...(skills.length > 0 ? [createRunSkillTool(peer, skills, settings)] : []),
    ...(isStartingSchedules ? [createScheduleTool(task)] : []),
  ];
};
