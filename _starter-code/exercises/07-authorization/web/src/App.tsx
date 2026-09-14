import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 08 — Authorization (RBAC) web client.
 * Log in to get a JWT, then try three actions with different permission needs.
 * Watch the status codes: 200 (allowed) vs 403 (authenticated but forbidden)
 * vs 401 (not authenticated at all).
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [accessToken, setAccessToken] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  /**
   * Authorization is enforced on the SERVER, but the client still has to prove
   * WHO is asking. That means sending the access token on every protected call.
   * TODO(you): return the Bearer header when logged in, else {}.
   *   return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
   */
  function authHeaders(): Record<string, string> {
    return {};
  }

  async function login() {
    setBusy(true);
    try {
      const res = await api("/auth/jwt/login", { json: { email, password } });
      const body = res.body as { accessToken?: string };
      if (body?.accessToken) setAccessToken(body.accessToken);
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function run(fn: () => Promise<ApiResult>) {
    setBusy(true);
    try {
      setResult(await fn());
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <h1>Exercise 08 · Authorization (RBAC)</h1>
      <p className="muted">
        Log in (<code>/auth/jwt</code>), then hit role-gated routes under
        <code> /authz</code>. A plain user should get 403 on admin actions.
      </p>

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
        <h2>Try protected actions</h2>
        <button
          className="secondary"
          disabled={busy || !accessToken}
          onClick={() => run(() => api("/authz/me/profile", { headers: authHeaders() }))}
        >
          Read my profile (any user)
        </button>
        <button
          className="secondary"
          disabled={busy || !accessToken}
          onClick={() => run(() => api("/authz/content", { method: "POST", headers: authHeaders() }))}
        >
          Write content (needs content:write)
        </button>
        <button
          className="secondary"
          disabled={busy || !accessToken}
          onClick={() => run(() => api("/authz/users/123", { method: "DELETE", headers: authHeaders() }))}
        >
          Delete user (admin only)
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
