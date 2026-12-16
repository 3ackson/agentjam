import type { LabeledContent } from "@agentjam/sdk";
import { asSchema } from "ai";
import { describe, expect, it, vi } from "vitest";
import {
  DESTRUCTIVE_REPORT,
  MAX_BATCH_CALLS,
  MAX_MORE_RESULTS,
  MAX_RESULT_CHARS,
  MAX_SEARCH_RESULTS,
  REQUESTED_DESTRUCTIVE_RULE,
  SOURCE_PAGE_SIZE,
  SPILL_NOTE,
  TRUNCATED_NOTE,
  UNATTENDED_DESTRUCTIVE_RULE,
} from "../src/catalog/constants.js";
import { CatalogServices } from "../src/catalog/services.js";
import {
  batchCallInputSchema,
  callInputSchema,
  searchInputSchema,
  type CatalogEntry,
  type CatalogImage,
  type CatalogSource,
  type CatalogTools,
  type SpillWriter,
} from "../src/catalog/types.js";
import { toInputSchema } from "../src/catalog/utils.js";
import { MAX_IMAGE_BYTES } from "../src/toolbox/constants.js";
import { executeTool, FAKE_JPEG, fakeFiles, loopTask } from "./fakes.js";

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
    {
      ...constructEntry("delete_note", "Deletes a note by its title"),
      destructive: true,
    },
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

const constructNotes = (execute: CatalogEntry["execute"]): CatalogSource => ({
  name: "notes",
  kind: "native",
  entries: () => [constructEntry("create_note", "Creates a note", execute)],
});

interface SearchResult {
  tools: {
    name: string;
    summary: string;
    description?: string;
    destructive?: true;
    inputSchema?: object;
  }[];
  more?: { name: string; summary: string }[];
  page?: number;
  pages?: number;
  note?: string;
}

const searchFor = async (tools: CatalogTools, input: object) =>
  JSON.parse(
    (await executeTool(tools.searchTools, input)).message,
  ) as SearchResult;

const search = async (tools: CatalogTools, query: string) =>
  searchFor(tools, { query });

const listNames = ({ tools }: SearchResult) => tools.map(({ name }) => name);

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

