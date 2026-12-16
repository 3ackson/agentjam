import type { AnyOfConnection, CredentialSource } from "@agentjam/sdk";

/** How a provider takes the requester's token: in `header`, after `scheme` and a space when it has one. */
export interface TokenAuth {
  header: string;
  scheme?: string;
}

/** Where a provider's calls get the requester's token, and how they send it. */
export interface TokenSource {
  /** The connection the token comes from, which the agent declares in `optionalConnections`. */
  connection: CredentialSource | AnyOfConnection;
  /** Which of the connection's tokens the provider takes, for a connection with more than one but an any-of one. */
  tokenName?: string;
  /** How the token is sent, `Authorization: Bearer <token>` unless set. */
  auth?: TokenAuth;
}
