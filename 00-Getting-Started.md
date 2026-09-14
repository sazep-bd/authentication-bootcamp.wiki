# Module 0 — Getting Started

Before any auth, we set up the workshop: your tools, your project, and — importantly — **your own GitHub repository** where every module gets committed. Your git history becomes proof of the journey.

---

## 0.1 Install the toolchain

You need:

- **Node.js 20+** — check with `node -v`. If missing, install from [nodejs.org](https://nodejs.org) or via `nvm`.
- **Git** — check with `git --version`.
- **A code editor** — VS Code or Kiro.

## 0.2 Create your GitHub repo

We do this *first* so your very first commit is the empty scaffold. You will push after every module.

1. Go to [github.com/new](https://github.com/new).
2. Name it `auth-bootcamp` (or anything you like).
3. Keep it **private** while you learn. You can make it public later.
4. **Do not** initialize with a README (we'll create files locally).
5. Create the repo, then copy the SSH or HTTPS URL.

On your machine:

```bash
mkdir auth-bootcamp && cd auth-bootcamp
git init
git branch -M main
git remote add origin git@github.com:<your-username>/auth-bootcamp.git
```

> **Tip:** If `git@github.com` fails, use the HTTPS URL instead:
> `https://github.com/<your-username>/auth-bootcamp.git`

## 0.3 Grab the starter code

This bootcamp ships starter code in the wiki repo under [`_starter-code/exercises/`](_starter-code). **Each module is its own self-contained folder** — nothing is shared or overwritten between them, so every exercise runs and is graded independently. Copy the whole `exercises/` folder into your `auth-bootcamp/` project:

```
auth-bootcamp/
└─ exercises/
   ├─ 01-password/            # Module 1
   ├─ 01b-basic-auth/         # Module 1b
   ├─ 01c-digest-auth/        # Module 1c
   ├─ 02-session/             # Module 2
   ├─ 03-jwt/                 # Module 3
   ├─ 04-mfa/                 # Module 4
   ├─ 05-oauth-fundamentals/  # Module 5 (helpers only)
   ├─ 05a-authorization-code/ # Module 5a
   ├─ 05b-client-credentials/ # Module 5b
   ├─ 05c-device-flow/        # Module 5c
   ├─ 06-social-login/        # Module 6
   ├─ 07-authorization/       # Module 7 (RBAC)
   └─ 08-cognito-app/         # Module 8 — CAPSTONE (Next.js app, different shape)
```

> **Modules 1–7 are the concepts** (Express + a React `web/` client each). **Module 8 is the capstone**, a full **Next.js** app (App Router) using NextAuth + Cognito + DynamoDB — so its folder looks different (no `src/index.ts`; it has `app/`, `auth.ts`, `middleware.ts`). See [Module 8](08-Cognito-Capstone) for its setup.

Each folder is a complete mini-project with its own `package.json`, `tsconfig.json`, `.env.example`, and `src/` (entry point, a shared in-memory `store.ts`, `config.ts`, `http.ts`, and the module code):

```
NN-name/
├─ package.json      # API deps (only what THIS exercise needs)
├─ tsconfig.json
├─ .env.example
├─ src/              # the API server
│  ├─ index.ts       # entry — already mounts this exercise's routers
│  ├─ config.ts      # typed env access
│  ├─ store.ts       # in-memory store (no DB needed)
│  ├─ http.ts        # shared HTTP helpers
│  └─ modules/       # this module + any earlier ones it builds on
└─ web/              # Vite + React + TypeScript client (forms & buttons)
```

Every module can be driven **two ways**, and each module page shows both:

- **curl** — see the raw HTTP (headers, status codes, tokens).
- **React web client** (in `web/`) — forms and buttons in the browser.

(Exercise `05-oauth-fundamentals` is helper-only, so it has no `web/`.)

Why an in-memory store? So you spend your energy on *authentication*, not on wiring a database. Every function you'd expect on a real repository (`findUserByEmail`, `createSession`, `saveRefreshToken`, …) already exists in `store.ts`.

**No overriding:** later exercises reuse earlier building blocks by *copying them in*, not by editing a shared codebase. For example `04-mfa` ships its own copy of the `password` and `jwt` modules next to the new `mfa` module — so finishing one exercise never changes another.

## 0.4 Install and boot the first exercise

Use **two terminals** — one for the API, one for the web client:

```bash
# terminal 1 — the API
cd exercises/01-password
npm install
cp .env.example .env      # then edit values as each module requires
npm run dev               # http://localhost:3000

# terminal 2 — the web client
cd exercises/01-password/web
npm install
npm run dev               # http://localhost:5173
```

Visit <http://localhost:3000/health> — you should see:

```json
{ "status": "ok", "env": "development" }
```

Then open <http://localhost:5173> for the browser UI. The client proxies API
calls to the server, so cookies and CORS work without extra setup. Each exercise's
API runs on port 3000, so run **one exercise's API at a time** (or set `PORT` in `.env`).

## 0.5 First commit

```bash
git add .
git commit -m "chore: scaffold auth bootcamp project"
git push -u origin main
```

> **Never commit `.env`.** The provided `.gitignore` already excludes it. Confirm with `git status` that `.env` is *not* listed.

## 0.6 How you'll work each module

A suggested loop that keeps your history clean. Because each module is its own folder, your changes stay scoped to that folder:

```bash
git checkout -b module-1-passwords
cd exercises/01-password
npm install
# ...fill in the TODOs...
npm run typecheck
cd ../..
git add exercises/01-password
git commit -m "feat: password auth (module 1)"
git push -u origin module-1-passwords
# optionally open a Pull Request into main and merge it
```

Working on a branch per module (and merging via PR) mirrors real team workflow and gives you a reviewable record of each step.

---

## What you have now

- Eight self-contained exercise folders, each a runnable TypeScript/Express project.
- A typed config layer and an in-memory store copied into each.
- Your own GitHub repo with the scaffold committed.

Nothing authenticates anyone yet. Anyone can call any endpoint. That's the problem we start solving next.

Next → **[Module 1: Password Authentication](01-Password-Authentication)**
