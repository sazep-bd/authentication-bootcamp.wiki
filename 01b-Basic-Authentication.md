# Module 1b — HTTP Basic Authentication

> A short bridge module. You already hash and verify passwords (Module 1). Now learn the oldest standard way a client actually *sends* credentials to a server on each request — and why it's rarely enough on its own.

## The Problem

In Module 1 you built `register` and `login`, but login just returned a user object. There was no standard way for the client to say "here are my credentials" on a follow-up request to a protected resource.

**HTTP Basic Access Authentication** (RFC 7617) is the built-into-the-web answer. The client sends one header on every request:

```
Authorization: Basic base64("<username>:<password>")
```

The server decodes it, splits on the `:`, and checks the password. That's the whole protocol. It's what `curl -u user:pass` sends, and what the browser's built-in username/password popup uses.

### The trap this module teaches: encoding ≠ hashing

It's tempting to think "the credentials are base64'd, so they're protected." **They are not.** Base64 is a reversible *encoding*, not a hash and not encryption. Anyone who sees the header can decode it straight back to the plaintext `username:password`:

```bash
echo -n "ada@example.com:hunter2" | base64      # encode
# YWRhQGV4YW1wbGUuY29tOmh1bnRlcjI=
echo "YWRhQGV4YW1wbGUuY29tOmh1bnRlcjI=" | base64 -d   # ...and right back
# ada@example.com:hunter2
```

So Basic auth is only safe over **HTTPS**, where TLS encrypts the whole request. Two different ideas live in this one module, and keeping them straight is the point:

- **On the wire:** base64 *encoding* (reversible, not protective).
- **At rest:** argon2 *hashing* (one-way) — the server still verifies the sent password against the Module 1 hash, and never stores the plaintext.

---

## What you'll build

- `requireBasicAuth` middleware: parse the `Authorization: Basic` header, base64-**decode** it, split into username/password, and verify against the stored argon2 hash.
- A protected route `GET /basic/me` that only responds when valid credentials are attached.
- The correct `401` + `WWW-Authenticate` challenge when credentials are missing or wrong (this is what makes browsers show their login popup).
- Client side: build the `Authorization: Basic` header in the React app.

You reuse Module 1's `registerUser` / `verifyPassword`, so this exercise carries the `password` module forward.

---

## The flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as User store

    C->>S: GET /basic/me (no credentials)
    S-->>C: 401 + WWW-Authenticate: Basic

    Note over C: encode = base64("user:password")
    C->>S: GET /basic/me<br/>Authorization: Basic <encode>
    S->>S: base64-decode -> "user:password"
    S->>DB: find user by username
    DB-->>S: { passwordHash }
    S->>S: argon2.verify(hash, password)
    alt valid
        S-->>C: 200 { user }
    else invalid
        S-->>C: 401 + WWW-Authenticate: Basic
    end
    Note over C,S: base64 is ENCODING, not encryption — HTTPS is mandatory
```

## Boilerplate (server)

> **Where to work:** exercise folder [`exercises/01b-basic-auth/`](_starter-code) (includes the `password` module from Module 1). Paths are relative to that folder; `src/index.ts` already mounts `/auth/password` (to register) and `/basic`.

Open `src/modules/basic/middleware.ts`:

```ts
import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { store } from "../../store";
import { verifyPassword } from "../password/service";

export async function requireBasicAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization ?? "";
  const [scheme, encoded] = header.split(" ");

  // Missing/invalid auth must return 401 WITH a WWW-Authenticate header so the
  // browser knows to prompt. This helper is wired for you.
  function challenge(message: string): void {
    res.setHeader("WWW-Authenticate", 'Basic realm="Auth Bootcamp", charset="UTF-8"');
    res.status(401).json({ error: message });
  }

  if (scheme !== "Basic" || !encoded) {
    challenge("Authentication required");
    return;
  }

  // TODO(you):
  // 1. Decode base64 back to text:
  //      const decoded = Buffer.from(encoded, "base64").toString("utf8");
  // 2. Split on the FIRST ":" only (passwords may contain ":"):
  //      const sep = decoded.indexOf(":");
  //      const username = decoded.slice(0, sep);
  //      const password = decoded.slice(sep + 1);
  // 3. const user = store.findUserByEmail(username)
  // 4. if (!user?.passwordHash) { challenge("Invalid credentials"); return; }
  // 5. const ok = await verifyPassword(user.passwordHash, password)
  //    if (!ok) { challenge("Invalid credentials"); return; }
  // 6. req.userId = user.id; req.userRoles = user.roles; next();
}
```

The protected route is already written in `src/modules/basic/routes.ts` and returns the current user for `req.userId`.

## Boilerplate (web client)

Open `web/src/App.tsx` and implement the one client-side TODO:

```ts
function basicAuthHeader(): Record<string, string> {
  // TODO(you): base64-encode in the browser with btoa, then build the header.
  //   const encoded = btoa(`${email}:${password}`);
  //   return { Authorization: `Basic ${encoded}` };
  return {};
}
```

Notice there's no "login" and nothing to store — the header is rebuilt and sent on every protected call.

---

## Verify

Register a user, then hit the protected route both ways.

**With curl** — `-u` builds the Basic header for you:

```bash
# register (reuses Module 1)
curl -X POST http://localhost:3000/auth/password/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"correct horse battery"}'

# no credentials -> 401 with a WWW-Authenticate header
curl -i http://localhost:3000/basic/me

# with credentials -> 200 and your user
curl -u 'ada@example.com:correct horse battery' http://localhost:3000/basic/me

# see exactly what -u sends (it's just base64, decode it yourself!)
curl -v -u 'ada@example.com:correct horse battery' http://localhost:3000/basic/me 2>&1 | grep -i authorization
```

That last command prints the header curl sent. Base64-decode the value and you'll get your password back in cleartext — the module's core lesson, made concrete.

**In the browser** — run the API and the client (two terminals):

```bash
npm run dev                 # API on :3000
cd web && npm install && npm run dev   # client on :5173
```

Implement `web/src/api.ts` and `basicAuthHeader()`, click **Register user**, then **Call /basic/me (Basic)**. Before you implement the header, expect 401. (Bonus: open <http://localhost:3000/basic/me> directly in a browser tab — the `WWW-Authenticate` header triggers the browser's native login popup.)

Commit: `git commit -am "feat: HTTP Basic auth + web client (module 1b)"`

---

## Weaknesses (why this isn't enough)

- **Credentials on every request.** The username and password travel with *every* call, multiplying exposure. A session or token is sent instead of the password exactly to avoid this.
- **base64 is not protection.** As shown above, it's trivially reversible. Basic auth without HTTPS is equivalent to sending the password in cleartext. Even with HTTPS, the *server* handles the raw password on every request.
- **No logout, no expiry.** There's no server-side state to invalidate. The browser caches the credentials for the session; "logging out" of Basic auth is famously awkward. Compare with deleting a session (Module 2) or expiring a token (Module 3).
- **No MFA, no flexibility.** It's a single fixed factor with no room for a second step, device binding, or step-up auth.
- **Poor UX.** The browser's native popup can't be styled, and there's no clean way to show errors or a "remember me" option.

The most glaring of these — sending the password on every request — has an old HTTP-native answer: **Digest auth**, a challenge/response scheme where the password never leaves the client. We look at it next (and see why it still isn't the answer) before moving on to sessions.

Next → **[Module 1c: HTTP Digest Authentication](01c-Digest-Authentication)**
