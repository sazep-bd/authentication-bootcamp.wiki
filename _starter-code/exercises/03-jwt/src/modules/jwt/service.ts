import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { config } from "../../config";
import { store, RefreshToken } from "../../store";

export interface AccessClaims {
  sub: string; // user id
  roles: string[];
}

export function signAccessToken(userId: string, roles: string[]): string {
  // TODO(you): jwt.sign({ roles }, config.jwt.accessSecret,
  //   { subject: userId, expiresIn: config.jwt.accessTtl })
  void userId;
  void roles;
  void jwt;
  void config;
  throw new Error("not implemented");
}

export function verifyAccessToken(token: string): AccessClaims {
  // TODO(you): jwt.verify(token, config.jwt.accessSecret) and map to AccessClaims.
  // Let it throw on invalid/expired — the middleware will catch it.
  void token;
  throw new Error("not implemented");
}

/** Issue a refresh token, persisting its jti so we can revoke/rotate it. */
export function issueRefreshToken(userId: string): string {
  const jti = randomUUID();
  const expiresAt = new Date(Date.now() + config.jwt.refreshTtl * 1000);
  const record: RefreshToken = { jti, userId, revoked: false, expiresAt };
  store.saveRefreshToken(record);
  // TODO(you): jwt.sign({}, config.jwt.refreshSecret,
  //   { subject: userId, jwtid: jti, expiresIn: config.jwt.refreshTtl })
  void record;
  throw new Error("not implemented");
}

/**
 * Rotate: verify the presented refresh token, then:
 *  - if its jti is unknown OR already revoked  -> treat as REUSE:
 *      revoke ALL of the user's refresh tokens and throw.
 *  - otherwise revoke the old jti and issue a fresh refresh token.
 * Returns { accessToken, refreshToken }.
 */
export function rotateRefreshToken(presented: string): {
  accessToken: string;
  refreshToken: string;
} {
  // TODO(you):
  // 1. jwt.verify(presented, config.jwt.refreshSecret) -> get sub + jti
  // 2. const record = store.findRefreshToken(jti)
  // 3. if !record || record.revoked -> store.revokeAllForUser(sub); throw
  // 4. store.revokeRefreshToken(jti)          // spend the old one
  // 5. const user = store.findUserById(sub)
  // 6. return { signAccessToken(...), issueRefreshToken(user.id) }
  void presented;
  void store;
  throw new Error("not implemented");
}
