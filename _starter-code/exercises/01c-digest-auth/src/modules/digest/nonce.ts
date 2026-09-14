import { randomBytes } from "crypto";

/**
 * The server issues a random `nonce` in its challenge. The client mixes it into
 * the response hash, so a captured response can't be replayed forever — a new
 * nonce invalidates old responses. We track issued nonces in memory with a
 * short TTL. (Real servers also use `nc`/`cnonce` to detect replay within a
 * nonce's lifetime; we keep it simple here.)
 */
interface NonceRecord {
  createdAt: number;
}

const nonces = new Map<string, NonceRecord>();
const NONCE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function issueNonce(): string {
  const nonce = randomBytes(16).toString("hex");
  nonces.set(nonce, { createdAt: Date.now() });
  return nonce;
}

export function isNonceValid(nonce: string): boolean {
  const rec = nonces.get(nonce);
  if (!rec) return false;
  if (Date.now() - rec.createdAt > NONCE_TTL_MS) {
    nonces.delete(nonce);
    return false;
  }
  return true;
}
