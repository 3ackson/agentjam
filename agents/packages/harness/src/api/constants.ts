import type { ApiMethod } from "./types.js";

export const API_METHODS: ApiMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
];

export const BODY_FIELD = "body";

export const MAX_ERROR_CHARS = 2_000;

export const MAX_REFERENCE_DEPTH = 5;

export const JSON_CONTENT_TYPE = /^application\/([\w.-]+\+)?json\b/;

export const DROPPED_SCHEMA_KEYS = new Set([
  "annotations",
  "deprecated",
  "example",
  "examples",
  "externalDocs",
  "id",
  "readOnly",
  "title",
  "writeOnly",
  "xml",
]);
