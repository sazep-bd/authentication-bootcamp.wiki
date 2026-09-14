import { createHash, randomBytes } from "crypto";

function base64url(input: Buffer): string {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** A random, URL-safe value for the `state` parameter (CSRF protection). */
export function createState(): string {
  // TODO(you): return base64url(randomBytes(32))
  void base64url;
  void randomBytes;
  throw new Error("not implemented");
}

/**
 * PKCE pair. The `verifier` is a high-entropy secret kept by the client;
 * the `challenge` = BASE64URL(SHA256(verifier)) is sent in the authorize URL.
 */
export function createPkcePair(): { verifier: string; challenge: string } {
  // TODO(you):
  // const verifier = base64url(randomBytes(32));
  // const challenge = base64url(createHash("sha256").update(verifier).digest());
  // return { verifier, challenge };
  void createHash;
  throw new Error("not implemented");
}
