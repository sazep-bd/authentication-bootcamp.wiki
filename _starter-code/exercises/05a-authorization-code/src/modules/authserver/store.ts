import { randomBytes } from "crypto";

/**
 * The authorization server's in-memory state.
 *
 * - `clients`: registered OAuth clients (relying parties). In this exercise the
 *   only client is our own web app.
 * - issued authorization codes: short-lived, SINGLE-USE, and bound to the exact
 *   client, redirect_uri, PKCE challenge, and the user who approved.
 */
export interface OAuthClient {
  clientId: string;
  /** Exact-match list — a redirect_uri must be one of these, character for character. */
  redirectUris: string[];
}

export interface AuthCode {
  code: string;
  clientId: string;
  redirectUri: string;
  /** PKCE: the S256 challenge sent at /authorize; verified at /token. */
  codeChallenge: string;
  codeChallengeMethod: string;
  /** Who authenticated/consented at the authorization server. */
  subject: string;
  expiresAt: number;
  used: boolean;
}

const clients: Record<string, OAuthClient> = {
  "bootcamp-web": {
    clientId: "bootcamp-web",
    // The client's callback. Exact match is enforced (open-redirect defense).
    redirectUris: ["http://localhost:3000/client/callback"],
  },
};

const codes = new Map<string, AuthCode>();
const CODE_TTL_MS = 60 * 1000; // authorization codes are very short-lived

export function findClient(clientId: string): OAuthClient | undefined {
  return clients[clientId];
}

export function isRegisteredRedirect(client: OAuthClient, redirectUri: string): boolean {
  return client.redirectUris.includes(redirectUri);
}

export function issueCode(input: {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  subject: string;
}): AuthCode {
  const record: AuthCode = {
    code: randomBytes(24).toString("hex"),
    ...input,
    expiresAt: Date.now() + CODE_TTL_MS,
    used: false,
  };
  codes.set(record.code, record);
  return record;
}

export function takeCode(code: string): AuthCode | undefined {
  return codes.get(code);
}

export function markCodeUsed(code: string): void {
  const rec = codes.get(code);
  if (rec) rec.used = true;
}
