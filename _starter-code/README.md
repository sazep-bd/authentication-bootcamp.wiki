# Auth Bootcamp — Starter Code

This is the starter code for the [Authentication & Authorization Bootcamp](../Home).
Each exercise lives in its **own self-contained folder** under `exercises/`.
Nothing is shared or overwritten between exercises — you can open, run, and grade
any one of them independently.

Copy the whole `exercises/` folder into your own GitHub repo (see
[Module 0: Getting Started](../00-Getting-Started)) and complete them in order.

## Layout

```
exercises/
├─ 01-password/            # Module 1
├─ 01b-basic-auth/         # Module 1b
├─ 01c-digest-auth/        # Module 1c
├─ 02-session/             # Module 2
├─ 03-jwt/                 # Module 3
├─ 04-mfa/                 # Module 4
├─ 05-oauth-fundamentals/  # Module 5 (helpers only, no server)
├─ 05a-authorization-code/ # Module 5a (auth server + client)
├─ 05b-client-credentials/ # Module 5b (machine-to-machine)
├─ 05c-device-flow/        # Module 5c (RFC 8628)
├─ 06-social-login/        # Module 6 (Google + Facebook)
├─ 07-authorization/       # Module 7 (RBAC)
└─ 08-cognito-app/         # Module 8 — CAPSTONE (Next.js + NextAuth + Cognito + DynamoDB)
```

Modules 1–7 (the **concepts**) each follow the same shape: an **API server**
(`src/`) plus a **React web client** (`web/`). **Module 8** is the **capstone** and
is different — a full **Next.js** app (`08-cognito-app/`) with `app/`, `auth.ts`,
and `middleware.ts` instead of `src/index.ts`. The layout below describes the
concept modules; see [Module 8](../08-Cognito-Capstone) for the capstone.

A concept exercise folder is a complete mini-project — an **API server** (`src/`)
and a **React web client** (`web/`):

```
NN-name/
├─ package.json            # API deps (only what THIS exercise needs)
├─ tsconfig.json
├─ .env.example
├─ .gitignore
├─ src/                    # the API server
│  ├─ index.ts             # entry — already mounts this exercise's routers
│  ├─ config.ts            # typed env access (shared core, copied in)
│  ├─ store.ts             # in-memory store (shared core, copied in)
│  ├─ http.ts              # asyncHandler + AuthedRequest (shared core)
│  └─ modules/             # this exercise's module(s) + any it builds on
└─ web/                    # Vite + React + TypeScript client
   ├─ package.json
   ├─ vite.config.ts       # dev proxy: /auth,/authz,/health -> :3000
   ├─ index.html
   └─ src/
      ├─ main.tsx
      ├─ App.tsx           # the forms & buttons for this module
      ├─ api.ts            # shared fetch wrapper (one TODO to fill in)
      ├─ ui.tsx            # response panel
      └─ styles.css
```

> **Exercise `05-oauth-fundamentals` has no `web/`** — it's helper code only,
> with no server to talk to.

## Two ways to interact: curl and the web client

Every module can be driven two ways, and the wiki shows both:

- **curl** — see the raw HTTP requests and responses. Best for understanding
  headers, status codes, and tokens.
- **React web client** (`web/`) — forms and buttons in the browser. Best for
  feeling the end-to-end flow (cookies, redirects, QR codes).

The client runs on <http://localhost:5173> and proxies API calls to the server
on <http://localhost:3000>, so CORS "just works" in development.

**The web client is a real exercise, not just a demo.** You implement the
client half of authentication, which mirrors the server half:

- `web/src/api.ts` — the shared `fetch` wrapper (all clients).
- **Cookie auth (Module 2):** set `credentials: "include"` so the browser
  sends the session cookie.
- **Token auth (Modules 3, 4, 8):** store the tokens from the login response
  and attach `Authorization: Bearer <token>` on every protected request
  (an `authHeaders()` helper marked `// TODO(you):` in each `App.tsx`).

Each of these is marked with `// TODO(you):` in the client source. Skipping the
client-side auth is the classic reason a "logged-in" app still gets 401s.

## No overriding — each exercise carries its dependencies forward

Later exercises reuse earlier building blocks by **copying them in**, not by
editing a shared codebase. For example `04-mfa` ships its own copy of the
`password` and `jwt` modules alongside the new `mfa` module. So finishing one
exercise never changes another, and each folder always compiles on its own.

| Exercise | New module | Carried-forward modules |
|----------|-----------|-------------------------|
| 01-password | `password` | — |
| 01b-basic-auth | `basic` | `password` |
| 01c-digest-auth | `digest` | — (self-contained; stores its own HA1) |
| 02-session | `session` | `password` |
| 03-jwt | `jwt` | `password` |
| 04-mfa | `mfa` | `password`, `jwt` |
| 05-oauth-fundamentals | `oauth` | — |
| 05a-authorization-code | `authserver`, `client`, `oauth` | — (self-contained; both sides) |
| 05b-client-credentials | `clientcreds` | — (self-contained; no users) |
| 05c-device-flow | `device` | — (self-contained; no users) |
| 06-social-login | `social` | `password`, `jwt`, `oauth` |
| 07-authorization | `authz` | `password`, `jwt` |
| 08-cognito-app | *(Next.js capstone)* | — (standalone app; see its own README/module) |

## Working an exercise

Run the API and the web client in two terminals:

```bash
# terminal 1 — the API
cd exercises/03-jwt
npm install
cp .env.example .env       # fill in values as the module requires
npm run dev                # ts-node-dev on http://localhost:3000

# terminal 2 — the web client
cd exercises/03-jwt/web
npm install
npm run dev                # Vite on http://localhost:5173
```

Other useful API scripts: `npm run typecheck` (tsc --noEmit) and `npm run build`.
The client has the same `typecheck` / `build` scripts.

Each exercise's API listens on port 3000, so run **one exercise's API at a time**
(or set `PORT` in its `.env`).

Exercise `05-oauth-fundamentals` has no server or client; run its smoke check with
`npm start` after you implement the helpers.

## How the boilerplate works

Every module ships as a compiling stub: the function shapes and wiring are done,
and each spot you must implement is marked with `// TODO(you):` plus a hint.
The stubs `throw new Error("not implemented")` (or return a `501`) until you
fill them in — so the project always typechecks, and you always know what's left.

> The `void x;` lines in the stubs exist only to keep TypeScript's strict
> unused-variable checks happy before you write the real code. Delete them as
> you implement each function.
