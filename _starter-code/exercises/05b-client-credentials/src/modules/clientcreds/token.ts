import jwt from "jsonwebtoken";
import { config } from "../../config";

/**
 * The token endpoint issues a JWT access token that represents the CLIENT
 * (the `sub` is the client_id, not a user id). The resource server later
 * verifies it. Same secret here for simplicity; production uses asymmetric keys.
 */
export interface ClientTokenClaims {
  sub: string; // client_id
  scope: string; // space-delimited granted scopes
}

export function signClientToken(clientId: string, scopes: string[]): string {
  // TODO(you): sign a JWT whose subject is the clientId and that carries the
  // granted scopes as a space-delimited `scope` claim, expiring in accessTtl.
  //   return jwt.sign(
  //     { scope: scopes.join(" ") },
  //     config.jwt.accessSecret,
  //     { subject: clientId, expiresIn: config.jwt.accessTtl }
  //   );
  void clientId;
  void scopes;
  void jwt;
  void config;
  throw new Error("not implemented");
}

export function verifyClientToken(token: string): ClientTokenClaims {
  // TODO(you): verify the JWT and return { sub, scope }.
  //   const payload = jwt.verify(token, config.jwt.accessSecret) as jwt.JwtPayload;
  //   return { sub: String(payload.sub), scope: String(payload.scope ?? "") };
  void token;
  throw new Error("not implemented");
}
