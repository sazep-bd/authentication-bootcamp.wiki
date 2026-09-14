# Module 3 — Token-Based Authentication (JWT + Refresh)

## The Problem

Server-side sessions (Module 2) work, but they force the server to *remember* every logged-in user. That means a lookup on every request and shared state across every server instance. For a single app that's fine. But consider:

- A **mobile app** or **SPA** talking to an API — cookies get awkward across domains.
- **Multiple services** (microservices) that each need to know who the caller is, without all sharing one session database.

What if the token itself *carried* the proof of identity, so any service could verify it **without a database lookup**? That's a **JWT** — a JSON Web Token: a signed statement like "this is user 123, expires at 10:05." Anyone with the public key (or shared secret) can verify the signature and trust the claims.

But statelessness has a sharp edge: **if the server doesn't track tokens, how do you revoke one?** You can't "delete" a JWT that's already out there. The industry answer is the **access + refresh token** pattern:

- A **short-lived access token** (minutes) — sent on every request, never stored server-side. If stolen, it expires fast.
- A **long-lived refresh token** (days/weeks) — stored/tracked server-side, used *only* to mint new access tokens. This one you *can* revoke, and you **rotate** it on every use to detect theft.

---

## What you'll build

- Sign/verify access tokens (stateless).
- Issue refresh tokens tracked in the store, with **rotation** and **reuse detection**.
- `POST /auth/jwt/login`, `POST /auth/jwt/refresh`, `POST /auth/jwt/logout`.
- A `requireJwt` middleware (Bearer token) protecting `GET /auth/jwt/me`.

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant C as Client
    participant S as Server
    participant RT as Refresh-token store

    U->>C: email + password
    C->>S: POST /auth/jwt/login
    S->>S: verify password; sign access (15m) + refresh (14d)
    S->>RT: store refresh jti
    S-->>C: { accessToken, refreshToken }

    Note over C: keep tokens in memory
    C->>S: GET /auth/jwt/me<br/>Authorization: Bearer <access>
    S->>S: verify signature + expiry (no DB lookup)
    S-->>C: 200 { user }

    Note over C,S: access token expired -> rotate
    C->>S: POST /auth/jwt/refresh { refreshToken }
    S->>RT: jti valid & not revoked?
    alt valid
        S->>RT: revoke old jti, store new jti
        S-->>C: new { accessToken, refreshToken }
    else reused/revoked
        S->>RT: revoke ALL for user (theft detected)
        S-->>C: 401 — must log in again
    end
```

## Boilerplate

> **Where to work:** exercise folder [`exercises/03-jwt/`](_starter-code) (includes the `password` module from Module 1). Paths are relative to that folder; `src/index.ts` mounts the router for you.

Open `src/modules/jwt/service.ts`:

```ts
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { config } from "../../config";
import { store, RefreshToken } from "../../store";

export interface AccessClaims {
  sub: string;      // user id
  roles: string[];
}

export function signAccessToken(userId: string, roles: string[]): string {
  // TODO(you): jwt.sign({ roles }, config.jwt.accessSecret,
  //   { subject: userId, expiresIn: config.jwt.accessTtl })
  void userId; void roles; void jwt; void config;
  throw new Error("not implemented");
}

export function verifyAccessToken(token: string): AccessClaims {
  // TODO(you): jwt.verify(token, config.jwt.accessSecret) and map to AccessClaims.
  // Let it throw on invalid/expired — the middleware will catch it.
  void token;
  throw new Error("not implemented");
}

/** Issue a refresh token, persisting its jti so we can revoke/rotate it. */
export function issueRefreshToken(userId: string): string {
  const jti = randomUUID();
  const expiresAt = new Date(Date.now() + config.jwt.refreshTtl * 1000);
  const record: RefreshToken = { jti, userId, revoked: false, expiresAt };
  store.saveRefreshToken(record);
  // TODO(you): jwt.sign({}, config.jwt.refreshSecret,
  //   { subject: userId, jwtid: jti, expiresIn: config.jwt.refreshTtl })
  void record;
  throw new Error("not implemented");
}

/**
 * Rotate: verify the presented refresh token, then:
 *  - if its jti is unknown OR already revoked  -> treat as REUSE:
 *      revoke ALL of the user's refresh tokens and throw.
 *  - otherwise revoke the old jti and issue a fresh refresh token.
 * Returns { accessToken, refreshToken }.
 */
export function rotateRefreshToken(
  presented: string
): { accessToken: string; refreshToken: string } {
  // TODO(you):
  // 1. jwt.verify(presented, config.jwt.refreshSecret) -> get sub + jti
  // 2. const record = store.findRefreshToken(jti)
  // 3. if !record || record.revoked -> store.revokeAllForUser(sub); throw
  // 4. store.revokeRefreshToken(jti)          // spend the old one
  // 5. const user = store.findUserById(sub)
  // 6. return { signAccessToken(...), issueRefreshToken(user.id) }
  void presented;
  throw new Error("not implemented");
}
```

Create `src/modules/jwt/middleware.ts`:

```ts
import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { verifyAccessToken } from "./service";

