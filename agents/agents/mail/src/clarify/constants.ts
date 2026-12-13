export const MAX_QUESTIONS_PER_TASK = 3;

export const MAX_QUESTION_CHARS = 600;

export const MAX_ANSWER_CHARS = 4000;

// WARNING: the task holds its place while the requester answers, and a requester whose human stepped away
// would otherwise keep it waiting with nothing to show.
export const ASK_TIMEOUT_MS = 10 * 60_000;

export const NO_ANSWER =
  "No answer came. Go on with the most likely reading of the request, and say in your answer which reading you took.";
