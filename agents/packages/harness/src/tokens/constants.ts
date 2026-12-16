import type { TokenAuth } from "./types.js";

export const BEARER_AUTH: TokenAuth = {
  header: "Authorization",
  scheme: "Bearer",
};

export const REDACTED_TOKEN = "[redacted]";
