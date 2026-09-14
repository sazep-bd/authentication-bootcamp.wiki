import { Router } from "express";
import { asyncHandler } from "../../http";
import { config } from "../../config";
import { findClient } from "./clients";
import { signClientToken, verifyClientToken } from "./token";

export const oauthRouter = Router();
export const apiRouter = Router();

/**
 * Read client credentials from either HTTP Basic (preferred) or the form body.
 * Returns { clientId, clientSecret } or undefined.
 */
function readClientCredentials(
  authHeader: string | undefined,
  body: Record<string, unknown>
): { clientId: string; clientSecret: string } | undefined {
  const [scheme, encoded] = (authHeader ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const sep = decoded.indexOf(":");
    if (sep !== -1) {
      return { clientId: decoded.slice(0, sep), clientSecret: decoded.slice(sep + 1) };
    }
  }
  if (typeof body.client_id === "string" && typeof body.client_secret === "string") {
    return { clientId: body.client_id, clientSecret: body.client_secret };
  }
  return undefined;
}

/**
 * OAuth 2.0 token endpoint, Client Credentials grant (RFC 6749 §4.4).
 * POST /oauth/token  (application/x-www-form-urlencoded or JSON)
 *   grant_type=client_credentials
 *   scope="reports:read reports:write"   (optional; must be a subset of allowed)
 */
oauthRouter.post(
  "/token",
  asyncHandler(async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (body.grant_type !== "client_credentials") {
      res.status(400).json({ error: "unsupported_grant_type" });
      return;
    }

    const creds = readClientCredentials(req.headers.authorization, body);
    if (!creds) {
      res.status(401).json({ error: "invalid_client" });
      return;
    }

    // TODO(you):
    // 1. const client = findClient(creds.clientId)
    // 2. if (!client || client.clientSecret !== creds.clientSecret) ->
    //      res.status(401).json({ error: "invalid_client" }); return;
    //    (In production compare a HASH of the secret, in constant time.)
    // 3. Determine granted scopes: start from the requested `scope` (space-split)
    //    or default to client.allowedScopes; then INTERSECT with allowedScopes
    //    so a client can never exceed what it's permitted.
    // 4. const token = signClientToken(client.clientId, grantedScopes)
    // 5. respond (OAuth token response shape):
    //    res.json({ access_token: token, token_type: "Bearer",
    //               expires_in: config.jwt.accessTtl, scope: grantedScopes.join(" ") })
    void findClient;
    void signClientToken;
    void config;
    res.status(501).json({ error: "not_implemented" });
  })
);

/**
 * A resource server. It trusts Bearer tokens issued by the token endpoint and
 * enforces scope. There is no user — the caller IS the client.
 * GET /api/reports  (requires scope "reports:read")
 */
apiRouter.get(
  "/reports",
  asyncHandler(async (req, res) => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) {
      res.status(401).json({ error: "missing bearer token" });
      return;
    }
    // TODO(you):
    // 1. const claims = verifyClientToken(token)  (wrap in try/catch -> 401)
    // 2. const scopes = claims.scope.split(" ")
    // 3. if (!scopes.includes("reports:read")) -> 403 { error: "insufficient_scope" }
    // 4. respond with the "protected" data, e.g.
    //    res.json({ client: claims.sub, reports: [{ id: 1, total: 42 }] })
    void verifyClientToken;
    res.status(501).json({ error: "not_implemented" });
  })
);
