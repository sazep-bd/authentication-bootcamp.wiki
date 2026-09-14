# Module 4 — Multi-Factor Authentication (TOTP)

## The Problem

Everything so far rests on **one** secret: the password. If it leaks, is guessed, or is phished, the attacker is fully in. That's *single-factor* authentication.

**Multi-factor authentication (MFA)** demands proof from more than one category:

- **Something you know** — a password.
- **Something you have** — a phone/authenticator app, a hardware key.
- **Something you are** — a fingerprint, face.

We'll add the most common second factor: **TOTP** (Time-based One-Time Password) — the 6-digit code from Google Authenticator, Authy, 1Password, etc. It works from a **shared secret** established once, plus the current time. The server and the app independently compute the same code every 30 seconds. No network needed on the app's side.

Enrollment shows the user a **QR code** encoding an `otpauth://` URI; their app scans it and stores the secret.

---

## What you'll build

- `POST /auth/mfa/enroll` — generate a TOTP secret, return a QR code (protected: user must already be logged in).
- `POST /auth/mfa/verify` — confirm the first code and *enable* MFA.
- Extend login into a **two-step** flow: password → if MFA enabled, require a valid TOTP before issuing the session/tokens.

Reuse Module 1 for the password step and Module 2 or 3 for issuing the session/tokens.

---

## The flow

```mermaid
sequenceDiagram
    actor U as User
    participant App as Authenticator app
    participant C as Client
    participant S as Server

    Note over U,S: Enrollment (user already logged in)
    C->>S: POST /auth/mfa/enroll (Bearer)
    S->>S: generate TOTP secret; build otpauth URI
    S-->>C: QR code (data URL)
    C->>App: user scans QR -> app stores secret
    U->>C: current 6-digit code
    C->>S: POST /auth/mfa/verify { code } (Bearer)
    S->>S: verify code -> enable MFA
    S-->>C: { enabled: true }

    Note over U,S: Login with MFA enabled
    C->>S: POST login (email + password)
    S-->>C: { mfaRequired: true }
    U->>App: read current code
    U->>C: password + code
    C->>S: POST login (email, password, code)
    S->>S: verify password AND TOTP code
    S-->>C: tokens / session
```

## Boilerplate

> **Where to work:** exercise folder [`exercises/04-mfa/`](_starter-code) (includes the `password` and `jwt` modules). Paths are relative to that folder; `src/index.ts` mounts the routers for you.

Open `src/modules/mfa/service.ts`:

```ts
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { store } from "../../store";

const ISSUER = "AuthBootcamp";

/** Step 1 of enrollment: create a secret (not yet enabled) and a QR data URL. */
export async function beginEnrollment(
  userId: string
): Promise<{ secret: string; qrDataUrl: string }> {
  const user = store.findUserById(userId);
  if (!user) throw new Error("User not found");

  // TODO(you):
  // 1. const secret = authenticator.generateSecret()
  // 2. store it on the user but DO NOT enable yet:
  //    user.totpSecret = secret; user.totpEnabled = false; store.updateUser(user)
  // 3. build the otpauth URI:
  //    authenticator.keyuri(user.email, ISSUER, secret)
  // 4. const qrDataUrl = await QRCode.toDataURL(otpauthUri)
  // 5. return { secret, qrDataUrl }
  void ISSUER; void authenticator; void QRCode;
  throw new Error("not implemented");
}

/** Step 2: verify the first code; if valid, enable MFA. */
export function confirmEnrollment(userId: string, code: string): boolean {
  const user = store.findUserById(userId);
  if (!user?.totpSecret) throw new Error("No enrollment in progress");
  // TODO(you):
  // 1. const ok = authenticator.verify({ token: code, secret: user.totpSecret })
  // 2. if ok -> user.totpEnabled = true; store.updateUser(user)
  // 3. return ok
  void code;
  throw new Error("not implemented");
}

/** Used during login when the user already has MFA enabled. */
export function verifyTotp(userId: string, code: string): boolean {
  const user = store.findUserById(userId);
  if (!user?.totpEnabled || !user.totpSecret) return false;
  // TODO(you): return authenticator.verify({ token: code, secret: user.totpSecret })
  void code;
  throw new Error("not implemented");
}
```

