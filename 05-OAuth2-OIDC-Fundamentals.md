# Module 5 — OAuth 2.0 & OIDC Fundamentals

> This module is the conceptual pivot of the bootcamp. It's lighter on new endpoints and heavier on understanding, plus one small reusable helper. Modules 6 and 7 put it to work with real providers.

## The Problem

Through Module 4 *you* are the identity system: you store passwords, run MFA, own the whole blast radius. Two things you still can't do safely:

1. **Let a user log in with an account they already have** (Google, Facebook, a corporate directory) — without you ever seeing their password.
2. **Let a third-party app act on a user's behalf** (e.g. "allow this app to read your calendar") — without handing over the password.

The dangerous old way was to ask users for their Google password and log in *as* them. That's a catastrophe: full access, no scoping, no revocation. **OAuth 2.0** exists to solve exactly this — **delegated authorization without password sharing**.

But OAuth 2.0 is about *authorization* (access to resources), not strictly about *proving who someone is*. **OpenID Connect (OIDC)** is a thin identity layer on top of OAuth 2.0 that adds a standardized **ID token** answering "who is this user?" Together they're what "Sign in with Google" actually uses.

---

## The four roles

| Role | Who it is in "Sign in with Google" |
|------|-----------------------------------|
| **Resource Owner** | The user |
| **Client** | Your app |
| **Authorization Server** | Google's OAuth/OIDC server (the IdP) |
| **Resource Server** | The API holding protected data (e.g. Google's userinfo, or your own API) |

## Two tokens, two jobs (OIDC)

- **Access token** — *authorization*. "The bearer may call these APIs with these scopes." Opaque or JWT; you send it to resource servers. **Do not** use it to identify the user.
- **ID token** — *authentication*. A JWT with claims about the user (`sub`, `email`, `name`, `iss`, `aud`, `exp`). **This** is what tells your app who logged in. Always validate it.

## The OAuth 2.0 flows (grant types)

OAuth 2.0 isn't one flow — it's a family of **grant types**, each designed for a different kind of client. Picking the right one is most of the battle. Here's the complete picture:

| Grant type | Who it's for | User present? | Covered in |
|------------|--------------|---------------|------------|
| **Authorization Code + PKCE** | Web apps, SPAs, mobile — anything with a user in a browser | Yes | [Module 5a](05a-Authorization-Code) (build it), then [6](06-Social-Login-Google-Facebook), [capstone 8](08-Cognito-Capstone) |
| **Client Credentials** | Machine-to-machine: a service calling an API as *itself* (no user) | No | [Module 5b](05b-Client-Credentials) |
| **Device Authorization** | Input-constrained devices: TVs, CLIs, IoT (no browser/keyboard) | Yes (on a second device) | [Module 5c](05c-Device-Flow) |
| **Refresh Token** | Any client renewing an access token without re-login | No (background) | [Module 3](03-Token-Based-Auth-JWT) |
| **Implicit** *(deprecated)* | Old SPAs before PKCE existed | Yes | Below — do not use |
| **Resource Owner Password Credentials (ROPC)** *(deprecated)* | Legacy first-party apps | Yes | Below — do not use |

### A decision guide

- **A user logs in through a browser?** → Authorization Code + PKCE. Always. (This is Google/Facebook/Cognito in Modules 6–7.)
- **One service talks to another, no human involved?** → Client Credentials (Module 5b).
- **The device can't show a browser or take typing** (smart TV, CLI tool)? → Device Authorization (Module 5c).
- **You have a valid refresh token and the access token expired?** → Refresh Token grant (Module 3).
- **Anything else / "just take the password"?** → Stop. That's ROPC, and it's deprecated.

### The two deprecated flows (know them, never build them)

- **Implicit** (`response_type=token`): returned the access token *directly in the redirect URL fragment*, skipping the code exchange. Created before PKCE, to work around SPAs not having a backend. Tokens leaked via browser history, referrer headers, and logs. **PKCE made it obsolete**; OAuth 2.1 removes it. Use Authorization Code + PKCE instead.
- **Resource Owner Password Credentials (ROPC)** (`grant_type=password`): the app collects the user's username/password and sends them to the token endpoint. This is *exactly the password-sharing OAuth was invented to eliminate* — it defeats the entire point, blocks MFA/federation, and trains users to type their password into non-IdP screens. OAuth 2.1 removes it too.

> **OAuth 2.1** (the consolidation of OAuth 2.0 best practices) makes PKCE mandatory for Authorization Code and **drops Implicit and ROPC entirely**. This bootcamp teaches the 2.1-aligned set: Authorization Code + PKCE, Client Credentials, Device, and Refresh.

---

## The flow you'll use most: Authorization Code + PKCE

This is the current best-practice flow for web apps and SPAs/mobile. Steps:

1. Your app builds an **authorize URL** to the IdP with: `client_id`, `redirect_uri`, `response_type=code`, `scope` (e.g. `openid email profile`), a random **`state`** (CSRF defense), and a **PKCE** `code_challenge`.
2. Browser goes to the IdP. The user authenticates *there* (the IdP owns passwords/MFA, not you).
3. IdP redirects back to your `redirect_uri` with a short-lived **`code`** and the same `state`.
4. Your **server** exchanges that `code` (plus the PKCE `code_verifier`) at the IdP's **token endpoint** for tokens.
5. You **validate the ID token** and log the user into *your* app (issue your own session/JWT from Modules 2/3).

```mermaid
sequenceDiagram
    actor U as User (Resource Owner)
    participant B as Browser
    participant App as Your App (Client)
    participant IdP as Authorization Server (IdP)

    App->>App: make state + PKCE (verifier kept, challenge sent)
    App-->>B: redirect to authorize URL<br/>(client_id, redirect_uri, scope, state, code_challenge)
    B->>IdP: GET /authorize
    IdP->>U: login + consent (IdP owns passwords/MFA)
    U->>IdP: authenticate
    IdP-->>B: redirect to redirect_uri?code=..&state=..
    B->>App: GET /callback?code&state
    App->>App: verify state matches
    App->>IdP: POST /token (code + code_verifier + client creds)
    IdP->>IdP: check code + PKCE (SHA256(verifier)==challenge)
    IdP-->>App: id_token + access_token
    App->>App: validate id_token, then issue YOUR session/JWT
    App-->>B: logged in
```

**Why `state`?** It ties the callback to the request you initiated — without it, an attacker can splice in their own code (CSRF / login-CSRF).

**Why PKCE?** The `code` could be intercepted (especially on mobile/SPA). PKCE binds the code to a secret (`code_verifier`) only your client knows. You send a hashed `code_challenge` up front; you prove possession of the `code_verifier` at exchange time. An intercepted code is useless without it.

> **Never** use the *Implicit* flow (`response_type=token`) — it's deprecated. **Never** use the *Resource Owner Password Credentials* grant for third parties — it reintroduces password sharing. Authorization Code + PKCE is the answer.

---

## Build: a reusable PKCE + state helper

> **Where to work:** exercise folder [`exercises/05-oauth-fundamentals/`](_starter-code). This one has no server — just the reusable helpers below, which Modules 6 and 7 copy in and use. After you implement them, run `npm start` to execute the built-in smoke check in `src/index.ts`.

You'll use this in Modules 6 and 7. Open `src/modules/oauth/pkce.ts`:

```ts
import { createHash, randomBytes } from "crypto";

function base64url(input: Buffer): string {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** A random, URL-safe value for the `state` parameter (CSRF protection). */
export function createState(): string {
  // TODO(you): return base64url(randomBytes(32))
  void base64url; void randomBytes;
  throw new Error("not implemented");
}

/**
 * PKCE pair. The `verifier` is a high-entropy secret kept by the client;
 * the `challenge` = BASE64URL(SHA256(verifier)) is sent in the authorize URL.
 */
export function createPkcePair(): { verifier: string; challenge: string } {
  // TODO(you):
  // const verifier = base64url(randomBytes(32));
  // const challenge = base64url(createHash("sha256").update(verifier).digest());
  // return { verifier, challenge };
  void createHash;
  throw new Error("not implemented");
}
```

Because we have no browser session store here, keep the short-lived `state` → `{ verifier, nonce }` mapping in memory during the flow. Create `src/modules/oauth/flowStore.ts`:

```ts
interface FlowData {
  verifier: string;
  createdAt: number;
}

const flows = new Map<string, FlowData>();
const TEN_MINUTES = 10 * 60 * 1000;

export function rememberFlow(state: string, verifier: string): void {
  // TODO(you): flows.set(state, { verifier, createdAt: Date.now() })
  void state; void verifier; void flows;
}

/** One-time consume: returns the verifier and deletes the entry. */
export function consumeFlow(state: string): string | undefined {
  // TODO(you):
  // const data = flows.get(state);
  // flows.delete(state);
  // if (!data || Date.now() - data.createdAt > TEN_MINUTES) return undefined;
  // return data.verifier;
  void state; void TEN_MINUTES;
  return undefined;
}
```

There are no routes here — Module 6 copies these helpers in and wires them into real Google/Facebook flows.

---

## Verify (understanding check)

You should now be able to answer, without notes:

- Which token identifies the user, and which authorizes API calls?
- What attack does `state` prevent? What attack does PKCE prevent?
- Why does the **server** (not the browser) do the code-for-token exchange when a client secret is involved?
- What's the difference between OAuth 2.0 and OIDC?

Optionally, unit-test the helpers: the same `verifier` must always produce the same `challenge`, and two `createState()` calls must differ.

> **No web client here.** Unlike the other modules, this exercise has no server and no `web/` folder — it's just the reusable helpers. The React clients return in Module 6, where these helpers power the real social-login redirects.

Commit: `git commit -am "feat: OAuth2/OIDC PKCE + state helpers (module 5)"`

---

## Weaknesses / caveats to carry forward

- **Redirect URI must be exact-matched** at the IdP. Loose matching (`localhost` wildcards, open redirects) is a classic OAuth vulnerability.
- **You must validate the ID token**: signature via the IdP's **JWKS**, plus `iss`, `aud`, `exp`, and `nonce`. Skipping this = accepting forged identities. (NextAuth does this for you in the Module 8 Cognito capstone.)
- **Scope creep**: request the *minimum* scopes. More scope = more damage if tokens leak.
- **You're trusting the IdP.** Account takeover at Google/Facebook becomes account takeover in your app. And **email is not a stable identifier** — always key federated identities off the provider's `sub`, not the email (which can change or be unverified). This directly shapes Module 6's account-linking logic.

Next → **[Module 5a: Authorization Code + PKCE (build both sides)](05a-Authorization-Code)**

> The flow modules follow the survey: **5a** builds the primary Authorization Code + PKCE flow end to end; **5b** and **5c** cover the two non-browser flows (service-to-service and input-constrained devices). If you only care about user login, do 5a then jump to **[Module 6: Social Login](06-Social-Login-Google-Facebook)** and return to 5b/5c later.
