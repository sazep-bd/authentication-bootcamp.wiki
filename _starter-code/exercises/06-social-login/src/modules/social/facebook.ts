import { Router } from "express";
import { asyncHandler } from "../../http";
import { config } from "../../config";
import { createState } from "../oauth/pkce";
import { rememberFlow, consumeFlow } from "../oauth/flowStore";
import { upsertFederatedUser } from "./link";

const AUTH_URL = "https://www.facebook.com/v19.0/dialog/oauth";
const TOKEN_URL = "https://graph.facebook.com/v19.0/oauth/access_token";
const PROFILE_URL = "https://graph.facebook.com/me?fields=id,name,email";

export const facebookRouter = Router();

facebookRouter.get("/start", (_req, res) => {
  const state = createState();
  rememberFlow(state, ""); // Facebook classic OAuth: PKCE optional; state still required
  // TODO(you): build authorize URL with client_id, redirect_uri, state,
  //   scope="email public_profile", response_type=code; then redirect.
  void AUTH_URL;
  void config;
  res.status(501).json({ error: "not implemented" });
});

facebookRouter.get(
  "/callback",
  asyncHandler(async (req, res) => {
    const { code, state } = req.query as { code?: string; state?: string };
    const verifier = consumeFlow(state ?? ""); // presence proves state matched
    // TODO(you):
    // 1. if !code || verifier === undefined -> 400 (state mismatch)
    // 2. GET TOKEN_URL with query: client_id, client_secret, redirect_uri, code
    //    -> { access_token }
    // 3. GET PROFILE_URL with access_token -> { id, name, email? }
    // 4. upsertFederatedUser({ provider: "facebook", providerUserId: id, email })
    // 5. issue YOUR session/JWT and respond
    void code;
    void verifier;
    void TOKEN_URL;
    void PROFILE_URL;
    void upsertFederatedUser;
    res.status(501).json({ error: "not implemented" });
  })
);
