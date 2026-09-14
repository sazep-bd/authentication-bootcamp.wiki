import { Router } from "express";
import { AuthedRequest } from "../../http";
import { requireJwt } from "../jwt/middleware"; // AuthN (or requireSession)
import { requireRole, requirePermission } from "./middleware";

export const authzRouter = Router();

// Any authenticated user.
authzRouter.get("/me/profile", requireJwt, (req: AuthedRequest, res) => {
  res.json({ userId: req.userId, roles: req.userRoles });
});

// Requires the `content:write` permission (user role lacks it -> 403).
authzRouter.post(
  "/content",
  requireJwt,
  requirePermission("content:write"),
  (_req: AuthedRequest, res) => {
    // TODO(you): pretend to create content; respond 201 { ok: true }.
    res.status(501).json({ error: "not implemented" });
  }
);

// Admin only.
authzRouter.delete(
  "/users/:id",
  requireJwt,
  requireRole("admin"),
  (_req: AuthedRequest, res) => {
    // TODO(you): pretend to delete a user; respond { deleted: req.params.id }.
    res.status(501).json({ error: "not implemented" });
  }
);
