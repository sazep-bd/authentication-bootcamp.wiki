import { Router } from "express";
import { asyncHandler } from "../../http";
import { config } from "../../config";
import { createState, createPkcePair } from "../oauth/pkce";
import { rememberFlow, consumeFlow } from "../oauth/flowStore";
import { upsertFederatedUser } from "./link";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

export const googleRouter = Router();

googleRouter.get("/start", (_req, res) => {
  const state = createState();
  const { verifier, challenge } = createPkcePair();
  rememberFlow(state, verifier);
  // TODO(you): build the authorize URL with URLSearchParams:
  //   client_id, redirect_uri (config.google.redirectUri), response_type=code,
  //   scope="openid email profile", state,
  //   code_challenge=challenge, code_challenge_method="S256"
  // then res.redirect(`${AUTH_URL}?${params}`)
  void challenge;
  void AUTH_URL;
  void config;
  res.status(501).json({ error: "not implemented" });
});

googleRouter.get(
  "/callback",
  asyncHandler(async (req, res) => {
    const { code, state } = req.query as { code?: string; state?: string };
    const verifier = consumeFlow(state ?? "");
    // TODO(you):
    // 1. if !code || !verifier -> 400 (invalid/expired flow -> possible CSRF)
    // 2. POST form-encoded to TOKEN_URL:
    //    code, client_id, client_secret, redirect_uri, grant_type=authorization_code,
    //    code_verifier=verifier
    // 3. read id_token/access_token from the JSON response
    // 4. GET USERINFO_URL with Authorization: Bearer <access_token>
    //    -> { sub, email }  (in production also VALIDATE the id_token via JWKS — see M7)
    // 5. const user = upsertFederatedUser({ provider: "google", providerUserId: sub, email })
    // 6. issue YOUR session/JWT (reuse Module 2 or 3) and respond
    void code;
    void verifier;
    void TOKEN_URL;
    void USERINFO_URL;
    void upsertFederatedUser;
    res.status(501).json({ error: "not implemented" });
  })
);
