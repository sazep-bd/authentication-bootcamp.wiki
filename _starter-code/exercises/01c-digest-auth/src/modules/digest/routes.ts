import { Router } from "express";
import { asyncHandler, AuthedRequest } from "../../http";
import { storeDigestCredential } from "./credentials";
import { requireDigestAuth } from "./middleware";

export const digestRouter = Router();

/**
 * Register for Digest auth. Unlike Module 1, Digest can't use a one-way hash —
 * the server must be able to recompute HA1 = MD5(username:realm:password). So
 * we derive and store HA1 here. (See the module's "weaknesses" for why this is
 * a downside.)
 */
digestRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: "email and password required" });
      return;
    }
    storeDigestCredential(email, password);
    res.status(201).json({ email });
  })
);

/** Protected resource — requires a valid Digest response. */
digestRouter.get("/me", requireDigestAuth, (req: AuthedRequest, res) => {
  res.json({ username: req.userId, scheme: "Digest" });
});