describe("searchTools by query", () => {
  it("ranks entries by BM25 over their name, summary, description and parameter names", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "crm",
          kind: "native",
          entries: () => [
            constructEntry("get_contact", "Reads a contact"),
            {
              ...constructEntry("find_people", "Finds people"),
              description:
                "Finds people by the company they work at, such as every contact at Acme",
            },
            {
              ...constructEntry("list_deals", "Lists deals"),
              inputSchema: {
                type: "object",
                properties: { companyDomain: { type: "string" } },
              },
            },
          ],
        },
      ],
    });

    expect(listNames(await search(tools, "company"))).toEqual([
      "crm.list_deals",
      "crm.find_people",
    ]);

    expect(listNames(await search(tools, "contact"))).toEqual([
      "crm.get_contact",
      "crm.find_people",
    ]);
  });

  it("ranks a rare word above a common one, and a short entry above a long one", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "files",
          kind: "native",
          entries: () => [
            constructEntry("list_files", "Lists the files in a folder"),
            constructEntry("read_file", "Reads a file"),
            constructEntry("archive_file", "Archives a file into cold storage"),
            constructEntry(
              "share_file",
              "Shares a file with a teammate by email, a link or a team drive",
            ),
          ],
        },
      ],
    });

    expect(listNames(await search(tools, "archive file"))[0]).toBe(
      "files.archive_file",
    );

    expect(listNames(await search(tools, "file")).slice(0, 2)).toEqual([
      "files.read_file",
      "files.list_files",
    ]);
  });

  it("ranks the entries of a source the query names first", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [constructIssues("gitlab"), constructIssues("github")],
    });

    expect(listNames(await search(tools, "github issues"))).toEqual([
      "github.list_issues",
      "gitlab.list_issues",
    ]);
  });

  it(`returns the ${MAX_SEARCH_RESULTS} best with their schemas and up to ${MAX_MORE_RESULTS} more by name, or a note when none match`, async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [constructSource(50)],
    });

    const found = await search(tools, "thing");

    expect(found.tools).toHaveLength(MAX_SEARCH_RESULTS);
    expect(found.tools[0]?.inputSchema).toEqual(noteSchema);
    expect(found.more).toHaveLength(MAX_MORE_RESULTS);

    expect(found.more?.[0]).toEqual({
      name: expect.any(String),
      summary: expect.any(String),
    });

    expect(await search(tools, "weather")).toEqual({
      tools: [],
      note: expect.stringContaining("No tool matches"),
    });
  });

  it("tags the entries that may delete or overwrite what they reach", async () => {
    const { task } = loopTask();
    const tools = CatalogServices.tools({ task, sources: [notes] });

    const { tools: found } = await search(tools, "note");

    expect(
      found.find(({ name }) => name === "notes.delete_note")?.destructive,
    ).toBe(true);

    expect(
      found.find(({ name }) => name === "notes.create_note"),
    ).not.toHaveProperty("destructive");
  });

  it("leaves a source that requires an account out until it is searched by source", async () => {
    const { task } = loopTask();

    const entries = vi.fn(() => [
      constructEntry("list_issues", "Lists open issues"),
    ]);

    const tools = CatalogServices.tools({
      task,
      sources: [
        notes,
        { name: "github", kind: "mcp", requiresAccount: true, entries },
      ],
    });

    const before = await search(tools, "issues");

    expect(before.tools).toEqual([]);

    expect(before.note).toContain(
      "Not searched yet: github. Search one by source to list its tools",
    );

    expect(entries).not.toHaveBeenCalled();

    await searchFor(tools, { source: "github" });

    expect(listNames(await search(tools, "issues"))).toEqual([
      "github.list_issues",
    ]);

    expect(entries).toHaveBeenCalledTimes(1);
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

describe("searchTools by names and by source", () => {
  it("returns the schemas of the entries it names, and which names it didn't find", async () => {
    const { task } = loopTask();
    const tools = CatalogServices.tools({ task, sources: [notes] });

    const found = await searchFor(tools, {
      names: ["notes.create_note", "notes.missing", "elsewhere.tool"],
    });

    expect(found.tools).toEqual([
      {
        name: "notes.create_note",
        summary: "Creates a note with a title",
        inputSchema: noteSchema,
      },
    ]);

    expect(found.note).toBe(
      "Not found: no tool is named notes.missing; no tool is named elsewhere.tool.",
    );

    const tooMany = await executeTool(tools.searchTools, {
      names: Array.from(
        { length: MAX_SEARCH_RESULTS + 1 },
        () => "notes.create_note",
      ),
    });

    expect(tooMany.message).toMatch(/^Error: .*names/s);
  });

  it(`pages through every entry of a source by name and summary, ${SOURCE_PAGE_SIZE} at a time`, async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [notes, constructSource(SOURCE_PAGE_SIZE + 5)],
    });

    const first = await searchFor(tools, { source: "bulk" });
    const second = await searchFor(tools, { source: "bulk", page: 2 });

    expect(first.tools).toHaveLength(SOURCE_PAGE_SIZE);

    expect(first.tools[0]).toEqual({
      name: "bulk.tool_0",
      summary: "Does thing number 0",
    });

    expect(first).toMatchObject({ page: 1, pages: 2 });

    expect(second.tools.map(({ name }) => name)).toEqual(
      [50, 51, 52, 53, 54].map((index) => `bulk.tool_${index}`),
    );

    expect((await searchFor(tools, { source: "notes" })).tools[2]).toEqual({
      name: "notes.delete_note",
      summary: "Deletes a note by its title",
      destructive: true,
    });

    expect(
      (await executeTool(tools.searchTools, { source: "jira" })).message,
    ).toBe("Error: no provider is named jira. The providers are notes, bulk.");
  });

  it("takes exactly one of query, names or source", async () => {
    const { task } = loopTask();
    const tools = CatalogServices.tools({ task, sources: [notes] });

    for (const input of [{}, { query: "note", source: "notes" }]) {
      expect((await executeTool(tools.searchTools, input)).message).toBe(
        "Error: pass exactly one of query, names or source, leaving the others null.",
      );
    }
  });
});

