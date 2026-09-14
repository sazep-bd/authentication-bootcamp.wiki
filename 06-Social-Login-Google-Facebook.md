# Module 6 — Social Login (Google & Facebook)

## The Problem

Users hate creating yet another password, and you hate storing them. Module 5 gave us the protocol and its flows (and Modules 5b/5c covered the non-browser ones). Now we return to the main event — the **Authorization Code + PKCE** flow with a user in a browser — and apply it to two real providers so a user can click **"Continue with Google"** or **"Continue with Facebook"** and land in your app authenticated, with you never touching their password.

The concrete work: implement the **Authorization Code + PKCE** flow against each provider's real endpoints, then **link the federated identity to a local user** and issue your *own* session/JWT (Modules 2/3). The provider authenticates; your app still owns the local account and authorization.

> Google is a full **OIDC** provider (you get an ID token). Facebook is **OAuth 2.0** — you get an access token and call the Graph API for the profile. This contrast is the lesson: OIDC standardizes identity; plain OAuth 2.0 does not, so you fetch it provider-specifically.

---

## Provider setup (do this first)

**Google** ([console.cloud.google.com](https://console.cloud.google.com)):
1. Create a project → **APIs & Services → Credentials → Create OAuth client ID → Web application**.
2. Authorized redirect URI: `http://localhost:3000/auth/google/callback`.
3. Copy the client ID/secret into `.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).

**Facebook** ([developers.facebook.com](https://developers.facebook.com)):
1. Create an app → add **Facebook Login** → Settings.
2. Valid OAuth Redirect URI: `http://localhost:3000/auth/facebook/callback`.
3. Copy the app ID/secret into `.env` (`FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`).

Never commit `.env`.

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant App as Your App
    participant P as Google / Facebook

    U->>B: click "Continue with Google"
    B->>App: GET /auth/google/start
    App->>App: make state + PKCE
    App-->>B: redirect to provider authorize URL
    B->>P: authorize (user logs in at Google/Facebook)
    P-->>B: redirect to /auth/google/callback?code&state
    B->>App: GET /auth/google/callback
    App->>App: verify state
    App->>P: POST token endpoint (code + code_verifier)
    P-->>App: id_token / access_token
    App->>P: GET userinfo (sub, email)
    App->>App: upsert local user keyed on provider + sub
    App->>App: issue YOUR session/JWT (Modules 2/3)
    App-->>B: logged in
```

## What you'll build

- `GET /auth/google/start` and `/auth/facebook/start` → build the authorize URL (with `state` + PKCE) and redirect.
- `GET /auth/google/callback` and `/auth/facebook/callback` → validate `state`, exchange `code` for tokens, fetch the profile, **link or create** a local user, issue your session/JWT.
- A shared `upsertFederatedUser` that keys off `provider + providerUserId` (the `sub`), *not* email.

Node 20+ has global `fetch`, so no HTTP client dependency is needed.

---

## Boilerplate

> **Where to work:** exercise folder [`exercises/06-social-login/`](_starter-code) (includes the `password`, `jwt`, and `oauth` helper modules). Paths are relative to that folder; `src/index.ts` mounts the routers for you.

Shared linking logic — `src/modules/social/link.ts`:

```ts
import { store, User } from "../../store";

/**
 * Find-or-create a local user for a federated identity.
 * IMPORTANT: match on (provider, providerUserId), NOT email.
 */
export function upsertFederatedUser(input: {
  provider: string;        // "google" | "facebook"
  providerUserId: string;  // the provider's stable `sub`/id
  email?: string;
}): User {
  // TODO(you):
  // 1. const existing = store.findUserByFederated(provider, providerUserId)
  //    -> if found, return it
  // 2. (optional) if input.email, try store.findUserByEmail to LINK to an
  //    existing local account -> set user.federated[provider] = providerUserId,
  //    store.updateUser(user), return it
  // 3. otherwise create a new user:
  //    store.createUser({ email: input.email ?? `${provider}:${providerUserId}`,
  //                       federated: { [provider]: providerUserId } })
  void store;
  throw new Error("not implemented");
}
```

Google — `src/modules/social/google.ts`:

```ts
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

googleRouter.get("/start", (req, res) => {
  const state = createState();
  const { verifier, challenge } = createPkcePair();
  rememberFlow(state, verifier);
  // TODO(you): build the authorize URL with URLSearchParams:
  //   client_id, redirect_uri (config.google.redirectUri), response_type=code,
  //   scope="openid email profile", state,
  //   code_challenge=challenge, code_challenge_method="S256"
  // then res.redirect(`${AUTH_URL}?${params}`)
  void challenge; void AUTH_URL;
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
    void code; void TOKEN_URL; void USERINFO_URL; void upsertFederatedUser;
    res.status(501).json({ error: "not implemented" });
  })
);
```

Facebook — `src/modules/social/facebook.ts`:

```ts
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

facebookRouter.get("/start", (req, res) => {
  const state = createState();
  rememberFlow(state, ""); // Facebook classic OAuth: PKCE optional; state still required
  // TODO(you): build authorize URL with client_id, redirect_uri, state,
  //   scope="email public_profile", response_type=code; then redirect.
  void AUTH_URL;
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
    void code; void TOKEN_URL; void PROFILE_URL; void upsertFederatedUser;
    res.status(501).json({ error: "not implemented" });
  })
);
```

Both routers are already mounted for you in `src/index.ts`:

```ts
import { googleRouter } from "./modules/social/google";
import { facebookRouter } from "./modules/social/facebook";
app.use("/auth/google", googleRouter);
app.use("/auth/facebook", facebookRouter);
```

---

## Verify

1. `npm run dev`, open <http://localhost:3000/auth/google/start> in a browser.
2. Complete Google's consent screen → you're redirected to `/auth/google/callback` → your app issues its own session/JWT.
3. Repeat for `http://localhost:3000/auth/facebook/start`.
4. Log in with Google, then log in again — the **second time must reuse the same local user** (matched by `sub`), not create a duplicate.

