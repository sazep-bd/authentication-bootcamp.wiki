import argon2 from "argon2";
import { store, User } from "../../store";

/**
 * Hash a plaintext password using argon2id.
 * argon2 generates and embeds a random salt automatically, so the same
 * password produces a different hash every time.
 */
export async function hashPassword(plain: string): Promise<string> {
  // TODO(you): return the argon2 hash of `plain`.
  // Hint: argon2.hash(plain, { type: argon2.argon2id })
  void plain;
  throw new Error("not implemented");
}

/**
 * Verify a plaintext password against a stored hash.
 * Returns true only if they match.
 */
export async function verifyPassword(
  hash: string,
  plain: string
): Promise<boolean> {
  // TODO(you): use argon2.verify to compare.
  void hash;
  void plain;
  throw new Error("not implemented");
}

/** Basic validation. Real systems check breached-password lists too. */
export function validateCredentials(email: string, password: string): void {
  // TODO(you): throw an Error if email is empty/invalid
  //            or password is shorter than 8 characters.
  void email;
  void password;
}

export async function registerUser(
  email: string,
  password: string
): Promise<User> {
  validateCredentials(email, password);
  // TODO(you):
  // 1. hash the password
  // 2. create the user via store.createUser({ email, passwordHash })
  // 3. return the created user
  void store;
  throw new Error("not implemented");
}

export async function loginUser(
  email: string,
  password: string
): Promise<User> {
  // TODO(you):
  // 1. look up the user via store.findUserByEmail
  // 2. if no user OR no passwordHash, throw a GENERIC error
  //    (never reveal whether the email exists — see Weaknesses)
  // 3. verify the password; if invalid, throw the SAME generic error
  // 4. return the user
  void email;
  void password;
  throw new Error("not implemented");
}