Create `src/modules/mfa/routes.ts`:

```ts
import { Router } from "express";
import { asyncHandler, AuthedRequest } from "../../http";
import { requireJwt } from "../jwt/middleware";     // or requireSession
import { beginEnrollment, confirmEnrollment } from "./service";

export const mfaRouter = Router();

mfaRouter.post(
  "/enroll",
  requireJwt,
  asyncHandler(async (req: AuthedRequest, res) => {
    // TODO(you): const { qrDataUrl } = await beginEnrollment(req.userId!)
    // respond { qrDataUrl }  (the client renders the <img src=...> to scan)
    void beginEnrollment;
    res.status(501).json({ error: "not implemented" });
  })
);

mfaRouter.post(
  "/verify",
  requireJwt,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { code } = req.body ?? {};
    // TODO(you): const ok = confirmEnrollment(req.userId!, code)
    // ok -> { enabled: true } ; else 400 { error: "Invalid code" }
    void code; void confirmEnrollment;
    res.status(501).json({ error: "not implemented" });
  })
);
```

**Now upgrade your login** (in the JWT or session module). Pseudocode for the login handler:

```ts
// 1. const user = await loginUser(email, password)   // password factor
// 2. if (user.totpEnabled) {
//      if (!code) return res.status(200).json({ mfaRequired: true });
//      if (!verifyTotp(user.id, code)) return res.status(401).json({ error: "Invalid code" });
//    }
// 3. issue session / tokens as before
```

The router is already mounted for you in `src/index.ts` (alongside the JWT router):

```ts
import { mfaRouter } from "./modules/mfa/routes";
app.use("/auth/mfa", mfaRouter);
```

---

## Verify

1. Log in (Module 3) to get an access token.
2. `POST /auth/mfa/enroll` with the Bearer token → you get a `qrDataUrl`. Paste it into a browser address bar to render the QR, then scan with an authenticator app. (For quick CLI testing, `otplib` can generate a current code from the secret.)
3. `POST /auth/mfa/verify` with the current 6-digit code → `{ enabled: true }`.
4. Log out and log in again — now login should return `{ mfaRequired: true }` until you also send a valid `code`.

### Try it in the browser (React client)

The `web/` client renders the enrollment **QR code** right in the page, so you can scan it with your phone's authenticator app instead of pasting a data URL.

```bash
# terminal 1 — the API
npm run dev
# terminal 2 — the web client
cd web && npm install && npm run dev   # http://localhost:5173
```

Client TODOs: `web/src/api.ts`, plus **`authHeaders()` in `web/src/App.tsx`** — enroll and verify are *protected* routes, so (as in Module 3) the client must send `Authorization: Bearer <token>`. Then: **Log in → Get QR code** (scan it) **→ enter the 6-digit code → Verify**. If enroll returns 401, you skipped the header. Log out and back in: the form reveals an **MFA code** field when the server responds `{ mfaRequired: true }`.

Commit: `git commit -am "feat: TOTP multi-factor auth + web client (module 4)"`

---

## Weaknesses (why this isn't enough)

- **Phishable.** TOTP codes can be entered into a fake site and replayed by an attacker in real time (adversary-in-the-middle). Truly phishing-resistant MFA means **WebAuthn/passkeys** or hardware security keys (origin-bound). TOTP raises the bar; it doesn't close the door.
- **Shared-secret risk.** The TOTP seed lives in *your* database. A server breach can leak every user's seed. Providers like Cognito take this off your plate.
- **Recovery is a new attack surface.** "Lost my phone" flows (backup codes, SMS reset) are where MFA is most often defeated. SMS specifically is vulnerable to SIM-swapping — avoid it as a primary factor.
- **Still your responsibility.** You now run passwords *and* MFA *and* recovery. This is a lot of security-critical surface for one team. This is the moment the industry says: *stop building identity; delegate it.*
- **You can't let other apps authenticate your users** without sharing credentials. To do delegation safely we need a protocol. → **Module 5 (OAuth 2.0 & OIDC)** is the pivot point of this bootcamp.

Next → **[Module 5: OAuth 2.0 & OIDC Fundamentals](05-OAuth2-OIDC-Fundamentals)**
