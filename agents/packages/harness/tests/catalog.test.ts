import { asSchema } from "ai";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  MAX_RESULT_CHARS,
  MAX_SEARCH_RESULTS,
  SPILL_NOTE,
  TRUNCATED_NOTE,
} from "../src/catalog/constants.js";
import { CatalogServices } from "../src/catalog/services.js";
import {
  callInputSchema,
  searchInputSchema,
  type CatalogEntry,
  type CatalogSource,
  type CatalogTools,
  type SpillWriter,
} from "../src/catalog/types.js";
import { executeTool, loopTask } from "./fakes.js";

const noteSchema = {
  type: "object",
  properties: { title: { type: "string" } },
  required: ["title"],
  additionalProperties: false,
};

const constructEntry = (
  name: string,
  summary: string,
  execute: CatalogEntry["execute"] = async () => "ok",
): CatalogEntry => ({ name, summary, inputSchema: noteSchema, execute });

const notes: CatalogSource = {
  name: "notes",
  kind: "native",
  entries: () => [
    constructEntry("list_notes", "Lists the notes in a folder"),
    constructEntry("create_note", "Creates a note with a title"),
    constructEntry("delete_note", "Deletes a note by its title"),
    constructEntry("sendEmail", "Sends an email to a contact"),
  ],
};

const constructIssues = (name: string): CatalogSource => ({
  name,
  kind: "mcp",
  entries: () => [constructEntry("list_issues", "Lists open issues")],
});

const constructSource = (count: number): CatalogSource => ({
  name: "bulk",
  kind: "native",
  entries: () =>
    Array.from({ length: count }, (_, index) =>
      constructEntry(`tool_${index}`, `Does thing number ${index}`),
    ),
});

const search = async (tools: CatalogTools, query: string) =>
  JSON.parse((await executeTool(tools.searchTools, { query })).message) as {
    tools: { name: string; inputSchema: object | null }[];
    note?: string;
  };

const call = async (
  tools: CatalogTools,
  name: string,
  input: object | string,
) =>
  (
    await executeTool(tools.callTool, {
      name,
      input: typeof input === "string" ? input : JSON.stringify(input),
    })
  ).message;

const measureFootprint = ({ searchTools, callTool }: CatalogTools) =>
  JSON.stringify([
    searchTools.description,
    asSchema(searchTools.inputSchema).jsonSchema,
    callTool.description,
    asSchema(callTool.inputSchema).jsonSchema,
  ]).length;

describe("searchTools", () => {
  it("returns only the entries matching the query, best first, with their schemas", async () => {
    const { task } = loopTask();
    const tools = CatalogServices.tools({ task, sources: [notes] });

    const { tools: found } = await search(tools, "create a note");

    expect(found.map(({ name }) => name)).toEqual([
      "notes.create_note",
      "notes.delete_note",
      "notes.list_notes",
    ]);

    expect(found[0]?.inputSchema).toEqual(noteSchema);

    expect(
      (await search(tools, "email")).tools.map(({ name }) => name),
    ).toEqual(["notes.sendEmail"]);
  });

  it("ranks the entries of a source the query names first", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [constructIssues("gitlab"), constructIssues("github")],
    });

    expect(
      (await search(tools, "github issues")).tools.map(({ name }) => name),
    ).toEqual(["github.list_issues", "gitlab.list_issues"]);
  });

  it(`returns at most ${MAX_SEARCH_RESULTS} entries, and a note when none match`, async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [constructSource(50)],
    });

    expect((await search(tools, "thing")).tools).toHaveLength(
      MAX_SEARCH_RESULTS,
    );

    expect(await search(tools, "weather")).toEqual({
      tools: [],
      note: expect.stringContaining("No tool matches"),
    });
  });

  it("keeps the prompt the same size with 10 entries as with 500", () => {
    const { task } = loopTask();

    const few = CatalogServices.tools({ task, sources: [constructSource(10)] });

    const many = CatalogServices.tools({
      task,
      sources: [constructSource(500)],
    });

    expect(measureFootprint(many)).toBe(measureFootprint(few));
  });

  it("lists a source's entries once per task, and again after a listing fails", async () => {
    const { task } = loopTask();

    const entries = vi
      .fn<CatalogSource["entries"]>()
      .mockRejectedValueOnce(new Error("listing is down"))
      .mockResolvedValue([constructEntry("list_notes", "Lists the notes")]);

    const tools = CatalogServices.tools({
      task,
      sources: [{ name: "notes", kind: "native", entries }],
    });

    expect((await search(tools, "notes")).note).toContain(
      "Couldn't list notes's tools: listing is down.",
    );

    expect((await search(tools, "notes")).tools).toHaveLength(1);
    expect((await search(tools, "notes")).tools).toHaveLength(1);
    expect(entries).toHaveBeenCalledTimes(2);
  });

  it("refuses two sources with the same name", () => {
    const { task } = loopTask();

    expect(() =>
      CatalogServices.tools({ task, sources: [notes, notes] }),
    ).toThrow("Catalog sources need unique names");
  });
});