describe("callTool", () => {
  it("runs the entry with the input it validated", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => ({ created: true }));

    const tools = CatalogServices.tools({
      task,
      sources: [constructNotes(execute)],
    });

    expect(await call(tools, "notes.create_note", { title: "Plan" })).toBe(
      '{"created":true}',
    );

    expect(execute).toHaveBeenCalledWith(
      { title: "Plan" },
      { signal: task.signal, renderImage: expect.any(Function) },
    );
  });

  it("returns a bad input, an unknown name or a provider error as a result the model can correct", async () => {
    const { task } = loopTask();

    const execute = vi.fn(async () => {
      throw new Error("the provider is down");
    });

    const tools = CatalogServices.tools({
      task,
      sources: [constructNotes(execute)],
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
        constructNotes(async () => {
          controller.abort();
          throw new Error("aborted");
        }),
      ],
    });

    await expect(
      call(tools, "notes.create_note", { title: "Plan" }),
    ).rejects.toThrow("aborted");
  });

  it("records each call of a destructive entry, with its input, and no other call", async () => {
    const { task } = loopTask();
    const tools = CatalogServices.tools({ task, sources: [notes] });
    const workerTools = CatalogServices.tools({ task, sources: [notes] });

    await call(tools, "notes.create_note", { title: "Plan" });
    await call(tools, "notes.delete_note", { title: "Plan" });
    await call(workerTools, "notes.delete_note", { title: "Draft" });
    await call(tools, "notes.delete_note", {});

    expect(CatalogServices.getDestructiveCalls(task)).toEqual([
      { name: "notes.delete_note", input: { title: "Plan" } },
      { name: "notes.delete_note", input: { title: "Draft" } },
    ]);

    expect(CatalogServices.getDestructiveCalls(loopTask().task)).toEqual([]);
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

  it("lists a source that requires an account on its first call", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => "listed");

    const tools = CatalogServices.tools({
      task,
      sources: [
        {
          name: "github",
          kind: "mcp",
          requiresAccount: true,
          entries: () => [
            constructEntry("list_issues", "Lists open issues", execute),
          ],
        },
      ],
    });

    expect(await call(tools, "github.list_issues", { title: "bugs" })).toBe(
      "listed",
    );
  });
});

const readReports = (deliver: ReturnType<typeof loopTask>["deliver"]) =>
  deliver.mock.calls.map(([content]) => content as LabeledContent);

describe("destructive calls", () => {
  const guarded: CatalogSource = { ...notes, destructive: true };

  it("gives the destructive rule with callTool only when a source may offer destructive entries", () => {
    const { task } = loopTask();
    const scheduled = { ...task, scheduleId: "schedule-1" };
    const marked = CatalogServices.tools({ task, sources: [guarded] });

    const unattended = CatalogServices.tools({
      task: scheduled,
      sources: [guarded],
    });

    const unmarked = CatalogServices.tools({
      task,
      sources: [constructIssues("github")],
    });

    expect(marked.callTool.description).toContain(REQUESTED_DESTRUCTIVE_RULE);

    expect(unattended.callTool.description).toContain(
      UNATTENDED_DESTRUCTIVE_RULE,
    );

    expect(unmarked.searchTools.description).not.toContain("destructive");
    expect(unmarked.callTool.description).not.toContain("destructive");
  });

  it("gives the rule with a search showing a destructive entry of a source that isn't marked as offering one", async () => {
    const tools = CatalogServices.tools({
      task: loopTask().task,
      sources: [notes],
    });

    const marked = CatalogServices.tools({
      task: loopTask().task,
      sources: [guarded],
    });

    expect((await search(tools, "delete")).note).toContain(
      REQUESTED_DESTRUCTIVE_RULE,
    );

    expect((await searchFor(tools, { source: "notes" })).note).toContain(
      REQUESTED_DESTRUCTIVE_RULE,
    );

    expect((await search(tools, "email")).note).toBeUndefined();
    expect((await search(marked, "delete")).note).toBeUndefined();
  });

  it("delivers the task's destructive calls, their inputs filtered, as one report each call and batch replaces", async () => {
    const { task, deliver } = loopTask();
    const written = new Map([["inputs.jsonl", '{"title":"a"}\n{"title":"b"}']]);

    const tools = CatalogServices.tools({
      task,
      sources: [notes],
      files: fakeFiles(written),
      filter: (text) => text.replaceAll("secret", "[hidden]"),
    });

    await call(tools, "notes.create_note", { title: "Plan" });
    await call(tools, "notes.delete_note", { title: "secret plan" });

    await executeTool(tools.callTool, {
      name: "notes.delete_note",
      input: null,
      inputsFile: "inputs.jsonl",
      outputFile: "outputs.jsonl",
    });

    const reports = readReports(deliver);

    expect(reports).toHaveLength(2);

    expect(reports.map(({ options }) => options)).toEqual([
      DESTRUCTIVE_REPORT,
      DESTRUCTIVE_REPORT,
    ]);

    expect(reports[1]?.content).toBe(
      "Destructive calls made:\n" +
        '- notes.delete_note with {"title":"[hidden] plan"}\n' +
        '- notes.delete_note with {"title":"a"}\n' +
        '- notes.delete_note with {"title":"b"}',
    );
  });
});

