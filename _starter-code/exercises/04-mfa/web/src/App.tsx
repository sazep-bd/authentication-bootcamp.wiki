import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 04 — MFA (TOTP) web client.
 * Flow:
 *  1. Log in (JWT). If the server returns { mfaRequired: true }, show the code
 *     field and log in again WITH the 6-digit code.
 *  2. Enroll: request a QR code, scan it with an authenticator app.
 *  3. Verify: submit the first 6-digit code to enable MFA.
 *
 * Enroll and verify are PROTECTED routes, so — just like Module 3 — the client
 * must attach the access token. That header is your TODO (see authHeaders).
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [code, setCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [qr, setQr] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  /**
   * TODO(you): return the Bearer auth header when we have an access token.
   *   return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
   */
  function authHeaders(): Record<string, string> {
    return {};
  }

  async function login() {
    setBusy(true);
    try {
      const res = await api("/auth/jwt/login", {
        json: code ? { email, password, code } : { email, password },
      });
      const body = res.body as { mfaRequired?: boolean; accessToken?: string };
      setMfaRequired(Boolean(body?.mfaRequired));
      if (body?.accessToken) setAccessToken(body.accessToken);
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function enroll() {
    setBusy(true);
    try {
      // TODO(you): this is a protected route — send authHeaders().
      const res = await api("/auth/mfa/enroll", {
        method: "POST",
        headers: authHeaders(),
      });
      const body = res.body as { qrDataUrl?: string };
      setQr(body?.qrDataUrl ?? "");
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    try {
      // TODO(you): protected route — send authHeaders() alongside the code.
      const res = await api("/auth/mfa/verify", {
        json: { code },
        headers: authHeaders(),
      });
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <h1>Exercise 04 · Multi-Factor Auth (TOTP)</h1>
      <p className="muted">API at <code>/auth/jwt</code> and <code>/auth/mfa</code>.</p>

      <div className="card">
        <h2>Step 1 · Log in</h2>
        <label htmlFor="email">Email</label>
        <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {mfaRequired && (
          <>
            <label htmlFor="code">6-digit code (MFA required)</label>
            <input id="code" value={code} onChange={(e) => setCode(e.target.value)} />
          </>
        )}
        <button disabled={busy} onClick={login}>Log in</button>
      </div>

      <div className="card">
        <h2>Step 2 · Enroll an authenticator</h2>
        <button className="secondary" disabled={busy || !accessToken} onClick={enroll}>
          Get QR code
        </button>
        {qr && <div><img className="qr" src={qr} alt="TOTP QR code" /></div>}
      </div>

      <div className="card">
        <h2>Step 3 · Verify &amp; enable</h2>
        <label htmlFor="vcode">Current 6-digit code</label>
        <input id="vcode" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="secondary" disabled={busy || !accessToken} onClick={verify}>
          Verify code
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
