import { errorMessage } from "@agentjam/lib-errors";
import type { AnyOfConnection, IncomingTask } from "@agentjam/sdk";
import { filteredValue } from "../toolbox/utils.js";
import { BEARER_AUTH, REDACTED_TOKEN } from "./constants.js";
import type { TokenAuth, TokenSource } from "./types.js";

export const constructAuthHeaders = (
  token: string,
  { header, scheme }: TokenAuth = BEARER_AUTH,
) => ({ [header]: scheme === undefined ? token : `${scheme} ${token}` });

export const redactToken = (text: string, token: string) =>
  text.replaceAll(token, REDACTED_TOKEN);

const constructRedactedError = (error: unknown, token: string) => {
  // WARNING: the error this replaces may carry the token anywhere, so it isn't kept as the cause.
  return new Error(redactToken(errorMessage(error), token));
};

export const isAnyOfConnection = (
  connection: TokenSource["connection"],
): connection is AnyOfConnection =>
  "kind" in connection && connection.kind === "any-of";

const readToken = async (
  task: IncomingTask,
  { connection, tokenName }: TokenSource,
) =>
  isAnyOfConnection(connection)
    ? (await task.credentials(connection)).token
    : task.credentials(connection, tokenName);

export const withToken = async <Result>(
  task: IncomingTask,
  source: TokenSource,
  work: (token: string) => Promise<Result>,
): Promise<Result> => {
  // INVARIANT: the requester's token is only ever sent to the provider, so neither a result nor an error carries it back.
  const token = await readToken(task, source);

  try {
    return filteredValue(await work(token), (text) =>
      redactToken(text, token),
    ) as Result;
  } catch (error) {
    throw constructRedactedError(error, token);
  }
};
