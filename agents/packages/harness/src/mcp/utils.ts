import type { CallToolResult } from "@ai-sdk/mcp";
import type {
  CatalogEntry,
  CatalogImage,
  ImageRenderer,
} from "../catalog/types.js";
import { parseJson, toSummary } from "../catalog/utils.js";
import { MCP_CONTENT_TYPES, UNEXPLAINED_FAILURE } from "./constants.js";
import type {
  McpAccess,
  McpContent,
  McpKnownContent,
  McpListedTool,
  McpResource,
} from "./types.js";

const isKnownContent = (item: McpContent): item is McpKnownContent =>
  MCP_CONTENT_TYPES.some((type) => type === item.type);

const describeBinary = (data: string, mimeType = "an unknown type") =>
  `${mimeType}, ${Buffer.byteLength(data, "base64")} bytes, not shown`;

const toImage = (data: string, mimeType: string): CatalogImage => ({
  data: Uint8Array.from(Buffer.from(data, "base64")),
  mimeType,
});

const renderResource = async (
  { uri, mimeType, text, blob }: McpResource,
  renderImage: ImageRenderer,
) => {
  if (typeof text === "string") return `Resource ${uri}:\n${text}`;

  if (typeof blob !== "string") return `[Resource ${uri}, not shown]`;

  return mimeType?.startsWith("image/")
    ? `Resource ${uri}: ${await renderImage(toImage(blob, mimeType))}`
    : `[Resource ${uri}, ${describeBinary(blob, mimeType)}]`;
};

const renderKnownContent = async (
  item: McpKnownContent,
  renderImage: ImageRenderer,
) => {
  switch (item.type) {
    case "text":
      return item.text;

    case "image":
      return renderImage(toImage(item.data, item.mimeType));

    case "resource":
      return renderResource(item.resource, renderImage);

    case "resource_link":
      return `[Resource link ${item.name}: ${item.uri}]`;

    default: {
      const unhandled: never = item;

      throw new Error(`Unhandled MCP content ${JSON.stringify(unhandled)}`);
    }
  }
};

const renderContent = async (item: McpContent, renderImage: ImageRenderer) =>
  isKnownContent(item)
    ? renderKnownContent(item, renderImage)
    : `[Content of type ${item.type}, not shown]`;

export const toResultValue = async (
  result: CallToolResult,
  renderImage: ImageRenderer,
): Promise<unknown> => {
  if (!("content" in result) && "toolResult" in result) {
    return result.toolResult;
  }

  const content: McpContent[] = Array.isArray(result.content)
    ? result.content
    : [];

  const parts = await Promise.all(
    content.map((item) => renderContent(item, renderImage)),
  );

  const text = parts.join("\n");

  if (result.isError) throw new Error(text || UNEXPLAINED_FAILURE);

  if (result.structuredContent !== undefined) return result.structuredContent;

  return parseJson(text) ?? text;
};

export const isOffered = ({ annotations }: McpListedTool, access: McpAccess) =>
  access === "write" || annotations?.readOnlyHint === true;

export const isDestructive = ({ annotations }: McpListedTool) => {
  // INVARIANT: a tool that doesn't say it only reads is destructive unless it says it isn't, as MCP's defaults have it.
  return (
    annotations?.readOnlyHint !== true && annotations?.destructiveHint !== false
  );
};

export const toEntryListing = (
  tool: McpListedTool,
): Omit<CatalogEntry, "execute"> => {
  const description = tool.description?.trim() || tool.title || tool.name;
  const summary = toSummary(description);

  return {
    name: tool.name,
    summary,
    ...(description !== summary && { description }),
    inputSchema: tool.inputSchema,
    ...(isDestructive(tool) && { destructive: true }),
  };
};
