import { Router } from "express";
import { asyncHandler } from "../../http";
import { config } from "../../config";
import { createState, createPkcePair } from "../oauth/pkce";

/**
 * The CLIENT (relying party) side of Authorization Code + PKCE.
 *
 * This is the same code you'll write against Google/Cognito in Modules 6-7,
 * except here it points at our OWN authorization server (below, same process),
 * so you can watch both halves of the handshake.
 */
export const clientRouter = Router();

const CLIENT_ID = "bootcamp-web";
const REDIRECT_URI = "http://localhost:3000/client/callback";
const AUTHORIZE_URL = "http://localhost:3000/oauth/authorize";
const TOKEN_URL = "http://localhost:3000/oauth/token";

/** state -> code_verifier, remembered between /login/start and /callback. */
const pending = new Map<string, string>();

/** GET /client/login/start — begin the flow: redirect the browser to /authorize. */
clientRouter.get("/login/start", (_req, res) => {
  const state = createState();
  const { verifier, challenge } = createPkcePair();
  pending.set(state, verifier);

  // TODO(you): build the authorize URL and redirect to it.
  //   const params = new URLSearchParams({
  //     response_type: "code",
  //     client_id: CLIENT_ID,
  //     redirect_uri: REDIRECT_URI,
  //     scope: "openid profile",
  //     state,
  //     code_challenge: challenge,
  //     code_challenge_method: "S256",
  //   });
  //   res.redirect(`${AUTHORIZE_URL}?${params.toString()}`);
  void challenge;
  void AUTHORIZE_URL;
  void CLIENT_ID;
  void REDIRECT_URI;
  res.status(501).json({ error: "not_implemented" });
});

/** GET /client/callback?code=..&state=.. — finish the flow. */
clientRouter.get(
  "/callback",
  asyncHandler(async (req, res) => {
    const { code, state, error } = req.query as Record<string, string>;
    if (error) {
      res.status(400).json({ error });
      return;
    }

    // Consume the verifier for this state (single use, proves we started it).
    const verifier = state ? pending.get(state) : undefined;
    if (state) pending.delete(state);

    // TODO(you):
    // 1. if !code || !verifier -> 400 (unknown/expired state => possible CSRF)
    // 2. Exchange the code at the token endpoint, sending the PKCE verifier:
    //      const resp = await fetch(TOKEN_URL, {
    //        method: "POST",
    //        headers: { "Content-Type": "application/json" },
    //        body: JSON.stringify({
    //          grant_type: "authorization_code",
    //          code,
    //          redirect_uri: REDIRECT_URI,
    //          client_id: CLIENT_ID,
    //          code_verifier: verifier,
    //        }),
    //      });
    //      const tokens = await resp.json();
    // 3. if (!resp.ok) -> pass the error through (e.g. res.status(400).json(tokens))
    // 4. On success you'd now issue YOUR OWN session/JWT (Modules 2/3). For this
    //    exercise, just return what the token endpoint gave you:
    //      res.json({ loggedIn: true, tokens });
    void code;
    void verifier;
    void TOKEN_URL;
    res.status(501).json({ error: "not_implemented" });
  })
);
