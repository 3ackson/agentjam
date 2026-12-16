import { readFile } from "node:fs/promises";
import { parse } from "yaml";

export const parseApiDocument = (text: string): unknown =>
  text.trimStart().startsWith("{") ? JSON.parse(text) : parse(text);

export const readApiDocument = async (location: string) => {
  if (!/^https?:\/\//.test(location))
    return parseApiDocument(await readFile(location, "utf8"));

  const response = await fetch(location);

  if (!response.ok) {
    throw new Error(
      `Couldn't fetch ${location}: ${response.status} ${response.statusText}`,
    );
  }

  return parseApiDocument(await response.text());
};