describe("callTool", () => {
  it("runs the entry with the input it validated", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => ({ created: true }));

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("create_note", "Creates a note", execute),
          ],
        },
      ],
    });

    expect(await call(tools, "notes.create_note", { title: "Plan" })).toBe(
      '{"created":true}',
    );

    expect(execute).toHaveBeenCalledWith(
      { title: "Plan" },
      { signal: task.signal },
    );
  });

  it("returns a bad input, an unknown name or a provider error as a result the model can correct", async () => {
    const { task } = loopTask();

    const execute = vi.fn(async () => {
      throw new Error("the provider is down");
    });

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("create_note", "Creates a note", execute),
          ],
        },
      ],
    });

    const mismatch = await call(tools, "notes.create_note", { name: "Plan" });

    expect(mismatch).toContain(
      "Error: the input doesn't match notes.create_note's inputSchema",
    );

    expect(mismatch).toContain("must have required property 'title'");
    expect(mismatch).toContain(JSON.stringify(noteSchema));
    expect(execute).not.toHaveBeenCalled();

    expect(await call(tools, "notes.missing", {})).toBe(
      "Error: no tool is named notes.missing, so find it with searchTools.",
    );

    expect(await call(tools, "notes.create_note", "{title")).toBe(
      "Error: input must be a JSON object, such as {}.",
    );

    expect(await call(tools, "notes.create_note", { title: "Plan" })).toBe(
      "Error: the provider is down",
    );
  });

  it("throws once the task is cancelled, rather than returning the error", async () => {
    const { task, controller } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("create_note", "Creates a note", async () => {
              controller.abort();
              throw new Error("aborted");
            }),
          ],
        },
      ],
    });

    await expect(
      call(tools, "notes.create_note", { title: "Plan" }),
    ).rejects.toThrow("aborted");
  });

  it("spills a large result to a file, showing its row count and three samples", async () => {
    const { task } = loopTask();

    const rows = Array.from({ length: 500 }, (_, index) => ({
      index,
      text: "x".repeat(50),
    }));

    const spill = vi.fn<SpillWriter>(async (name) => `/spilled/${name}`);

    const tools = CatalogServices.tools({
      task,
      spill,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("list_notes", "Lists notes", async () => rows),
          ],
        },
      ],
    });

    const spilled = JSON.parse(
      await call(tools, "notes.list_notes", { title: "all" }),
    );

    expect(spilled).toEqual({
      file: "/spilled/notes.list_notes-1.jsonl",
      rows: 500,
      samples: [rows[0], rows[250], rows[499]].map((row) =>
        JSON.stringify(row),
      ),
      note: SPILL_NOTE,
    });

    expect(spill.mock.calls[0]?.[1].trimEnd().split("\n")).toHaveLength(500);
  });

  it("cuts a large result short when the loop has nowhere to spill it", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("read_note", "Reads a note", async () =>
              "y".repeat(MAX_RESULT_CHARS * 2),
            ),
          ],
        },
      ],
    });

    const shown = await call(tools, "notes.read_note", { title: "long" });

    expect(shown.length).toBeLessThan(MAX_RESULT_CHARS + 200);
    expect(shown.endsWith(TRUNCATED_NOTE)).toBe(true);
  });

  it("fetches a lazy schema on the first call, and shows it in later searches", async () => {
    const { task } = loopTask();
    const loadSchema = vi.fn(async () => noteSchema);

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "notes",
          kind: "mcp",
          entries: () => [
            {
              name: "create_note",
              summary: "Creates a note",
              loadSchema,
              execute: async () => "ok",
            },
          ],
        },
      ],
    });

    expect(await search(tools, "note")).toEqual({
      tools: [
        {
          name: "notes.create_note",
          summary: "Creates a note",
          inputSchema: null,
        },
      ],
      note: expect.stringContaining("inputSchema is null"),
    });

    expect(await call(tools, "notes.create_note", {})).toContain(
      "must have required property 'title'",
    );

    expect(await call(tools, "notes.create_note", { title: "Plan" })).toBe(
      "ok",
    );

    expect((await search(tools, "note")).tools[0]?.inputSchema).toEqual(
      noteSchema,
    );

    expect(loadSchema).toHaveBeenCalledTimes(1);
  });
});

