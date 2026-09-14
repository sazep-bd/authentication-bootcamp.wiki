# Module 5a — Authorization Code + PKCE (build both sides)

> The most important OAuth flow, built end to end. In Modules 6 and 7 you'll be the *client* talking to Google and Cognito. Here you build **both halves** — your own authorization server *and* the client — so the handshake has no black boxes.

## The Problem

Module 5 explained Authorization Code + PKCE and you'll *use* it against real providers soon. But when Google issues the `code` and validates your `code_verifier`, that half is invisible. To truly understand the flow — and to know what a provider is protecting you from — you need to implement the **authorization server** too:

- What exactly is the `code`, and what is it bound to?
- How does the server verify PKCE, and why does that stop a stolen `code` from being used?
- Why must `redirect_uri` be matched exactly, and why is the code single-use?

This module is a single Node process that plays **both roles** so you can watch the whole exchange:

- **Authorization server** at `/oauth/*` — issues codes, validates PKCE, mints tokens.
- **Client (relying party)** at `/client/*` — starts the flow and exchanges the code.

## The flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant C as Client (/client/*)
    participant AS as Auth Server (/oauth/*)

    B->>C: GET /client/login/start
    C->>C: make state + PKCE (keep verifier, send challenge)
    C-->>B: 302 to /oauth/authorize?...&state&code_challenge
    B->>AS: GET /oauth/authorize
    AS->>AS: validate client_id + exact redirect_uri; (user consents)
    AS->>AS: issue one-time code bound to {client, redirect_uri, challenge, user}
    AS-->>B: 302 to /client/callback?code&state
    B->>C: GET /client/callback?code&state
    C->>C: verify state
    C->>AS: POST /oauth/token (code, code_verifier, client_id, redirect_uri)
    AS->>AS: code unused? bindings match? SHA256(verifier)==challenge?
    AS->>AS: mark code used (single-use)
    AS-->>C: { access_token, ... }
    C->>C: establish your own session/JWT
    C-->>B: logged in
```

**Why PKCE makes this safe:** the `code` alone is useless. To redeem it you must present the `code_verifier` whose SHA-256 equals the `code_challenge` sent up front. An attacker who intercepts the `code` (mobile deep-link hijack, referrer leak) never saw the verifier, so the exchange fails.

---

## What you'll build

> **Where to work:** exercise folder [`exercises/05a-authorization-code/`](_starter-code). Self-contained — no external provider. `src/index.ts` mounts `/oauth` (server) and `/client` (relying party). The client `bootcamp-web` and its exact callback are pre-registered in `src/modules/authserver/store.ts`.

You'll implement four TODOs across three files. **First implement the PKCE helpers** in `src/modules/oauth/pkce.ts` (same ones from Module 5 — `createState`, `createPkcePair`); everything else depends on them.

**Authorization server — `src/modules/authserver/routes.ts`:**

```ts
// GET /oauth/authorize  (client/redirect_uri already validated for you)
//   - require a code_challenge (else redirect back with error=invalid_request)
//   - issueCode({ clientId, redirectUri, codeChallenge, method, subject })
//   - redirect: `${redirect_uri}?code=${record.code}&state=${state}`

// POST /oauth/token  (grant_type=authorization_code)
//   - code must exist, be unused, unexpired  (else invalid_grant)
//   - record.clientId/redirectUri must match the request  (else invalid_grant)
//   - PKCE: base64url(sha256(code_verifier)) === record.codeChallenge  (else invalid_grant)
//   - markCodeUsed(code)   // single-use!
//   - issue a JWT for record.subject
```

**Client — `src/modules/client/routes.ts`:**

```ts
// GET /client/login/start
//   - build the /oauth/authorize URL with response_type=code, client_id,
//     redirect_uri, scope, state, code_challenge, code_challenge_method=S256
//   - res.redirect(...) to it

// GET /client/callback?code&state
//   - look up the verifier for `state` (missing => possible CSRF => 400)
//   - POST to /oauth/token with the code + code_verifier
//   - on success, you'd issue YOUR OWN session/JWT (Modules 2/3);
//     here just return the tokens
```

The four validations on the token endpoint — **exists, unused, bindings match, PKCE matches** — are the entire security model of this flow. Get them right and you understand what every OAuth provider is doing on your behalf.

---

## Verify

Because the client keeps the PKCE verifier in memory keyed by `state`, a single browser (or `curl -L`) can walk the whole chain:

```bash
npm run dev

# full flow: start -> authorize -> callback -> token exchange
curl -sL http://localhost:3000/client/login/start
# => { "loggedIn": true, "tokens": { "access_token": "...", "sub": "demo-user@example.com" } }
```

Then prove the protections, driving the endpoints directly:

```bash
# no PKCE challenge -> the authorize endpoint refuses (error redirect)
curl -si "http://localhost:3000/oauth/authorize?response_type=code&client_id=bootcamp-web&redirect_uri=http://localhost:3000/client/callback&state=x" | grep -i location
# => Location: .../client/callback?error=invalid_request&state=x

# unregistered redirect_uri -> 400 (open-redirect defense; we never redirect there)
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:3000/oauth/authorize?response_type=code&client_id=bootcamp-web&redirect_uri=http://evil.example/cb&code_challenge=abc"
# => 400

# wrong code_verifier at the token endpoint -> invalid_grant
# reusing a code a second time -> invalid_grant  (single-use)
```

In the browser: run the API and `web/` client, click **Log in with our own IdP**, and you'll be redirected through `/oauth/authorize` and back to `/client/callback` showing the tokens.

> The PKCE proof, single-use, and exact-redirect checks are worth testing by hand — they're the reasons this flow replaced Implicit. See the wiki's own verification run for the exact expected outputs.

Commit: `git commit -am "feat: authorization code + PKCE, both sides (module 5a)"`

---

## Weaknesses / things to get right

- **Authorization code interception.** Without PKCE, anyone who grabs the `code` (mobile app deep-link hijacking, referrer/log leaks) can redeem it. PKCE is what closes this — which is why OAuth 2.1 makes it mandatory for this grant.
- **`redirect_uri` must be exact-matched.** Substring/prefix matching or wildcards enable open redirects and code exfiltration. Register full URIs and compare them character for character (as `store.ts` does).
- **Single-use, short-lived codes.** A code must work exactly once and expire in seconds. Replaying a used code must fail — detecting reuse can even indicate an interception attempt.
- **Always send `state`.** The client must generate `state` and verify it on the callback, or an attacker can splice their own code into your session (login CSRF).
- **This is authorization, not yet a session.** The tokens end the OAuth flow; your app still has to establish *its own* session/JWT (Modules 2/3) and, for OIDC, validate the ID token's signature/`iss`/`aud`/`nonce` (done for you by NextAuth in the Module 8 capstone). Don't treat a raw access token as "the user is logged in."

Next → **[Module 5b: Client Credentials (machine-to-machine)](05b-Client-Credentials)**