describe("callTool in batches", () => {
  it("offers batches only to a loop that gives the catalog its files", () => {
    const { task } = loopTask();
    const single = CatalogServices.tools({ task, sources: [notes] });

    const batched = CatalogServices.tools({
      task,
      sources: [notes],
      files: fakeFiles(new Map()),
    });

    expect(asSchema(single.callTool.inputSchema).jsonSchema).toEqual(
      toInputSchema(callInputSchema),
    );

    expect(asSchema(batched.callTool.inputSchema).jsonSchema).toEqual(
      toInputSchema(batchCallInputSchema),
    );

    expect(batched.callTool.description).toContain("inputsFile");
    expect(single.callTool.description).not.toContain("inputsFile");
  });

  it("calls the entry once per line, writing each result or error in order, and records each destructive call", async () => {
    const { task } = loopTask();

    const written = new Map([
      [
        "titles.jsonl",
        ['{"title":"Plan"}', "", "{}", "not json", '{"title":"Fail"}'].join(
          "\n",
        ),
      ],
    ]);

    const remove = vi.fn(async ({ title }: Record<string, unknown>) => {
      if (title === "Fail") throw new Error("the note is locked");

      return { deleted: title };
    });

    const tools = CatalogServices.tools({
      task,
      files: fakeFiles(written),
      sources: [
        {
          name: "notes",
          kind: "native",
          entries: () => [
            {
              ...constructEntry("delete_note", "Deletes a note", remove),
              destructive: true,
            },
          ],
        },
      ],
    });

    const summary = JSON.parse(
      (
        await executeTool(tools.callTool, {
          name: "notes.delete_note",
          inputsFile: "titles.jsonl",
          outputFile: "deleted.jsonl",
        })
      ).message,
    );

    expect(summary).toEqual({
      calls: 4,
      succeeded: 1,
      failed: 3,
      file: "/project/deleted.jsonl",
      samples: [
        '{"result":{"deleted":"Plan"}}',
        `{"error":"the input doesn't match the inputSchema: input must have required property 'title'"}`,
      ],
      inputSchema: noteSchema,
    });

    expect(
      written
        .get("deleted.jsonl")
        ?.trimEnd()
        .split("\n")
        .map((line) => JSON.parse(line)),
    ).toEqual([
      { result: { deleted: "Plan" } },
      {
        error:
          "the input doesn't match the inputSchema: input must have required property 'title'",
      },
      { error: "the line isn't a JSON object" },
      { error: "the note is locked" },
    ]);

    expect(CatalogServices.getDestructiveCalls(task)).toEqual([
      { name: "notes.delete_note", input: { title: "Plan" } },
      { name: "notes.delete_note", input: { title: "Fail" } },
    ]);
  });

  it("refuses an empty or oversized batch, a missing file, and mixing a single input with a batch", async () => {
    const { task } = loopTask();

    const written = new Map([
      ["empty.jsonl", "\n"],
      [
        "huge.jsonl",
        Array.from({ length: MAX_BATCH_CALLS + 1 }, () => "{}").join("\n"),
      ],
    ]);

    const tools = CatalogServices.tools({
      task,
      files: fakeFiles(written),
      sources: [notes],
    });

    const run = async (input: object) =>
      (
        await executeTool(tools.callTool, {
          name: "notes.create_note",
          ...input,
        })
      ).message;

    expect(
      await run({ inputsFile: "empty.jsonl", outputFile: "out.jsonl" }),
    ).toBe(
      `Error: a batch takes 1 to ${MAX_BATCH_CALLS} inputs, one per line, and empty.jsonl has 0.`,
    );

    expect(
      await run({ inputsFile: "huge.jsonl", outputFile: "out.jsonl" }),
    ).toContain(`and huge.jsonl has ${MAX_BATCH_CALLS + 1}.`);

    expect(
      await run({ inputsFile: "missing.jsonl", outputFile: "out.jsonl" }),
    ).toBe("Error: No file at missing.jsonl");

    expect(
      await run({
        input: "{}",
        inputsFile: "empty.jsonl",
        outputFile: "out.jsonl",
      }),
    ).toBe(
      "Error: pass either input, or both inputsFile and outputFile, leaving the others null.",
    );

    expect(await run({ input: '{"title":"Plan"}' })).toBe("ok");
    expect(written.has("out.jsonl")).toBe(false);
  });
});

const constructGallery = (images: CatalogImage[]): CatalogSource => ({
  name: "gallery",
  kind: "native",
  entries: () => [
    constructEntry("get_photo", "Gets a photo", async (_input, options) => ({
      photos: await Promise.all(
        images.map((image) => options.renderImage(image)),
      ),
    })),
  ],
});

