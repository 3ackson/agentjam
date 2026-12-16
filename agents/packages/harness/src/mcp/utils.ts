import { errorMessage } from "@agentjam/lib-errors";
import type { CallToolResult } from "@ai-sdk/mcp";
import { parseJson } from "../catalog/utils.js";
import {
  DEFAULT_MCP_AUTH,
  REDACTED_TOKEN,
  UNEXPLAINED_FAILURE,
} from "./constants.js";
import type { McpServer } from "./types.js";

export const constructAuthHeaders = ({ auth }: McpServer, token: string) => {
  const { header, scheme } = auth ?? DEFAULT_MCP_AUTH;

  return { [header]: scheme === undefined ? token : `${scheme} ${token}` };
};

const readText = (content: { type: string; text?: unknown }[]) =>
  content
    .flatMap(({ type, text }) =>
      type === "text" && typeof text === "string" ? [text] : [],
    )
    .join("\n");

export const toResultValue = (result: CallToolResult): unknown => {
  if (!("content" in result) && "toolResult" in result) {
    return result.toolResult;
  }

  const text = readText(Array.isArray(result.content) ? result.content : []);

  if (result.isError) throw new Error(text || UNEXPLAINED_FAILURE);

  if (result.structuredContent !== undefined) return result.structuredContent;

  return parseJson(text) ?? text;
};

export const redactToken = (text: string, token: string) =>
  text.replaceAll(token, REDACTED_TOKEN);

export const constructRedactedError = (error: unknown, token: string) => {
  // WARNING: the error this replaces may carry the token anywhere, so it isn't kept as the cause.
  return new Error(redactToken(errorMessage(error), token));
};
