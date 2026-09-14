import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { getSessionUser } from "./service";

export const SESSION_COOKIE = "sid";

export function requireSession(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const sessionId = req.cookies?.[SESSION_COOKIE];
  const user = getSessionUser(sessionId);
  // TODO(you):
  // - if no user, respond 401 { error: "Not authenticated" }
  // - otherwise set req.userId / req.userRoles and call next()
  void user;
  void next;
  res.status(401).json({ error: "Not authenticated" });
}
