import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { verifyAccessToken } from "./service";

export function requireJwt(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");
  // TODO(you):
  // - if scheme !== "Bearer" or no token -> 401
  // - try verifyAccessToken(token); set req.userId = claims.sub,
  //   req.userRoles = claims.roles; call next()
  // - on any error -> 401 { error: "Invalid or expired token" }
  void scheme;
  void token;
  void verifyAccessToken;
  void next;
  res.status(401).json({ error: "Invalid or expired token" });
}