export function requireJwt(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");
  // TODO(you):
  // - if scheme !== "Bearer" or no token -> 401
  // - try verifyAccessToken(token); set req.userId = claims.sub,
  //   req.userRoles = claims.roles; call next()
  // - on any error -> 401 { error: "Invalid or expired token" }
  void scheme; void token; void verifyAccessToken; void next;
  res.status(401).json({ error: "Invalid or expired token" });
}
```

Create `src/modules/jwt/routes.ts`:

```ts
import { Router } from "express";
import { asyncHandler } from "../../http";
import { loginUser } from "../password/service";
import { store } from "../../store";
import { signAccessToken, issueRefreshToken, rotateRefreshToken } from "./service";
import { requireJwt } from "./middleware";

export const jwtRouter = Router();

jwtRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): authenticate (reuse loginUser), then respond with
    // { accessToken: signAccessToken(user.id, user.roles),
    //   refreshToken: issueRefreshToken(user.id) }
    // Consider setting the refresh token as an HttpOnly cookie instead of JSON.
    void email; void password; void signAccessToken; void issueRefreshToken;
    res.status(501).json({ error: "not implemented" });
  })
);

jwtRouter.post("/refresh", (req, res) => {
  const { refreshToken } = req.body ?? {};
  // TODO(you): call rotateRefreshToken(refreshToken); return the new pair.
  // On reuse/invalid -> 401 (the user must log in again).
  void refreshToken; void rotateRefreshToken;
  res.status(501).json({ error: "not implemented" });
});

jwtRouter.post("/logout", (req, res) => {
  // TODO(you): revoke the presented refresh token (store.revokeRefreshToken by jti),
  // or revoke all for the user. Access tokens simply expire on their own.
  res.status(501).json({ error: "not implemented" });
});

jwtRouter.get("/me", requireJwt, (req, res) => {
  // TODO(you): return the user for req.userId.
  void store;
  res.status(501).json({ error: "not implemented" });
});
```

The router is already mounted for you in `src/index.ts`:

```ts
import { jwtRouter } from "./modules/jwt/routes";
app.use("/auth/jwt", jwtRouter);
```

---

## Verify

```bash
# login -> get accessToken + refreshToken
curl -X POST http://localhost:3000/auth/jwt/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"correct horse battery"}'

# call /me with the access token
curl http://localhost:3000/auth/jwt/me -H "Authorization: Bearer <accessToken>"

# refresh -> new pair; the OLD refresh token must now be rejected (rotation)
curl -X POST http://localhost:3000/auth/jwt/refresh \
  -H "Content-Type: application/json" -d '{"refreshToken":"<refreshToken>"}'
```

Paste an access token into <https://jwt.io> to see the decoded claims. **Notice the payload is readable** — Base64, not encryption. That's a key lesson: never put secrets in a JWT.

Test **reuse detection**: refresh once (rotates), then try the *old* refresh token again — it should fail *and* invalidate the whole family.

### Try it in the browser (React client)

The `web/` client makes the token model visible: after **Log in** it shows the access and refresh tokens (held in memory), and the **Call /me (Bearer)** and **Refresh** buttons let you exercise them.

```bash
# terminal 1 — the API
npm run dev
# terminal 2 — the web client
cd web && npm install && npm run dev   # http://localhost:5173
```

This is where **client-side auth becomes real work**. Because the server is stateless, the *client* must store the tokens and send the access token itself. Three TODOs in the client:

1. **`web/src/api.ts`** — the shared `fetch` wrapper (passes through `headers`).
2. **`captureTokens()` in `web/src/App.tsx`** — read `accessToken`/`refreshToken` from the login (and refresh) response and hold them in state.
3. **`authHeaders()` in `web/src/App.tsx`** — return `{ Authorization: \`Bearer ${accessToken}\` }`, which **Call /me (Bearer)** sends.

Do those, then log in → **Call /me (Bearer)** (watch the `Authorization` header carry your identity) → **Refresh** to rotate the pair. Before you implement `authHeaders()`, `/me` returns **401** — that's the teaching moment: a logged-in SPA that forgets the header is not authenticated as far as the server is concerned.

Commit: `git commit -am "feat: jwt access + refresh rotation + web client (module 3)"`

---

## Weaknesses (why this isn't enough)

- **Access tokens can't be revoked mid-life.** If one is stolen, it's valid until it expires. You mitigate with *short* lifetimes and refresh rotation, but you can't instantly kill an access token without reintroducing server-side state (a denylist) — which partly defeats the point.
- **Token storage in the browser is dangerous.** Put a JWT in `localStorage` and any XSS steals it. Put it in an `HttpOnly` cookie and you're back to CSRF concerns. There's no free lunch; choose deliberately.
- **The secret is everything.** Leak `JWT_ACCESS_SECRET` and an attacker can forge tokens for *anyone*. Production systems prefer **asymmetric** signing (RS256/ES256) so verifiers only hold a public key — exactly what social providers (Module 6) and Cognito (the Module 8 capstone) do.
- **Still single-factor.** A stolen password still yields tokens. → **Module 4**.
- **You still run the whole login/credential system.** You're minting and validating everything yourself. The endgame of this course is to hand identity to a dedicated provider. First we add a second factor, then we learn the protocol that makes delegation possible.

Next → **[Module 4: Multi-Factor Auth (TOTP)](04-Multi-Factor-Auth-TOTP)**
