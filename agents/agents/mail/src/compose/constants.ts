export const EMAILS_ARTIFACT_NAME = "emails.json";

export const EMAILS_ARTIFACT_KEY = "emails";

export const MAX_SENT_PER_TASK = 20;

// WARNING: Graph takes a file attachment of at most 3 MB in one request, and a larger one only through an
// upload session, so an email's attachments stay under that together.
export const MAX_ATTACHED_BYTES = 3 * 1024 * 1024;

export const DEFAULT_ATTACHMENT_TYPE = "application/octet-stream";
