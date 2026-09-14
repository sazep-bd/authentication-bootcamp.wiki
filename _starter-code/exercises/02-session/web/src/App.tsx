import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 02 — Session Auth web client.
 *
 * CLIENT-SIDE auth here is different from tokens (Module 3): there is NO
 * Authorization header to build. The browser stores the HttpOnly session
 * cookie and re-sends it automatically — but ONLY if your fetch opts in with
 * `credentials: "include"`. That single flag is the client-side exercise, and
 * it lives in src/api.ts (TODO). Forget it and every "Who am I?" returns 401.
 *
 * You cannot read the cookie from JS — that's the point (XSS mitigation).
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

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
      <h1>Exercise 02 · Session-Based Auth</h1>
      <p className="muted">
        API at <code>/auth/session</code>. The session cookie is managed by the
        browser — notice there is no token to copy around.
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
        <button
          disabled={busy}
          onClick={() =>
            run(() => api("/auth/session/login", { json: { email, password } }))
          }
        >
          Log in
        </button>
      </div>

      <div className="card">
        <h2>Session</h2>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => run(() => api("/auth/session/me"))}
        >
          Who am I?
        </button>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => run(() => api("/auth/session/logout", { method: "POST" }))}
        >
          Log out
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
