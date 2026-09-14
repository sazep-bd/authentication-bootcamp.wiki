import { Router } from "express";
import { createHash } from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../../config";
import { asyncHandler } from "../../http";
import {
  findClient,
  isRegisteredRedirect,
  issueCode,
  takeCode,
  markCodeUsed,
} from "./store";

/**
 * A minimal OAuth 2.0 Authorization Server implementing the Authorization Code
 * grant with PKCE (RFC 6749 §4.1 + RFC 7636). This is the SERVER side of the
 * flow Google/Cognito run for you in Modules 6-7 — here you build it yourself.
 */
export const authServerRouter = Router();

function base64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * GET /oauth/authorize
 *   ?response_type=code&client_id=..&redirect_uri=..&state=..
 *    &code_challenge=..&code_challenge_method=S256&scope=..
 *
 * In a real server the user would log in and see a consent screen here. To keep
 * the exercise about the *protocol*, we auto-approve as a fixed demo user and
 * redirect straight back with a code.
 */
authServerRouter.get(
  "/authorize",
  asyncHandler(async (req, res) => {
    const {
      response_type,
      client_id,
      redirect_uri,
      state,
      code_challenge,
      code_challenge_method,
    } = req.query as Record<string, string>;

    // Validate the client and redirect_uri BEFORE redirecting anywhere.
    const client = client_id ? findClient(client_id) : undefined;
    if (!client) {
      res.status(400).json({ error: "invalid_client" });
      return;
    }
    if (!redirect_uri || !isRegisteredRedirect(client, redirect_uri)) {
      // Never redirect to an unregistered URI — this is the open-redirect defense.
      res.status(400).json({ error: "invalid_redirect_uri" });
      return;
    }
    if (response_type !== "code") {
      res.redirect(`${redirect_uri}?error=unsupported_response_type&state=${state ?? ""}`);
      return;
    }

    // TODO(you):
    // 1. Require PKCE: if !code_challenge -> redirect back with
    //    error=invalid_request (&state=...). Only support S256 here.
    // 2. Issue a one-time code bound to this client, redirect_uri, the PKCE
    //    challenge, and the (demo) user:
    //      const record = issueCode({
    //        clientId: client.clientId, redirectUri: redirect_uri,
    //        codeChallenge: code_challenge,
    //        codeChallengeMethod: code_challenge_method || "S256",
    //        subject: "demo-user@example.com",
    //      });
    // 3. Redirect back to the client:
    //      res.redirect(`${redirect_uri}?code=${record.code}&state=${state ?? ""}`);
    void issueCode;
    void code_challenge;
    void code_challenge_method;
    res.status(501).json({ error: "not_implemented" });
  })
);

/**
 * POST /oauth/token   (application/x-www-form-urlencoded or JSON)
 *   grant_type=authorization_code&code=..&redirect_uri=..
 *    &client_id=..&code_verifier=..
 */
authServerRouter.post(
  "/token",
  asyncHandler(async (req, res) => {
    const body = (req.body ?? {}) as Record<string, string>;
    if (body.grant_type !== "authorization_code") {
      res.status(400).json({ error: "unsupported_grant_type" });
      return;
    }

    const record = body.code ? takeCode(body.code) : undefined;

    // TODO(you): validate the code and the PKCE proof, then issue a token.
    // 1. if !record || record.used || Date.now() > record.expiresAt
    //       -> 400 { error: "invalid_grant" }   (and mark used if present)
    // 2. Bindings must match what was set at /authorize:
    //       record.clientId === body.client_id
    //       record.redirectUri === body.redirect_uri
    //    else -> 400 invalid_grant
    // 3. PKCE check: recompute the challenge from the presented verifier and
    //    compare to the stored one:
    //       const computed = base64url(
    //         createHash("sha256").update(body.code_verifier ?? "").digest()
    //       );
    //       if (computed !== record.codeChallenge) -> 400 invalid_grant
    // 4. markCodeUsed(record.code)   (single-use!)
    // 5. Issue an access token (and, since this is really OIDC-ish, you could
    //    add an id_token). Minimal version:
    //       const access = jwt.sign({}, config.jwt.accessSecret,
    //         { subject: record.subject, expiresIn: config.jwt.accessTtl });
    //       res.json({ access_token: access, token_type: "Bearer",
    //                  expires_in: config.jwt.accessTtl, sub: record.subject });
    void record;
    void base64url;
    void createHash;
    void markCodeUsed;
    void jwt;
    void config;
    res.status(501).json({ error: "not_implemented" });
  })
);
