# Module 8 — Capstone: A Real App with Cognito, Next.js, NextAuth & DynamoDB

> Modules 1–7 taught you the **concepts** by building them by hand. This capstone shows how you'd actually **ship** them: let a managed identity platform (AWS Cognito) do the hard, security-critical work, and wire it into a real **Next.js** app with **NextAuth (Auth.js)** and a **DynamoDB** session store — across **multiple relying parties**.

## The Problem

You now understand password hashing, sessions, JWTs, MFA, the OAuth 2.0 flows, OIDC, and RBAC — because you built each one. In production you would **not** hand-roll all of that. Every piece is a place to get security wrong, and maintaining it is a burden. The professional move is to **delegate identity to a platform** and integrate cleanly.

This module ties it together. You'll stand up:

- **AWS Cognito** as the Identity Provider, with the **Hosted UI** handling both **sign-in and sign-up** (so your app owns no passwords, no MFA screens, no reset flows).
- A **Next.js** (App Router) web app using **NextAuth v5 / Auth.js** with the **Cognito provider** — this runs Authorization Code + PKCE (Module 5a) for you.
- **DynamoDB** as the NextAuth **adapter**, persisting users and sessions (Module 2's idea, at cloud scale).
- **Multiple relying parties** (RPs) — separate Cognito **app clients** — so you see that one IdP serves many apps.
- **Cognito groups → roles** so the RBAC from Module 7 works against real identity data.

### What is a "relying party"?

A **relying party** is any app that *relies on* the IdP to authenticate users — each is registered as a separate **app client** in the Cognito user pool, with its own client id/secret, callback URLs, and allowed flows. This capstone models three, mapping to flows you already know:

| Relying party | Cognito app client | Flow (module) | Who logs in |
|---------------|--------------------|---------------|-------------|
| **Web app** (this Next.js app) | confidential, Auth Code + PKCE | [5a](05a-Authorization-Code) / [6](06-Social-Login-Google-Facebook) | End users, via Hosted UI |
| **Admin** | same app client, gated by group | [7 RBAC](07-Authorization-RBAC) | Users in the `admins` group |
| **API (M2M)** | separate client, client credentials | [5b](05b-Client-Credentials) | A service, no user |

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant App as Next.js app (NextAuth)
    participant Cog as Cognito (Hosted UI + IdP)
    participant DB as DynamoDB

    U->>B: click "Sign in / Sign up"
    B->>App: signIn("cognito")
    App-->>B: redirect to Cognito Hosted UI (Auth Code + PKCE)
    U->>Cog: sign up or sign in (+ MFA, all managed by Cognito)
    Cog-->>B: redirect to /api/auth/callback/cognito?code&state
    B->>App: callback
    App->>Cog: exchange code -> id_token + access_token
    App->>App: validate tokens; map cognito:groups -> roles
    App->>DB: upsert user + create session (adapter)
    App-->>B: session cookie set -> logged in
    Note over App,DB: /dashboard needs a session · /admin needs the admins group
```

---

## Part 1 — Set up Cognito

In the AWS Console → **Cognito → Create user pool**:

1. **Sign-in options:** Email. Finish creating the pool; note the **User Pool ID** (`us-east-1_xxxx`).
2. **Hosted UI / domain:** set a Cognito domain like `your-prefix.auth.us-east-1.amazoncognito.com`. This hosts the sign-in **and** sign-up pages.
3. **Groups:** create a group named **`admins`** (Cognito → Groups). Add your test user to it later — this becomes the admin role.
4. **(Optional) MFA & social federation:** turn on MFA, and add Google/Facebook as federated IdPs. Notice you get both for free — no code from you. This is the payoff of Modules 4 and 6.

### Create the relying parties (app clients)

**RP #1 — the web app (confidential client):**
- App client with a **client secret**.
- Enable **Authorization code grant**, scopes `openid email profile`.
- **Allowed callback URL:** `http://localhost:3000/api/auth/callback/cognito`
- **Allowed sign-out URL:** `http://localhost:3000`
- Copy the client id/secret and the issuer `https://cognito-idp.<region>.amazonaws.com/<UserPoolId>` into `.env.local`.

**RP #2 — the M2M API client (client credentials):**
- First create a **Resource Server** (e.g. identifier `bootcamp-api`) with a custom scope `read` → full scope `bootcamp-api/read`.
- Create a second app client with a secret, enable the **Client credentials** grant, and grant it that custom scope.
- Copy its id/secret and scope into `.env.local` (`API_COGNITO_*`, `API_COGNITO_SCOPE`).

> The "admin" RP is not a separate Cognito client — it's the same web login, authorized by group membership. That's the Module 7 lesson: authentication is shared; authorization is per-app.

---

## Part 2 — The Next.js app

> **Where to work:** exercise folder [`exercises/08-cognito-app/`](_starter-code). It's a Next.js (App Router, TypeScript) project — a different shape from the earlier Express exercises. Run `npm install`, copy `.env.example` to `.env.local`, fill it in, then `npm run dev`.

The wiring is done; you fill in the security-relevant TODOs.

**`auth.ts`** — the NextAuth config (the center of it all):

```ts
export const { handlers, auth, signIn, signOut } = NextAuth({
  // TODO(you): persist users + sessions in DynamoDB
  adapter: DynamoDBAdapter(dynamo, { tableName: process.env.AUTH_DYNAMODB_TABLE }),

  providers: [
    // TODO(you): the web relying party
    Cognito({
      clientId: process.env.AUTH_COGNITO_ID!,
      clientSecret: process.env.AUTH_COGNITO_SECRET!,
      issuer: process.env.AUTH_COGNITO_ISSUER!,
    }),
  ],

  callbacks: {
    async jwt({ token, profile }) {
      // TODO(you): map Cognito groups -> roles (Module 7)
      const groups = (profile?.["cognito:groups"] as string[] | undefined) ?? [];
      token.roles = groups;
      token.isAdmin = groups.includes("admins");
      return token;
    },
    async session({ session, token }) {
      // TODO(you): expose roles on the session the UI reads
      (session.user as any).roles = token.roles ?? [];
      (session.user as any).isAdmin = Boolean(token.isAdmin);
      return session;
    },
  },
});
```

**`components/auth-buttons.tsx`** — Hosted UI sign-in/out via server actions:

```ts
await signIn("cognito", { redirectTo: "/dashboard" }); // -> Hosted UI
await signOut({ redirectTo: "/" });
```

**`middleware.ts`** — protect `/dashboard` and `/admin` (redirect anonymous users to sign-in).

**`app/admin/page.tsx`** — the RBAC gate: a signed-in non-admin must get a 403-style response; only the `admins` group passes.

**`app/api/reports/route.ts`** — the M2M relying party: exchange the API client's id/secret at Cognito's `/oauth2/token` for a `client_credentials` access token (Module 5b, now issued by Cognito).

---

## Verify

```bash
cd exercises/08-cognito-app
npm install
cp .env.example .env.local      # fill in your Cognito + DynamoDB values
npm run dev                     # http://localhost:3000
```

- **Sign up / sign in:** click the button → you're taken to the **Cognito Hosted UI**. Create an account (email verification handled by Cognito), then land back on `/dashboard`.
- **Session persistence:** the user + session rows appear in your DynamoDB table. Restart the app — you're still signed in (server-side session, Module 2 at scale).
- **RBAC:** visit `/admin`. As a normal user you get the 403 message; add your user to the `admins` group in Cognito, sign out/in, and you're allowed in.
- **M2M RP:** `curl http://localhost:3000/api/reports` — once configured, the route obtains a client-credentials token from Cognito (no user involved).

> **DynamoDB table:** the adapter needs a single table (default name `next-auth`) with a `pk`/`sk` composite key and a `GSI1` index. Create it per the [Auth.js DynamoDB adapter docs](https://authjs.dev/getting-started/adapters/dynamodb), or point at DynamoDB Local for offline dev.

Commit: `git commit -am "feat: Cognito + Next.js + NextAuth + DynamoDB capstone (module 8)"`

---

## How this maps back to the concepts

| You built by hand… | The platform now provides… |
|--------------------|-----------------------------|
| Password hashing (M1), Basic/Digest (M1b/1c) | Cognito stores & verifies credentials |
| Sessions (M2) | NextAuth + DynamoDB adapter |
| JWT/refresh (M3) | Cognito-issued tokens, NextAuth session |
| MFA/TOTP (M4) | Cognito MFA (toggle, no code) |
| OAuth flows + OIDC (M5/5a/5b/5c) | Cognito app clients per RP |
| Social login (M6) | Cognito social federation |
| RBAC (M7) | `cognito:groups` → roles in the session |

You didn't learn the concepts to reimplement them forever — you learned them so you can wire up a platform like this **and know exactly what it's doing under the hood** (and when it's wrong).

---

## Weaknesses / production notes

- **Secrets & config are the attack surface now.** Wrong callback URLs, over-broad app-client settings, a leaked client secret, or missing `aud`/`iss` checks undo the platform's guarantees. Store secrets in a manager; use IAM roles (not static keys) for DynamoDB in production.
- **Token/session lifetime.** Tune access-token TTL and session strategy; a group/role change won't take effect until the session/token refreshes.
- **Vendor lock-in.** You depend on Cognito's availability, quotas, and pricing. Sticking to standard OIDC (as NextAuth does) keeps migration feasible.
- **Least privilege per RP.** Each app client gets only the grants and scopes it needs. The M2M client should never be usable as a user login, and vice-versa.
- **Still validate on the server.** Middleware + server-component checks + per-action authorization (Module 7) — never trust the client. Hiding the admin link is not authorization.

---

## You made it

Concepts (Modules 1–7) → real, shippable app (Module 8). You can now build authentication *and* explain every layer of what a platform does for you — which is exactly what separates wiring up a login from understanding one.

Where to go next: **passkeys / WebAuthn** (phishing-resistant), **ABAC/ReBAC** for fine-grained authorization (OpenFGA / Zanzibar), infrastructure-as-code for the Cognito + DynamoDB setup (CDK/Terraform), and hardening (rate limiting, audit logging, secret rotation, security headers).

Back to **[Home](Home)**.
