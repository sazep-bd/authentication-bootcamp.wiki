import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { store } from "../../store";
import { verifyPassword } from "../password/service";

/**
 * HTTP Basic Access Authentication (RFC 7617).
 *
 * The client sends, on EVERY request:
 *     Authorization: Basic base64("<username>:<password>")
 *
 * IMPORTANT: base64 is ENCODING, not encryption or hashing. Anyone who sees the
 * header can decode it back to the plaintext username:password. Basic auth is
 * only safe over HTTPS. (We still verify the password against the argon2 HASH
 * stored at rest — encoding on the wire, hashing at rest are different things.)
 */
export async function requireBasicAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization ?? "";
  const [scheme, encoded] = header.split(" ");

  // When auth is missing/invalid, Basic auth signals the browser to prompt by
  // returning 401 WITH a WWW-Authenticate header. This is already wired for you.
  function challenge(message: string): void {
    res.setHeader("WWW-Authenticate", 'Basic realm="Auth Bootcamp", charset="UTF-8"');
    res.status(401).json({ error: message });
  }

  if (scheme !== "Basic" || !encoded) {
    challenge("Authentication required");
    return;
  }

  // TODO(you):
  // 1. Decode the base64 credentials back to a string:
  //      const decoded = Buffer.from(encoded, "base64").toString("utf8");
  // 2. Split into username + password on the FIRST ":" only (passwords may
  //    contain ":"). e.g.
  //      const sep = decoded.indexOf(":");
  //      const username = decoded.slice(0, sep);
  //      const password = decoded.slice(sep + 1);
  // 3. Look up the user by email (username) via store.findUserByEmail.
  // 4. If no user / no passwordHash -> challenge("Invalid credentials"); return.
  // 5. verifyPassword(user.passwordHash, password) -> if false, same challenge.
  // 6. On success: req.userId = user.id; req.userRoles = user.roles; next();
  void encoded;
  void store;
  void verifyPassword;
  challenge("not implemented");
}
