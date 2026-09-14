import { randomUUID } from "crypto";
import { store, Session } from "../../store";
import type { User } from "../../store";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export function createSession(userId: string): Session {
  // TODO(you): build a Session { id, userId, createdAt, expiresAt }
  // with a cryptographically-random id (randomUUID is fine here),
  // save it via store.createSession, and return it.
  void userId;
  void SESSION_TTL_MS;
  void randomUUID;
  throw new Error("not implemented");
}

export function getSessionUser(sessionId: string | undefined): User | undefined {
  // TODO(you):
  // 1. if no sessionId, return undefined
  // 2. look up the session via store.findSession
  // 3. if none (missing/expired), return undefined
  // 4. return the user via store.findUserById
  void sessionId;
  void store;
  return undefined;
}

export function destroySession(sessionId: string | undefined): void {
  // TODO(you): if there is a sessionId, delete it via store.deleteSession
  void sessionId;
}
