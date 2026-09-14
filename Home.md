# Authentication & Authorization Bootcamp

A hands-on, build-it-yourself course that takes you from "what even is a password hash" all the way to enterprise **SSO** and **social login**. You write the code. We give you the boilerplate, the problem to solve, and an honest breakdown of why each approach is not good enough — which is exactly why the next module exists.

> **Language:** TypeScript — Node.js on the server, React (Vite) for the web client.
> **Identity Provider:** AWS Cognito.
> **Social providers:** Google and Facebook.
> **You will build:** one self-contained project per module, committed to *your own* GitHub repo. Each exercise lives in its own folder — nothing gets overwritten.

---

## Who this is for

Developers who can write some JavaScript/TypeScript and run a terminal, but have never implemented auth from scratch. No security background required. By the end you will understand not just *how* to wire up auth, but *why* the industry landed on the patterns it uses.

## How this bootcamp works

Every module follows the same rhythm:

1. **The Problem** — the concrete thing we cannot do yet, described before any code.
2. **What you'll build** — the scope of this module.
3. **Boilerplate** — code with `// TODO(you):` markers. You fill in the implementation.
4. **Verify** — how to prove it works, **two ways**: with `curl` (raw HTTP) and with a small **React web client** (forms & buttons) that ships in each exercise.
5. **Weaknesses** — an honest list of what is still broken or dangerous. This motivates the next module.

You are expected to *type the code yourself* and get it running. Reading is not learning here. Each exercise is a self-contained project with an API server (`src/`) and a React client (`web/`).

## Ground rules

- **Never** paste real secrets into the code. Use a `.env` file (we give you `.env.example`).
- Commit after every module with a clear message. Your git history *is* your progress report.
- When something breaks, read the error before searching. Auth errors are usually precise.

---

## Curriculum

| # | Module | You'll learn to | Key risk it exposes |
|---|--------|-----------------|---------------------|
| 0 | [Getting Started](00-Getting-Started) | Set up Node/TS, scaffold the project, **create your GitHub repo** | — |
| 1 | [Password Authentication](01-Password-Authentication) | Register/login, hash passwords with a real KDF | Storing/verifying credentials |
| 1b | [HTTP Basic Authentication](01b-Basic-Authentication) | Send credentials via `Authorization: Basic base64(user:pass)` | Encoding ≠ hashing; creds on every request |
| 1c | [HTTP Digest Authentication](01c-Digest-Authentication) | Challenge/response so the password is never sent | MD5; weak credential storage; obsolete |
| 2 | [Session-Based Auth](02-Session-Based-Auth) | Cookies, server-side sessions, logout, CSRF | Statefulness & cross-site attacks |
| 3 | [Token-Based Auth (JWT + Refresh)](03-Token-Based-Auth-JWT) | Stateless access tokens, refresh rotation | Revocation & token theft |
| 4 | [Multi-Factor Auth (TOTP)](04-Multi-Factor-Auth-TOTP) | Enroll & verify authenticator apps | Phishing & shared secrets |
| 5 | [OAuth 2.0 & OIDC Fundamentals](05-OAuth2-OIDC-Fundamentals) | The roles, all six flows, PKCE, ID vs access tokens | Delegation without password sharing |
| 5a | [Authorization Code + PKCE](05a-Authorization-Code) | Build both sides: authorization server + client | Code interception; redirect matching |
| 5b | [Client Credentials (M2M)](05b-Client-Credentials) | Service-to-service tokens, scopes | Secret storage; no user context |
| 5c | [Device Authorization Flow](05c-Device-Flow) | Login on TVs/CLIs via a second device | `user_code` phishing; polling |
| 6 | [Social Login (Google & Facebook)](06-Social-Login-Google-Facebook) | Authorization Code + PKCE with real providers | Account linking & provider trust |
| 7 | [Authorization (RBAC)](07-Authorization-RBAC) | Roles, permissions, protecting resources | AuthN ≠ AuthZ |
| **8** | **[Capstone: Cognito + Next.js + NextAuth + DynamoDB](08-Cognito-Capstone)** | Ship it for real: Hosted UI, multiple relying parties, groups→roles | Config as attack surface; vendor lock-in |

**Modules 1–7 are the concepts** — you build each auth mechanism by hand to understand it. **Module 8 is the capstone** — you assemble a production-shaped app on AWS Cognito, letting the platform do the heavy lifting now that you know what it's doing.

---

## Prerequisites checklist

- [ ] Node.js 20+ and npm installed (`node -v`)
- [ ] A GitHub account
- [ ] A code editor (VS Code / Kiro)
- [ ] (Later modules) An AWS account for Cognito, Google Cloud + Facebook Developer accounts for social login

Start here → **[Getting Started](00-Getting-Started)**
