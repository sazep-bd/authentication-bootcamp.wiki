# Module 5b — OAuth 2.0 Client Credentials (Machine-to-Machine)

> The first non-browser OAuth flow. Everything so far assumed a human logging in. Here there is **no user at all** — one service authenticates to another as *itself*.

## The Problem

A nightly **reporting service** needs to call your **billing API**. There's no human, no browser, no consent screen — just one machine talking to another. Authorization Code + PKCE (Modules 5–7) is built around a user in a browser, so it doesn't fit.

The **Client Credentials grant** (RFC 6749 §4.4) is the answer. The calling service is registered as an OAuth **client** with a `client_id` and `client_secret`. It presents those directly to the token endpoint and gets back an access token that represents *the service itself*. No user, no redirect.

The token's `sub` is the **client id**, not a user id — a crucial distinction. This token says "the reporting-service may call these APIs," not "Ada is logged in."

---

## The flow

```mermaid
sequenceDiagram
    participant Svc as Calling Service (Client)
    participant AS as Authorization Server (/oauth)
    participant RS as Resource Server (/api)

    Note over Svc,RS: No user, no browser — the service authenticates as itself
    Svc->>AS: POST /oauth/token<br/>grant_type=client_credentials<br/>(client_id + client_secret via Basic)
    AS->>AS: verify credentials; grant = requested ∩ allowed scopes
    AS-->>Svc: { access_token (sub=client_id), scope }
    Svc->>RS: GET /api/reports<br/>Authorization: Bearer <token>
    RS->>RS: verify token; check scope "reports:read"
    alt scope present
        RS-->>Svc: 200 { data }
    else missing scope
        RS-->>Svc: 403 insufficient_scope
    end
```

Two server halves you'll implement:

- **Authorization server** — `POST /oauth/token`: verify the client's credentials, decide which **scopes** to grant, issue a JWT.
- **Resource server** — `GET /api/reports`: verify that JWT and enforce that it carries the required scope.

---

## What you'll build

> **Where to work:** exercise folder [`exercises/05b-client-credentials/`](_starter-code). Self-contained; no users. `src/index.ts` mounts `/oauth` (auth server) and `/api` (resource server). Two demo clients are pre-registered in `src/modules/clientcreds/clients.ts`.

Fill in the TODOs in `src/modules/clientcreds/`:

**`token.ts`** — sign and verify the client's access token:

```ts
export function signClientToken(clientId: string, scopes: string[]): string {
  // jwt.sign({ scope: scopes.join(" ") }, config.jwt.accessSecret,
  //   { subject: clientId, expiresIn: config.jwt.accessTtl })
}
export function verifyClientToken(token: string): ClientTokenClaims {
  // jwt.verify(...) -> { sub, scope }
}
```

**`routes.ts`** — the token endpoint (credential check + scope grant) and the protected resource:

```ts
// POST /oauth/token  (credentials via HTTP Basic or body; parsing is provided)
//   1. findClient(clientId); reject if secret doesn't match  -> 401 invalid_client
//   2. grant = requested scopes ∩ client.allowedScopes   (never exceed allowed)
//   3. signClientToken(clientId, grant)
//   4. respond { access_token, token_type: "Bearer", expires_in, scope }

// GET /api/reports  (requires scope "reports:read")
//   1. verifyClientToken(bearer)                 -> 401 on failure
//   2. if scope lacks "reports:read"             -> 403 insufficient_scope
//   3. return the data
```

The **scope intersection** in step 2 is the security crux: a client can *ask* for anything, but the server only ever grants what that client is permitted.

---

## Verify

With curl (client credentials go in the HTTP Basic header, per the spec):

```bash
npm run dev

# get a token for the reporting service
curl -u 'reporting-service:s3cret-reporting' \
  -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" \
  -d '{"grant_type":"client_credentials","scope":"reports:read"}'
# => { "access_token": "...", "token_type": "Bearer", "expires_in": 900, "scope": "reports:read" }

# call the protected API with it
curl http://localhost:3000/api/reports -H "Authorization: Bearer <access_token>"
# => { "client": "reporting-service", "reports": [ ... ] }

# wrong secret -> 401 invalid_client
curl -o /dev/null -w '%{http_code}\n' -u 'reporting-service:nope' \
  -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" -d '{"grant_type":"client_credentials"}'

# scope enforcement: billing-worker isn't allowed reports:read -> 403
# (get its token, then call /api/reports with it)
```

In the browser: the `web/` client has **Get a token** and **Call the protected API** panels so you can watch the two-step machine exchange. (It's a teaching harness only — a real service runs server-side and never ships its secret to a browser.)

Commit: `git commit -am "feat: OAuth2 client credentials grant (module 5b)"`

---

## Weaknesses / things to get right

- **The client secret is a bearer credential.** Anyone who has it *is* the service. Store it in a secrets manager, never in source or front-end code, and rotate it. On the server, compare a **hash** of the secret in constant time (this exercise compares plaintext only to stay focused).
- **No user context.** These tokens authorize a *service*, not a person. Never use a client-credentials token to stand in for "a user did this" — you'll lose all per-user authorization and audit.
- **Least privilege via scopes.** Grant each client the minimum scopes. The intersection step exists so a compromised client can't escalate by asking for more.
- **Token lifetime & revocation.** Keep lifetimes short; long-lived M2M tokens are a favorite target. Consider a token introspection/revocation endpoint for real systems.
- **mTLS / private_key_jwt.** High-security setups replace the shared secret with client certificates (mTLS) or signed JWT client assertions, so there's no shared secret to leak at all.

Next → **[Module 5c: Device Authorization Flow](05c-Device-Flow)**
