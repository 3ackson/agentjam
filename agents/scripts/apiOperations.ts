import { ApiServices, type ApiFilter } from "@agentjam/lib-harness";
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { format, resolveConfig } from "prettier";
import { readApiDocument } from "./apiDocument.js";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    tag: { type: "string", multiple: true },
    path: { type: "string", multiple: true },
    operation: { type: "string", multiple: true },
    exclude: { type: "string", multiple: true },
    "rename-path": { type: "string", multiple: true },
    "exclude-path": { type: "string", multiple: true },
  },
});

const [location, output, exportName] = positionals;

if (
  location === undefined ||
  output === undefined ||
  exportName === undefined
) {
  console.error(
    "Usage: pnpm api-operations <OpenAPI 3 or discovery document in JSON or YAML, as a URL or a file> <output .ts file> <export name> " +
      "[--tag <tag or resource>]... [--path <path prefix>]... [--operation <id>]... [--exclude <id>]... " +
      "[--rename-path <from prefix>=<to prefix>]... [--exclude-path <path part>]...",
  );

  process.exit(1);
}

const toRename = (rename: string) => {
  const separator = rename.indexOf("=");

  if (separator < 1) {
    throw new Error(`--rename-path takes <from>=<to>, not ${rename}`);
  }

  return {
    from: rename.slice(0, separator),
    to: rename.slice(separator + 1),
  };
};

const filter: ApiFilter = {
  ...(values["rename-path"] && {
    renames: values["rename-path"].map(toRename),
  }),
  ...(values.tag && { tags: values.tag }),
  ...(values.path && { paths: values.path }),
  ...(values.operation && { operations: values.operation }),
  ...(values.exclude && { exclude: values.exclude }),
  ...(values["exclude-path"] && { excludePaths: values["exclude-path"] }),
};

const operations = ApiServices.listOperations(
  await readApiDocument(location),
  filter,
);

const source =
  'import type { ApiOperation } from "@agentjam/lib-harness";\n\n' +
  `export const ${exportName}: ApiOperation[] = ${JSON.stringify(operations)};\n`;

await writeFile(
  output,
  await format(source, { ...(await resolveConfig(output)), filepath: output }),
);

console.log(`Wrote ${operations.length} operations to ${output}`);
