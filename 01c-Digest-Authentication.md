# Module 1c — HTTP Digest Authentication

> Another short bridge module. Basic auth (Module 1b) put the password on the wire (base64, reversible). Digest was the web's answer to "never send the password" — a challenge/response scheme. It's clever, it's a real HTTP standard, and it's mostly obsolete. Learning it makes *why* it lost obvious.

## The Problem

Basic auth's fatal flaw: the password travels on every request, protected only by TLS. What if the client could **prove it knows the password without ever sending it**?

**HTTP Digest Access Authentication** (RFC 7616, originally RFC 2617) does exactly that with a **challenge/response** handshake built on hashing:

1. **Challenge.** The client requests a protected resource with no credentials. The server replies `401` with a header containing a random, single-use **`nonce`**:
   ```
   WWW-Authenticate: Digest realm="Auth Bootcamp", qop="auth", nonce="<random>", algorithm=MD5
   ```
2. **Response.** The client computes a hash that mixes the password, the nonce, the request method and URI, and its own random `cnonce`, then retries:
   ```
   Authorization: Digest username="ada", realm="...", nonce="...", uri="/x",
       qop=auth, nc=00000001, cnonce="...", response="<hash>"
   ```
3. **Verify.** The server recomputes the same hash from its stored secret and compares. A match proves the client knows the password — which never crossed the wire.

The hashes (algorithm=MD5, `qop="auth"`):

```
HA1      = MD5(username : realm : password)
HA2      = MD5(method : uri)
response = MD5(HA1 : nonce : nc : cnonce : qop : HA2)
```

The `nonce` is the anti-replay ingredient: a captured `response` is tied to that one nonce, and the server can expire/rotate nonces so old responses stop working.

---

## What you'll build

- `requireDigestAuth` middleware: the parsing of the `Authorization: Digest` header and the `401` challenge (with `nonce`) are wired for you. **Your job is the crypto**: compute `HA2` and the expected `response`, and compare it to what the client sent.
- A protected route `GET /digest/me`.
- A `POST /digest/register` that derives and stores **HA1** (more on why below).

There's no meaningful client-side coding exercise here: **browsers implement Digest natively** (they answer the challenge and show the login popup), and a `fetch`-based SPA can't easily do the handshake. So you'll test with `curl --digest` and the browser popup.

### Why register stores HA1 (and why that's a smell)

To verify a response, the server must recompute `HA1 = MD5(username:realm:password)`. That means it needs the password (or something password-equivalent) — it **cannot** use a slow one-way hash like the argon2 from Module 1. The convention is to precompute and store **HA1**. Better than plaintext, but it's still a password-equivalent secret, and it's **MD5**. Hold that thought for the weaknesses.

---

## The flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: GET /digest/me (no credentials)
    S->>S: issue random nonce
    S-->>C: 401 WWW-Authenticate: Digest realm, nonce, qop

    Note over C: HA1 = MD5(user:realm:password)<br/>HA2 = MD5(method:uri)<br/>response = MD5(HA1:nonce:nc:cnonce:qop:HA2)
    C->>S: GET /digest/me<br/>Authorization: Digest username, nonce, response, ...
    S->>S: recompute response from stored HA1 + same inputs
    alt response matches AND nonce valid
        S-->>C: 200 { user }
    else mismatch / stale nonce
        S-->>C: 401 (new nonce, stale=true)
    end
    Note over C,S: The password itself never crosses the wire
```

## Boilerplate (server)

> **Where to work:** exercise folder [`exercises/01c-digest-auth/`](_starter-code). Paths are relative to that folder; `src/index.ts` mounts `/digest`.

The credential + nonce helpers are provided (`src/modules/digest/credentials.ts`, `nonce.ts`). Your work is in `src/modules/digest/middleware.ts`:

```ts
const d = parseDigest(header);                    // provided
const { username, nonce, uri, response, qop, nc, cnonce } = d;
// ...validity checks + challenge() on failure are provided...

const ha1 = getHa1(username);                     // stored at register time
if (!ha1) { challenge(); return; }

// TODO(you): compute the expected response and compare.
//   const ha2 = md5Hex(`${req.method}:${uri}`);
//   const expected = qop
//     ? md5Hex(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`)
//     : md5Hex(`${ha1}:${nonce}:${ha2}`);        // legacy RFC 2069 form
//   if (expected !== response) { challenge(); return; }
//   req.userId = username;
//   next();
```

That's the whole lesson in three hashes. Everything else — nonce issuing, the `WWW-Authenticate` challenge header, header parsing — is done so you can focus on the response computation.

---

## Verify

`curl --digest` performs the two-step handshake for you (first request gets the 401 + nonce, second sends the computed response):

```bash
# start the API
npm run dev

# register (stores HA1)
curl -X POST http://localhost:3000/digest/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"correct horse battery"}'

# no credentials -> 401 with a WWW-Authenticate: Digest challenge
curl -i http://localhost:3000/digest/me

# full digest handshake -> 200 once you implement the response check
curl --digest -u 'ada@example.com:correct horse battery' \
  http://localhost:3000/digest/me
# => { "username": "ada@example.com", "scheme": "Digest" }

# see the response the client computes (note: NO password in it)
curl -v --digest -u 'ada@example.com:correct horse battery' \
  http://localhost:3000/digest/me 2>&1 | grep -i 'authorization: digest'
```

That last line is the payoff: the outgoing header contains a `response` hash but **never the password** — the whole reason Digest exists.

**In the browser:** open <http://localhost:3000/digest/me> directly in a tab. The `WWW-Authenticate` header triggers the browser's native username/password popup, and the browser does the handshake for you. The React client's **Register** + **See the challenge** buttons help you set up and observe the 401.

Commit: `git commit -am "feat: HTTP Digest auth (module 1c)"`

---

## Weaknesses (why this isn't enough — and why it's largely dead)

- **MD5.** Digest is built on MD5, which is cryptographically broken. RFC 7616 adds SHA-256 variants, but support is patchy and it doesn't fix the deeper problems.
- **Server must store password-equivalent secrets.** Because it recomputes HA1, the server can't use a modern slow KDF (argon2/bcrypt). A leaked HA1 database is nearly as bad as leaked passwords — the exact opposite of what Module 1 taught you to do.
- **No protection for the response body.** `qop="auth"` only covers the method+URI. It doesn't authenticate the payload, and it does nothing about confidentiality — you still need TLS. Once you require HTTPS, Basic's main weakness disappears too, which removed most of Digest's advantage.
- **Complexity and fragility.** Nonce lifecycle, `nc` replay counters, `opaque`, quoting rules, and interop quirks make Digest error-prone. Most frameworks and identity providers dropped it.
- **Terrible UX and no modern features.** Same un-styleable browser popup as Basic, no logout, no MFA, no federation.

The takeaway: "never send the password" is the right instinct, but Digest achieves it in a way that forces weak credential storage and weak hashing. The modern answer keeps the good idea — a proof instead of the password — and does it far better with **sessions** (an opaque handle, Module 2) and **tokens** (Module 3). That's where we go next.

Next → **[Module 2: Session-Based Auth](02-Session-Based-Auth)**
