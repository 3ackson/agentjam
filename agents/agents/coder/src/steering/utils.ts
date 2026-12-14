import { CHANGE_FILE_PATTERN } from "./constants.js";

export const constructChangeFileName = (index: number) =>
  `${String(index).padStart(4, "0")}.json`;

export const parseChangeIndex = (fileName: string) => {
  const match = CHANGE_FILE_PATTERN.exec(fileName);

  return match ? Number(match[1]) : undefined;
};