describe("networkTools", () => {
  it("offers searchTools and callTool in the SDK's shape, as the AI SDK tools describe them", async () => {
    const { task } = loopTask();
    const context = { task, sources: [notes] };
    const tools = CatalogServices.tools(context);

    const [searchTools, callTool] = CatalogServices.networkTools(context);

    expect(searchTools).toMatchObject({
      name: "searchTools",
      description: tools.searchTools.description,
      inputSchema: z.toJSONSchema(searchInputSchema),
    });

    expect(callTool).toMatchObject({
      name: "callTool",
      description: tools.callTool.description,
      inputSchema: z.toJSONSchema(callInputSchema),
    });

    const found = await searchTools?.execute({ query: "create a note" });

    expect(found?.text).toContain("notes.create_note");
    expect(found?.files).toEqual([]);
  });

  it("runs a call with the task's signal unless given one", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => "created");
    const controller = new AbortController();
    const input = { name: "notes.create_note", input: '{"title":"Plan"}' };

    const [, callTool] = CatalogServices.networkTools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("create_note", "Creates a note", execute),
          ],
        },
      ],
    });

    await expect(callTool?.execute(input)).resolves.toEqual({
      text: "created",
      files: [],
    });

    await callTool?.execute(input, { signal: controller.signal });

    expect(execute).toHaveBeenNthCalledWith(
      1,
      { title: "Plan" },
      { signal: task.signal },
    );

    expect(execute).toHaveBeenNthCalledWith(
      2,
      { title: "Plan" },
      { signal: controller.signal },
    );
  });

  it("returns an input that doesn't match its schema as an error the model can correct", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => "created");

    const [searchTools, callTool] = CatalogServices.networkTools({
      task,
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            constructEntry("create_note", "Creates a note", execute),
          ],
        },
      ],
    });

    const empty = await searchTools?.execute({ query: "" });
    const untitled = await callTool?.execute({ name: "notes.create_note" });

    expect(empty?.text).toMatch(/^Error: .*query/s);
    expect(untitled?.text).toMatch(/^Error: .*input/s);
    expect(untitled?.files).toEqual([]);
    expect(execute).not.toHaveBeenCalled();
  });

  it("refuses two sources with the same name", () => {
    const { task } = loopTask();

    expect(() =>
      CatalogServices.networkTools({ task, sources: [notes, notes] }),
    ).toThrow("Catalog sources need unique names");
  });
});
