import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { hasPermission } from "./permissions";

/** Require the user to hold a specific role. Use AFTER an AuthN middleware. */
export function requireRole(role: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const roles = req.userRoles ?? [];
    // TODO(you):
    // - if roles includes `role` -> next()
    // - else respond 403 { error: "Forbidden" }
    // (403 = authenticated but not allowed; distinct from 401 = not authenticated)
    void roles;
    void role;
    void next;
    res.status(403).json({ error: "Forbidden" });
  };
}

/** Require a specific permission (finer-grained than a role). */
export function requirePermission(permission: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const roles = req.userRoles ?? [];
    // TODO(you): if hasPermission(roles, permission) -> next(); else 403.
    void roles;
    void permission;
    void hasPermission;
    void next;
    res.status(403).json({ error: "Forbidden" });
  };
}
