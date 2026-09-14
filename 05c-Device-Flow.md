# Module 5c — OAuth 2.0 Device Authorization Flow

> The flow for devices that can't show a browser. Think smart TVs, media boxes, and command-line tools — where typing a password or completing a redirect is impossible or miserable.

## The Problem

You're signing into a streaming app **on a TV**. There's no keyboard, no real browser, and you're not going to peck out a 20-character password with a remote. Authorization Code + PKCE needs a browser and a redirect; that's a non-starter here.

The **Device Authorization Grant** (RFC 8628) solves it by splitting the login across **two devices**:

1. The **device** (TV/CLI) asks the authorization server for a pair of codes.
2. It shows the human a short **`user_code`** and a URL like `example.com/device`.
3. The human opens that URL **on their phone or laptop**, logs in there (browser, password, MFA — all the normal stuff), and approves the `user_code`.
4. Meanwhile the device **polls** the token endpoint with its secret `device_code`. Once the human approves, the next poll returns an access token.

The device never handles the password. The hard parts of login happen on a capable second device.

---

## The flow

```mermaid
sequenceDiagram
    participant D as Device (TV/CLI)
    participant AS as Authorization Server
    actor H as Human (on phone/laptop)

    D->>AS: POST /oauth/device_authorization
    AS-->>D: { device_code, user_code "WDJB-MJHT", verification_uri, interval }
    D->>H: "Go to example.com/device and enter WDJB-MJHT"

    par Device polls
        loop every `interval` seconds
            D->>AS: POST /oauth/token (grant_type=device_code, device_code)
            AS-->>D: 400 authorization_pending
        end
    and Human approves
        H->>AS: open verification_uri, log in, approve user_code
        AS->>AS: mark device_code approved (+ subject)
    end

    D->>AS: POST /oauth/token (next poll)
    AS-->>D: { access_token, token_type: "Bearer", expires_in }
```

---

## What you'll build

> **Where to work:** exercise folder [`exercises/05c-device-flow/`](_starter-code). Self-contained. `src/index.ts` mounts `/oauth`. The device-code store (`user_code` generation, expiry) is provided in `src/modules/device/store.ts`.

Three endpoints in `src/modules/device/routes.ts`. Two are fully wired (the device-authorization request, and the polling boilerplate); **your TODOs** are the two state transitions:

**Approval** (`POST /oauth/device_approve`) — the second device says yes/no:

```ts
// { user_code, subject, decision: "approve" | "deny" }
//   decision === "deny"  -> record.status = "denied"
//   otherwise            -> record.status = "approved"; record.subject = subject
```

**Token polling** (`POST /oauth/token`, `grant_type=...device_code`) — map status to the RFC 8628 responses:

```ts
//   "pending"  -> 400 { error: "authorization_pending" }   // keep polling
//   "denied"   -> 400 { error: "access_denied" }
//   "approved" -> issue a JWT for record.subject and return it
```

> In a real system the approval page requires the user to **log in first** (reusing everything from Modules 1–4/6/7) before they can approve. We simulate that by letting the approver pass a `subject`, so you can focus on the device-flow state machine.

---

## Verify

The two devices are just two terminals (or two panels in the web client):

```bash
npm run dev

# 1. the device asks for codes
curl -X POST http://localhost:3000/oauth/device_authorization
# => { "device_code": "...", "user_code": "WDJB-MJHT", "interval": 5, ... }

# 2. the device polls -> still pending
curl -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" \
  -d '{"grant_type":"urn:ietf:params:oauth:grant-type:device_code","device_code":"<device_code>"}'
# => 400 { "error": "authorization_pending" }

# 3. the human approves on the "second device"
curl -X POST http://localhost:3000/oauth/device_approve \
  -H "Content-Type: application/json" \
  -d '{"user_code":"WDJB-MJHT","subject":"ada@example.com","decision":"approve"}'

# 4. the device polls again -> now it gets a token
curl -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" \
  -d '{"grant_type":"urn:ietf:params:oauth:grant-type:device_code","device_code":"<device_code>"}'
# => { "access_token": "...", "token_type": "Bearer", "expires_in": 900 }
```

The `web/` client shows both roles on one screen — a **📺 device** panel (request codes, poll) and a **📱 second device** panel (enter the code, approve/deny) — so you can watch `authorization_pending` flip to a token.

Commit: `git commit -am "feat: OAuth2 device authorization flow (module 5c)"`

---

## Weaknesses / things to get right

- **`user_code` phishing.** An attacker can start a device flow and trick a victim into approving *the attacker's* `user_code` (they now get the token). Mitigations: show clear context on the approval screen ("You're authorizing a TV in your living room"), keep codes short-lived, and require the user to consciously confirm.
- **Polling discipline.** The device must respect `interval`; polling too fast should earn a `slow_down`. Servers rate-limit and expire `device_code`s (we expire after 10 minutes).
- **Nonce/replay & binding.** The `device_code` is a bearer secret between the device and the server — protect it in transit (TLS) and never log it.
- **Approval requires real auth.** The security of the whole flow rests on the *second device's* login being strong (password + MFA, or federation). The device flow itself doesn't authenticate the human — it delegates that to the browser step.

---

## OAuth flows: the full picture

With this module you've now built or surveyed **every current OAuth 2.0 flow**:

- **Authorization Code + PKCE** — users in browsers → Modules 5, 6, 7
- **Client Credentials** — service-to-service → Module 5b
- **Device Authorization** — input-constrained devices → this module
- **Refresh Token** — renewing access without re-login → Module 3
- **Implicit** and **ROPC** — deprecated, covered conceptually in Module 5

Next → **[Module 6: Social Login (Google & Facebook)](06-Social-Login-Google-Facebook)**
