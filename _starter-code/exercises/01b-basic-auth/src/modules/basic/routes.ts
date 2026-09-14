import { Router } from "express";
import { AuthedRequest } from "../../http";
import { store } from "../../store";
import { requireBasicAuth } from "./middleware";

export const basicRouter = Router();

/**
 * A protected resource. Every request must carry the
 * `Authorization: Basic ...` header — there is no "login" step and no session;
 * the credentials ride along on each call.
 */
basicRouter.get("/me", requireBasicAuth, (req: AuthedRequest, res) => {
  // requireBasicAuth set req.userId once the credentials checked out.
  const user = req.userId ? store.findUserById(req.userId) : undefined;
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({ id: user.id, email: user.email, roles: user.roles });
});
