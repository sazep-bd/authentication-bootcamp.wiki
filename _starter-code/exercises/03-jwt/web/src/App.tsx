import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 03 — JWT web client (CLIENT-SIDE auth is the exercise here).
 *
 * With tokens, the SERVER is stateless — so the CLIENT is responsible for:
 *   1. storing the tokens it receives at login, and
 *   2. attaching the access token as `Authorization: Bearer <token>` on every
 *      protected request.
 * Both of those are TODO(you) below. Getting this wrong is the #1 reason a
 * "logged in" SPA still gets 401s.
 *
 * We keep tokens in React state (memory only) on purpose — localStorage would
 * be readable by any injected script (XSS). This is discussed in the module.
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [accessToken, setAccessToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  /**
   * Build the auth headers for a protected request.
   * TODO(you): return { Authorization: `Bearer ${accessToken}` } when we have
   * a token, otherwise an empty object. This is the client half of "who am I".
   */
  function authHeaders(): Record<string, string> {
    // return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    return {};
  }

  function captureTokens(res: ApiResult) {
    // TODO(you): read accessToken/refreshToken from the login/refresh response
    // body and store them in state so later requests can use them.
    //   const body = res.body as { accessToken?: string; refreshToken?: string };
    //   if (body?.accessToken) setAccessToken(body.accessToken);
    //   if (body?.refreshToken) setRefreshToken(body.refreshToken);
    void res;
  }

  async function login() {
    setBusy(true);
    try {
      const res = await api("/auth/jwt/login", { json: { email, password } });
      captureTokens(res);
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function callMe() {
    setBusy(true);
    try {
      // TODO(you): send the access token so the server knows who you are.
      // Use the authHeaders() helper you implemented above:
      //   const res = await api("/auth/jwt/me", { headers: authHeaders() });
      const res = await api("/auth/jwt/me", { headers: authHeaders() });
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    setBusy(true);
    try {
      const res = await api("/auth/jwt/refresh", { json: { refreshToken } });
      captureTokens(res);
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <h1>Exercise 03 · Token-Based Auth (JWT)</h1>
      <p className="muted">API at <code>/auth/jwt</code>. Tokens are held in memory below.</p>

      <div className="card">
        <h2>Log in</h2>
        <label htmlFor="email">Email</label>
        <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button disabled={busy} onClick={login}>Log in</button>
      </div>

      <div className="card">
        <h2>Tokens (in memory)</h2>
        <label>Access token</label>
        <input readOnly value={accessToken} placeholder="(none yet)" />
        <label>Refresh token</label>
        <input readOnly value={refreshToken} placeholder="(none yet)" />
        <div>
          <button className="secondary" disabled={busy || !accessToken} onClick={callMe}>
            Call /me (Bearer)
          </button>
          <button className="secondary" disabled={busy || !refreshToken} onClick={refresh}>
            Refresh
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
