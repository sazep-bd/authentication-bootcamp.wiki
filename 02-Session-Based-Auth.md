# Module 2 — Session-Based Authentication

## The Problem

In Module 1 a user can log in, and Modules 1b–1c showed the HTTP-native ways to authenticate a request — Basic (send the password) and Digest (prove it via challenge/response). Both re-authenticate on *every* call, and both tie you to the raw password. HTTP is **stateless**: the next request arrives with no memory of the last one, so something has to travel with it. Re-sending or re-proving the password each time is wasteful and fragile.

We need a way to say "this browser already proved who it is, keep letting it in" — without re-authenticating each time. That's a **session**.

The classic solution:

1. On login, the server creates a **session record** (random id → user id) and stores it server-side.
2. It sends the browser a **cookie** containing only the opaque session id.
3. The browser automatically returns that cookie on every subsequent request.
4. The server looks up the session id, finds the user, and treats the request as authenticated.

The secret never travels again; only a random handle does. Logout = delete the server-side record.

---

## What you'll build

- Convert Module 1's login into a session: set a `Secure`, `HttpOnly`, `SameSite` cookie.
- `GET /auth/session/me` — a protected route that returns the current user.
- `POST /auth/session/logout` — destroy the session.
- A `requireSession` middleware other modules can reuse.
- Awareness of **CSRF** and the cookie flags that mitigate it.

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant S as Server
    participant SS as Session store

    U->>B: email + password
    B->>S: POST /auth/session/login
    S->>S: verify password (Module 1)
    S->>SS: create session { id -> userId }
    S-->>B: 200 + Set-Cookie: sid=<id><br/>(HttpOnly, Secure, SameSite)

    Note over B: browser stores the cookie; JS cannot read it
    B->>S: GET /auth/session/me<br/>Cookie: sid=<id> (sent automatically)
    S->>SS: look up session by id
    SS-->>S: userId
    S-->>B: 200 { user }

    B->>S: POST /auth/session/logout
    S->>SS: delete session
    S-->>B: 200 + clear cookie
```

## Boilerplate

> **Where to work:** exercise folder [`exercises/02-session/`](_starter-code) (it already includes the `password` module from Module 1). Paths are relative to that folder; `src/index.ts` mounts the router for you.

Open `src/modules/session/service.ts`:

```ts
import { randomUUID } from "crypto";
import { store, Session } from "../../store";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export function createSession(userId: string): Session {
  // TODO(you): build a Session { id, userId, createdAt, expiresAt }
  // with a cryptographically-random id (randomUUID is fine here),
  // save it via store.createSession, and return it.
  void userId;
  void SESSION_TTL_MS;
  throw new Error("not implemented");
}

export function getSessionUser(sessionId: string | undefined) {
  // TODO(you):
  // 1. if no sessionId, return undefined
  // 2. look up the session via store.findSession
  // 3. if none (missing/expired), return undefined
  // 4. return the user via store.findUserById
  void sessionId;
  return undefined;
}

export function destroySession(sessionId: string | undefined): void {
  // TODO(you): if there is a sessionId, delete it via store.deleteSession
  void sessionId;
}
```

Create `src/modules/session/middleware.ts`:

```ts
import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { getSessionUser } from "./service";

export const SESSION_COOKIE = "sid";

export function requireSession(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const sessionId = req.cookies?.[SESSION_COOKIE];
  const user = getSessionUser(sessionId);
  // TODO(you):
  // - if no user, respond 401 { error: "Not authenticated" }
  // - otherwise set req.userId / req.userRoles and call next()
  void user;
  void req;
  void next;
  res.status(401).json({ error: "Not authenticated" });
}
```

Create `src/modules/session/routes.ts`:

```ts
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
    void email; void password; void createSession; void SESSION_COOKIE; void config;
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
```

The router is already mounted for you in `src/index.ts`:

```ts
import { sessionRouter } from "./modules/session/routes";
app.use("/auth/session", sessionRouter);
```

---

## Verify

Use a cookie jar so curl behaves like a browser:

```bash
# log in, save cookie
curl -c jar.txt -X POST http://localhost:3000/auth/session/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"correct horse battery"}'

# call protected route WITH the cookie -> 200 and your user
curl -b jar.txt http://localhost:3000/auth/session/me

# without the cookie -> 401
curl http://localhost:3000/auth/session/me

# logout, then /me is 401 again
curl -b jar.txt -X POST http://localhost:3000/auth/session/logout
```

Confirm in the login response headers that `Set-Cookie` includes `HttpOnly` and `SameSite=Lax`.

### Try it in the browser (React client)

The web client in `web/` shows why cookies are convenient: after **Log in**, the **Who am I?** button works with no token handling in your code — the browser attaches the session cookie automatically.

```bash
# terminal 1 — the API
npm run dev
# terminal 2 — the web client
cd web && npm install && npm run dev   # http://localhost:5173
```

The client-side auth here is *one flag*, not a header: in **`web/src/api.ts`** your `fetch` must set **`credentials: "include"`** so the browser attaches the session cookie on `/me` and `/logout`. That's the whole client-side job for cookie auth — contrast it with Module 3, where you build an `Authorization` header by hand. Then try **Log in → Who am I? → Log out**, and watch `/me` flip to 401 after logout. Tip: temporarily drop `credentials: "include"` and see every authenticated call fail — proof of what that flag does.

Commit: `git commit -am "feat: session-based auth + web client (module 2)"`

---

## Weaknesses (why this isn't enough)

- **CSRF (Cross-Site Request Forgery).** Because browsers send cookies *automatically*, a malicious site can trigger authenticated requests to your API. `SameSite=Lax/Strict` helps a lot, but for full protection you also need **anti-CSRF tokens** or to require a custom header. This is the price of cookie-based auth.
- **Server-side state.** Every session lives in server memory (or a shared session store like Redis). This is hard to scale horizontally and adds a lookup on every request. → **Module 3 (stateless JWT)** explores the opposite trade-off.
- **Sticky to one domain.** Cookies are scoped to your domain. They don't help a *separate* mobile app, a third-party API, or a different service that also needs to trust this login. → tokens and federation.
- **Session fixation / hijacking.** If an attacker steals the cookie (XSS, insecure transport), they *are* the user. `HttpOnly` + `Secure` + short TTL + rotation on privilege change are mandatory mitigations.
- **Still single-factor.** A stolen password still gets someone all the way in. → **Module 4**.

Next → **[Module 3: Token-Based Auth (JWT + Refresh)](03-Token-Based-Auth-JWT)**
