import { randomUUID } from "crypto";

/**
 * A tiny in-memory data store so you can focus on AUTH, not databases.
 * Everything here is lost on restart. That is fine for a bootcamp.
 *
 * In a real system these would be tables in Postgres/DynamoDB/etc.
 */

export interface User {
  id: string;
  email: string;
  /** Password hash produced by a KDF (argon2). Never store plaintext. */
  passwordHash?: string;
  /** Roles for the authorization module. */
  roles: string[];
  /** TOTP secret (base32) once MFA is enrolled. */
  totpSecret?: string;
  totpEnabled: boolean;
  /** Federated identities: provider -> providerUserId. */
  federated: Record<string, string>;
  createdAt: Date;
}

export interface Session {
  id: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface RefreshToken {
  jti: string;
  userId: string;
  /** Marks a token family member as spent/rotated or revoked. */
  revoked: boolean;
  expiresAt: Date;
}

class InMemoryStore {
  private usersById = new Map<string, User>();
  private usersByEmail = new Map<string, User>();
  private sessions = new Map<string, Session>();
  private refreshTokens = new Map<string, RefreshToken>();

  // --- Users ---
  createUser(input: {
    email: string;
    passwordHash?: string;
    roles?: string[];
    federated?: Record<string, string>;
  }): User {
    const email = input.email.toLowerCase();
    if (this.usersByEmail.has(email)) {
      throw new Error("User already exists");
    }
    const user: User = {
      id: randomUUID(),
      email,
      passwordHash: input.passwordHash,
      roles: input.roles ?? ["user"],
      totpEnabled: false,
      federated: input.federated ?? {},
      createdAt: new Date(),
    };
    this.usersById.set(user.id, user);
    this.usersByEmail.set(email, user);
    return user;
  }

  findUserByEmail(email: string): User | undefined {
    return this.usersByEmail.get(email.toLowerCase());
  }

  findUserById(id: string): User | undefined {
    return this.usersById.get(id);
  }

  findUserByFederated(provider: string, providerUserId: string): User | undefined {
    for (const user of this.usersById.values()) {
      if (user.federated[provider] === providerUserId) return user;
    }
    return undefined;
  }

  updateUser(user: User): void {
    this.usersById.set(user.id, user);
    this.usersByEmail.set(user.email, user);
  }

  // --- Sessions (Module 2) ---
  createSession(session: Session): void {
    this.sessions.set(session.id, session);
  }
  findSession(id: string): Session | undefined {
    const s = this.sessions.get(id);
    if (s && s.expiresAt.getTime() < Date.now()) {
      this.sessions.delete(id);
      return undefined;
    }
    return s;
  }
  deleteSession(id: string): void {
    this.sessions.delete(id);
  }

  // --- Refresh tokens (Module 3) ---
  saveRefreshToken(token: RefreshToken): void {
    this.refreshTokens.set(token.jti, token);
  }
  findRefreshToken(jti: string): RefreshToken | undefined {
    return this.refreshTokens.get(jti);
  }
  revokeRefreshToken(jti: string): void {
    const t = this.refreshTokens.get(jti);
    if (t) {
      t.revoked = true;
      this.refreshTokens.set(jti, t);
    }
  }
  revokeAllForUser(userId: string): void {
    for (const t of this.refreshTokens.values()) {
      if (t.userId === userId) t.revoked = true;
    }
  }
}

export const store = new InMemoryStore();