### Try it in the browser (React client)

Social login is inherently a browser experience — the `web/` client gives you the real **Continue with Google** / **Continue with Facebook** buttons.

```bash
# terminal 1 — the API
npm run dev
# terminal 2 — the web client
cd web && npm install && npm run dev   # http://localhost:5173
```

Note the buttons use `window.location.href` (a full-page navigation), **not** `fetch` — the browser has to redirect out to the provider and back for OAuth to work. After consent you land on your callback and get logged in. (`web/src/api.ts` is still used for the **Check /health** button.)

Commit: `git commit -am "feat: social login with Google and Facebook + web client (module 6)"`

---

## Weaknesses (why this isn't enough)

- **Account-linking pitfalls.** Auto-linking by email lets an attacker with an *unverified* email at one provider hijack a local account. Only link on **verified** email, or require an explicit confirmation step.
- **You still validated identity loosely.** Calling `userinfo` with an access token is convenient but you should also **cryptographically validate the ID token** (signature via JWKS, `iss`, `aud`, `nonce`). You'll do that properly in the Module 8 capstone.
- **N providers = N integrations.** Google is OIDC, Facebook is bespoke OAuth, the next one differs again — each with its own quirks, token formats, and profile shapes. This doesn't scale, especially once you add enterprise SSO (SAML, corporate directories).
- **No central control.** Session policy, MFA enforcement, user directory, and audit are scattered. Enterprises need one place to manage all of it.
- The fix for all of the above: put a **single Identity Provider in front** that federates to Google/Facebook/SAML/etc. and speaks one clean OIDC protocol to your app. That's exactly what **AWS Cognito** does in the Module 8 capstone.

That leaves one last concept before we build the real thing: authenticating a user tells you *who* they are, but not *what they can do*.

Next → **[Module 7: Authorization (RBAC)](07-Authorization-RBAC)**
