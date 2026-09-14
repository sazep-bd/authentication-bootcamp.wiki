import { Router } from "express";
import { asyncHandler } from "../../http";
import { loginUser } from "../password/service";
import { store } from "../../store";
import { createSession, destroySession } from "./service";
import { requireSession, SESSION_COOKIE } from "./middleware";
import { config } from "../../config";

export const sessionRouter = Router();

sessionRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you):
    // 1. authenticate with loginUser(email, password) (reuse Module 1)
    // 2. createSession(user.id)
    // 3. res.cookie(SESSION_COOKIE, session.id, { httpOnly, secure, sameSite, maxAge })
    //    - httpOnly: true            (JS cannot read it -> mitigates XSS token theft)
    //    - secure: config.isProd     (HTTPS only in production)
    //    - sameSite: "lax"           (mitigates CSRF for top-level navigations)
    // 4. respond { id, email }
    // On failure -> 401 generic message.
    void email;
    void password;
    void loginUser;
    void createSession;
    void SESSION_COOKIE;
    void config;
    res.status(501).json({ error: "not implemented" });
  })
);

sessionRouter.get("/me", requireSession, (req, res) => {
  // TODO(you): req.userId is set by requireSession; look up and return the user.
  void store;
  res.status(501).json({ error: "not implemented" });
});

sessionRouter.post("/logout", (req, res) => {
  // TODO(you): destroySession(req.cookies?.[SESSION_COOKIE]),
  // clear the cookie with res.clearCookie(SESSION_COOKIE), respond { ok: true }.
  void destroySession;
  res.status(501).json({ error: "not implemented" });
});
