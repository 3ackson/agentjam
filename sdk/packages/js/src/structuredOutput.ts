import { AgentJamError } from "./errors.js";
import { jsonObjectSchema } from "./inputs.js";
import { encodeData } from "./screening.js";
import type { IncomingTask } from "./tasks/incoming.js";
import type { Awaitable, JsonObject, JsonSchema } from "./types.js";

/** A request for one JSON value matching `schema`, which a model answers in a single call without tools. */
export type StructuredRequest = {
  system: string;
  prompt: string;
  schema: JsonSchema;
  /** What the value is, in snake case, which names the tool or format the model answers through. */
  name: string;
  description: string;
  /** Whether `schema` follows strict structured-output rules: every property required and no others allowed. */
  isStrict: boolean;
};

/** Asks a model for a JSON value matching a request's schema, resolving with the value or its JSON text. */
export type StructuredModel = (
  request: StructuredRequest,
  signal: AbortSignal,
) => Awaitable<unknown>;

const outputSystem = `You turn the answer an agent gave to a task into the structured output the task's requester asked for.

Take every value from the task and the answer, never invent one the answer doesn't support, and reply with only the output.`;

const parseReply = (reply: unknown) => {
  if (typeof reply !== "string") return reply;

  try {
    return JSON.parse(reply) as unknown;
  } catch {
    return undefined;
  }
};

/**
 * Turns the final answer of a model's loop into the output `task.outputSchema` describes, with one more call to
 * `model`, and sets it as the task's output. Adapters end every task with an output schema this way.
 *
 * @param task The task the answer is for.
 * @param answer The loop's final answer.
 * @param model Answers the request for the output, without tools.
 * @returns The output it set, or `undefined` without calling `model` when the task has no output schema.
 * @throws {AgentJamError} If the model's reply isn't a JSON object, or the schema refuses it.
 */
export const setStructuredOutput = async (
  task: IncomingTask,
  answer: string,
  model: StructuredModel,
): Promise<JsonObject | undefined> => {
  if (!task.outputSchema) return undefined;

  const reply = await model(
    {
      system: outputSystem,
      prompt: `<task>${encodeData(task.text)}</task>\n<answer>${encodeData(answer)}</answer>`,
      schema: task.outputSchema,
      name: "output",
      description: "Records the task's structured output",
      isStrict: false,
    },
    task.signal,
  );
  const output = jsonObjectSchema.safeParse(parseReply(reply));
  if (!output.success) {
    throw new AgentJamError(
      "The model's structured output isn't a JSON object",
    );
  }

  await task.setOutput(output.data);

  return output.data;
};
