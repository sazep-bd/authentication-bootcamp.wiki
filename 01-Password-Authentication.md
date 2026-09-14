# Module 1 — Password Authentication

## The Problem

Right now your server has no idea *who* is calling it. The `/health` endpoint answers everyone. We need a way for a person to:

1. **Register** — claim an identity (an email) and a secret (a password) that proves it's them.
2. **Log in** — present that email + password later and be recognized.

The naive instinct is: "store the password, compare it on login." **Never do this.** If your database leaks — and databases leak — every user's password is exposed, and since people reuse passwords, you've compromised their other accounts too.

So the real problem of this module is narrower and deeper: **how do you verify a password without ever storing it in a recoverable form?**

The answer is a **password hashing function** (a slow, salted Key Derivation Function). You store a one-way hash. On login you hash the incoming password *the same way* and compare. We'll use **argon2id**, the current recommended choice.

---

## What you'll build

- `POST /auth/password/register` — create a user with a hashed password.
- `POST /auth/password/login` — verify a password against the stored hash.

Server-side only. No sessions yet (that's Module 2) — a successful login just returns the user's id for now.

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant C as Client
    participant S as Server
    participant DB as User store

    Note over U,DB: Registration
    U->>C: email + password
    C->>S: POST /auth/password/register
    S->>S: hash = argon2id(password)
    S->>DB: store { email, hash }
    S-->>C: 201 { id, email }

    Note over U,DB: Login
    U->>C: email + password
    C->>S: POST /auth/password/login
    S->>DB: find user by email
    DB-->>S: { hash }
    S->>S: argon2.verify(hash, password)
    alt matches
        S-->>C: 200 { id, email }
    else no match or unknown email
        S-->>C: 401 Invalid credentials
    end
```

## Boilerplate

> **Where to work:** exercise folder [`exercises/01-password/`](_starter-code). All paths below are relative to that folder. Its `src/index.ts` already mounts the router for you.

Open `src/modules/password/service.ts`:

```ts
import argon2 from "argon2";
import { store, User } from "../../store";

/**
 * Hash a plaintext password using argon2id.
 * argon2 generates and embeds a random salt automatically, so the same
 * password produces a different hash every time.
 */
export async function hashPassword(plain: string): Promise<string> {
  // TODO(you): return the argon2 hash of `plain`.
  // Hint: argon2.hash(plain, { type: argon2.argon2id })
  throw new Error("not implemented");
}

/**
 * Verify a plaintext password against a stored hash.
 * Returns true only if they match.
 */
export async function verifyPassword(
  hash: string,
  plain: string
): Promise<boolean> {
  // TODO(you): use argon2.verify to compare.
  throw new Error("not implemented");
}

/** Basic validation. Real systems check breached-password lists too. */
export function validateCredentials(email: string, password: string): void {
  // TODO(you): throw an Error if email is empty/invalid
  //            or password is shorter than 8 characters.
}

export async function registerUser(
  email: string,
  password: string
): Promise<User> {
  validateCredentials(email, password);
  // TODO(you):
  // 1. hash the password
  // 2. create the user via store.createUser({ email, passwordHash })
  // 3. return the created user
  throw new Error("not implemented");
}

export async function loginUser(
  email: string,
  password: string
): Promise<User> {
  // TODO(you):
  // 1. look up the user via store.findUserByEmail
  // 2. if no user OR no passwordHash, throw a GENERIC error
  //    (never reveal whether the email exists — see Weaknesses)
  // 3. verify the password; if invalid, throw the SAME generic error
  // 4. return the user
  throw new Error("not implemented");
}
```

Create `src/modules/password/routes.ts`:

```ts
import { Router } from "express";
import { asyncHandler } from "../../http";
import { registerUser, loginUser } from "./service";

export const passwordRouter = Router();

passwordRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): call registerUser and respond 201 with { id, email }.
    // Handle "User already exists" as a 409.
    res.status(501).json({ error: "not implemented" });
  })
);

passwordRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): call loginUser. On success respond { id, email }.
    // On failure respond 401 with a GENERIC message ("Invalid credentials").
    res.status(501).json({ error: "not implemented" });
  })
);
```

The router is already mounted for you in `src/index.ts`:

```ts
import { passwordRouter } from "./modules/password/routes";
app.use("/auth/password", passwordRouter);
```

---

## Verify

```bash
npm run dev
```

Register:

```bash
curl -X POST http://localhost:3000/auth/password/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"correct horse battery"}'
# => 201 { "id": "...", "email": "ada@example.com" }
```

Log in with the right password → `200`. Wrong password → `401 Invalid credentials`.
Unknown email → also `401 Invalid credentials` (identical response — on purpose).

Inspect what you stored: the `passwordHash` should start with `$argon2id$` and be unreadable. Confirm the plaintext password appears **nowhere**.

### Try it in the browser (React client)

Curl teaches you the raw HTTP; the web client lets you *feel* the flow. Each exercise ships a small React app in its `web/` folder that talks to the same API.

Run the two pieces in **two terminals** (API on `:3000`, client on `:5173`; the client proxies `/auth` to the API):

```bash
# terminal 1 — the API (exercise root)
npm run dev

# terminal 2 — the web client
cd web
npm install
npm run dev        # open http://localhost:5173
```

One shared TODO to wire up first: **`web/src/api.ts`** holds the `fetch` call used by every screen — fill it in (there's a worked hint in the comments). Then use the **Register** and **Log in** buttons; the response panel shows the status and JSON.

Notice what's **missing** on the client here: there is nothing to send on any follow-up request — no cookie, no token. Login returns a user object and the server immediately forgets you. That's the client-side gap Modules 2 (`credentials: "include"` for the cookie) and 3 (`Authorization: Bearer` for a token) exist to close.

Commit:

```bash
git add . && git commit -m "feat: password auth + web client (module 1)"
```

---

## Weaknesses (why this isn't enough)

Password auth done correctly is a solid foundation, but on its own it leaves you exposed:

- **No way to send credentials on later requests.** Login just returns a user; there's no standard header to authenticate a follow-up call. The oldest standard fix is HTTP Basic auth. → **Module 1b**. Keeping a user "logged in" without re-sending the password comes right after. → **Module 2**.
- **Online guessing.** Nothing stops an attacker trying millions of passwords against `/login`. You need **rate limiting** and **account lockout / exponential backoff**. (Add these as an exercise.)
- **Credential stuffing.** Users reuse passwords leaked from *other* sites. Hashing doesn't help here — you'd check against breached-password lists (e.g. HaveIBeenPwned range API).
- **Phishing.** A password is a *shared secret the user can be tricked into typing* on a fake site. No amount of hashing prevents this. → motivates **MFA (Module 4)** and eventually passwordless/federated login.
- **Single factor.** One leaked secret = full account takeover. → **Module 4**.
- **You are now a password custodian.** Every app that stores passwords is a target and a liability. A recurring theme of this bootcamp is *offloading* that responsibility — to the browser (WebAuthn, out of scope here), or to an Identity Provider like **Cognito (the Module 8 capstone)** and **social providers (Module 6)**.

Next → **[Module 1b: HTTP Basic Authentication](01b-Basic-Authentication)**