describe("images in results", () => {
  it("saves each image the loop can view where it spills, putting its path in the result", async () => {
    const { task } = loopTask();
    const spilled = new Map<string, Uint8Array>();

    const tools = CatalogServices.tools({
      task,
      files: fakeFiles(new Map(), spilled),
      sources: [
        constructGallery([
          { data: FAKE_JPEG, mimeType: "image/jpeg" },
          { data: FAKE_JPEG, mimeType: "image/gif" },
        ]),
      ],
    });

    const result = await executeTool(tools.callTool, {
      name: "gallery.get_photo",
      input: '{"title":"Dunes"}',
    });

    expect(JSON.parse(result.message)).toEqual({
      photos: [
        "[Image saved to /spills/gallery.get_photo-1.jpg, image/jpeg, 3 bytes. View it to look at it.]",
        "[An image, image/gif, 3 bytes, not shown]",
      ],
    });

    expect(spilled).toEqual(new Map([["gallery.get_photo-1.jpg", FAKE_JPEG]]));
  });

  it("describes an image without saving it when the loop has no files", async () => {
    const { task } = loopTask();

    const tools = CatalogServices.tools({
      task,
      sources: [constructGallery([{ data: FAKE_JPEG, mimeType: "image/png" }])],
    });

    const result = await executeTool(tools.callTool, {
      name: "gallery.get_photo",
      input: '{"title":"Dunes"}',
    });

    expect(JSON.parse(result.message)).toEqual({
      photos: ["[An image, image/png, 3 bytes, not shown]"],
    });
  });

  it("saves an image too large to view, saying so", async () => {
    const { task } = loopTask();
    const spilled = new Map<string, Uint8Array>();
    const data = new Uint8Array(MAX_IMAGE_BYTES + 1);

    const tools = CatalogServices.tools({
      task,
      files: fakeFiles(new Map(), spilled),
      sources: [constructGallery([{ data, mimeType: "image/png" }])],
    });

    const result = await executeTool(tools.callTool, {
      name: "gallery.get_photo",
      input: '{"title":"Dunes"}',
    });

    expect(JSON.parse(result.message)).toEqual({
      photos: [
        `[Image saved to /spills/gallery.get_photo-1.png, image/png, ${MAX_IMAGE_BYTES + 1} bytes, too large to view.]`,
      ],
    });

    expect(spilled.get("gallery.get_photo-1.png")).toBe(data);
  });

  it("saves the images of a batch's results, each line holding its image's path", async () => {
    const { task } = loopTask();
    const spilled = new Map<string, Uint8Array>();
    const written = new Map([["titles.jsonl", '{"title":"a"}\n{"title":"b"}']]);

    const tools = CatalogServices.tools({
      task,
      files: fakeFiles(written, spilled),
      sources: [
        constructGallery([{ data: FAKE_JPEG, mimeType: "image/webp" }]),
      ],
    });

    await executeTool(tools.callTool, {
      name: "gallery.get_photo",
      inputsFile: "titles.jsonl",
      outputFile: "photos.jsonl",
    });

    const lines = written
      .get("photos.jsonl")
      ?.trimEnd()
      .split("\n")
      .map((line) => JSON.parse(line));

    expect(lines).toHaveLength(2);

    expect([...spilled.keys()].toSorted()).toEqual([
      "gallery.get_photo-1.webp",
      "gallery.get_photo-2.webp",
    ]);

    for (const name of spilled.keys()) {
      expect(JSON.stringify(lines)).toContain(`/spills/${name}`);
    }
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
      inputSchema: toInputSchema(searchInputSchema),
    });

    expect(callTool).toMatchObject({
      name: "callTool",
      description: tools.callTool.description,
      inputSchema: toInputSchema(callInputSchema),
    });

    expect(JSON.stringify(searchTools?.inputSchema)).not.toContain("default");

    expect(searchTools?.inputSchema.required).toEqual([
      "query",
      "names",
      "source",
      "page",
    ]);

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
      sources: [constructNotes(execute)],
    });

    await expect(callTool?.execute(input)).resolves.toEqual({
      text: "created",
      files: [],
    });

    await callTool?.execute(input, { signal: controller.signal });

    expect(execute).toHaveBeenNthCalledWith(
      1,
      { title: "Plan" },
      { signal: task.signal, renderImage: expect.any(Function) },
    );

    expect(execute).toHaveBeenNthCalledWith(
      2,
      { title: "Plan" },
      { signal: controller.signal, renderImage: expect.any(Function) },
    );
  });

  it("returns an input that doesn't match its schema as an error the model can correct", async () => {
    const { task } = loopTask();
    const execute = vi.fn(async () => "created");

    const [searchTools, callTool] = CatalogServices.networkTools({
      task,
      sources: [constructNotes(execute)],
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
