import { createHash } from "crypto";

/**
 * Digest auth needs to recompute HA1 = MD5(username:realm:password) on the
 * server. It therefore CANNOT store a one-way hash of the password the way
 * Module 1 does — it must store something equivalent to the password itself.
 *
 * The standard trick is to precompute and store HA1. That's better than raw
 * plaintext, but it's still a password-equivalent secret and it's MD5. This is
 * a real weakness of Digest, discussed on the module page.
 *
 * We keep HA1 in a tiny in-memory map keyed by username (email).
 */
export const REALM = "Auth Bootcamp";

const ha1ByUser = new Map<string, string>();

function md5Hex(input: string): string {
  return createHash("md5").update(input).digest("hex");
}

/** HA1 = MD5(username:realm:password) — RFC 7616 §3.4.2 (algorithm=MD5). */
export function computeHa1(username: string, password: string): string {
  return md5Hex(`${username}:${REALM}:${password}`);
}

/** "Register": store the derived HA1 so we can verify Digest responses later. */
export function storeDigestCredential(username: string, password: string): void {
  ha1ByUser.set(username, computeHa1(username, password));
}

export function getHa1(username: string): string | undefined {
  return ha1ByUser.get(username);
}

export { md5Hex };
