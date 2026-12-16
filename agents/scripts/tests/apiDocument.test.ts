import { ApiServices } from "@agentjam/lib-harness";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseApiDocument, readApiDocument } from "../apiDocument.js";

const readFixture = (name: string) =>
  readApiDocument(
    fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)),
  );

describe("readApiDocument", () => {
  it("reads a YAML document as the JSON document it writes", async () => {
    const yaml = await readFixture("tasksOpenApi.yaml");
    const json = await readFixture("tasksOpenApi.json");

    expect(yaml).toEqual(json);
  });

  it("lists a YAML document's operations, its references inlined", async () => {
    const operations = ApiServices.listOperations(
      await readFixture("tasksOpenApi.yaml"),
      {},
    );

    expect(operations.map(({ id, method }) => [id, method])).toEqual([
      ["listTasks", "GET"],
      ["createTask", "POST"],
    ]);

    expect(operations[1]?.body).toMatchObject({
      required: true,
      schema: { required: ["title"] },
    });
  });

  it("parses a document starting with a brace as strict JSON", () => {
    expect(() => parseApiDocument('{ "a": 1, }')).toThrow(SyntaxError);
  });
});
