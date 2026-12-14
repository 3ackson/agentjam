export const STEERING_POLL_INTERVAL_MS = 2_000;

export const MAX_STEERING_ROUNDS = 5;

export const FORWARDING_NAME = "forwarding";

export const STEER_SUBTASK_TOOL = "steer_subtask";

export const FORWARDING_INSTRUCTIONS =
  "You run a task, part of which another agent is doing as a subtask you delegated, and the requester just " +
  "changed your task. Decide whether the change affects the subtask's work. When it does, send the subtask " +
  "the change in the terms of its own brief, with whatever it needs from your task to act on it, since it " +
  "never sees your requester's messages. When it doesn't, such as a change to a part of the task you do " +
  "yourself, don't send it, and you'll apply it once the subtask is done.";
