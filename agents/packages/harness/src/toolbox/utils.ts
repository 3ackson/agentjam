import { MarkdownPromptRenderer } from "@4arch/strompt";
import type { ToolSet } from "ai";
import { posix } from "node:path";
import { z } from "zod";
import { clockNote, timeIsUp } from "../clock/utils.js";
import type { RequesterGuard } from "../requester/types.js";
import {
  IMAGE_MEDIA_TYPES,
  MAX_SHELL_SECONDS,
  UNTRUSTED_RESULT_SECTION,
  UNTRUSTED_RESULT_TITLE,
  VIEW_LINE,
} from "./constants.js";
import type {
  BashInput,
  GuardedLoop,
  ReadSkillInput,
  ResultFilter,
  ToolboxWording,
  ToolOutput,
} from "./types.js";

// INVARIANT: an output a clock guard passed through a filter before adding its note skips that filter afterwards,
// so the harness's own notes never pass through a filter.
const guardedOutputs = new WeakMap<object, ResultFilter>();

const recordGuarded = (
  output: ToolOutput,
  filter: ResultFilter | undefined,
) => {
  if (filter !== undefined) guardedOutputs.set(output, filter);

  return output;
};

const isGuardedBy = (output: unknown, filter: ResultFilter) =>
  typeof output === "object" &&
  output !== null &&
  guardedOutputs.get(output) === filter;

export const clockGuard =
  ({ clock, steps, closingTool, filter }: GuardedLoop): RequesterGuard =>
  async (work) => {
    if (timeIsUp(clock)) {
      const next =
        closingTool === undefined ? "Answer now" : `Call ${closingTool} now`;

      const message = `Time is up. ${next} with what you have.\n${clockNote(clock, steps)}`;

      return recordGuarded({ message, images: [] }, filter);
    }

    const output = await work();

    const { message, images } =
      filter === undefined
        ? output
        : (filteredValue(output, filter) as ToolOutput);

    return recordGuarded(
      { message: `${message}\n${clockNote(clock, steps)}`, images },
      filter,
    );
  };

export const resolvedPath = (path: string, project: string, root: string) => {
  const absolute = posix.resolve(project, path.trim());

  return absolute === root || absolute.startsWith(`${root}/`)
    ? absolute
    : undefined;
};

export const imageMediaType = (path: string) =>
  IMAGE_MEDIA_TYPES[posix.extname(path).slice(1).toLowerCase()];

export const viewedPaths = (output: string) =>
  [...output.matchAll(VIEW_LINE)].map(([, path]) => path!);

export const toModelContent = ({ message, images }: ToolOutput) => ({
  type: "content" as const,
  value: [
    { type: "text" as const, text: message },
    ...images.map(({ data, mediaType }) => ({
      type: "file" as const,
      data: { type: "data" as const, data },
      mediaType,
    })),
  ],
});

export const bashInputSchema = ({
  slowCommands,
}: ToolboxWording): z.ZodType<BashInput> =>
  z.object({
    command: z
      .string()
      .describe(
        "The shell command or script, run with bash in the project directory",
      ),
    timeoutSeconds: z
      .number()
      .int()
      .min(1)
      .max(MAX_SHELL_SECONDS)
      .nullable()
      .describe(
        `How long the command may run, or null for two minutes. ${slowCommands}`,
      ),
  });

export const readSkillInputSchema = ({
  skillFile,
}: ToolboxWording): z.ZodType<ReadSkillInput> =>
  z.object({
    name: z.string().describe("The name of the skill, as listed under Skills"),
    file: z
      .string()
      .nullable()
      .describe(
        `One of the skill's own files, such as ${skillFile}, or null for its guide`,
      ),
  });

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

const isViewedImage = (value: Record<string, unknown>) =>
  value.data instanceof Uint8Array;

export const filteredValue = (
  value: unknown,
  filter: ResultFilter,
): unknown => {
  if (typeof value === "string") return filter(value);

  if (Array.isArray(value))
    return value.map((item) => filteredValue(item, filter));

  // INVARIANT: an image passes whole, since a filter can't take anything out of what it shows.
  if (!isPlainObject(value) || isViewedImage(value)) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, held]) => [
      key,
      filteredValue(held, filter),
    ]),
  );
};

export const untrustedResults =
  (boundary: string): ResultFilter =>
  (text) => {
    const renderer = new MarkdownPromptRenderer();

    renderer.section(UNTRUSTED_RESULT_SECTION, (section) => {
      section.subsection("Result", (subsection) => {
        subsection.documents(
          UNTRUSTED_RESULT_TITLE,
          boundary,
          "result",
          (documents) => {
            documents.document(text);
          },
        );
      });
    });

    return renderer.render();
  };

export const filteredTools = <Tools extends ToolSet>(
  tools: Tools,
  filter: ResultFilter,
): Tools =>
  Object.fromEntries(
    Object.entries(tools).map(([name, definition]) => {
      const { execute } = definition;

      if (execute === undefined) return [name, definition];

      const filtering: typeof execute = async (input, options) => {
        const output: unknown = await execute(input, options);

        return isGuardedBy(output, filter)
          ? output
          : filteredValue(output, filter);
      };

      return [name, { ...definition, execute: filtering }];
    }),
  ) as Tools;
