import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 01b — HTTP Basic Auth web client.
 *
 * CLIENT-SIDE auth is the exercise: build the header
 *     Authorization: Basic base64("<username>:<password>")
 * and send it on the protected request. There is no login step and no session —
 * the credentials are attached to every call.
 *
 * Reminder: base64 is ENCODING, not hashing. `btoa("ada:pw")` is trivially
 * reversible — this is only safe over HTTPS.
 *
 * (You also register a user first, reusing Module 1's endpoint.)
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  /**
   * Build the Basic auth header from the username + password.
   * TODO(you): return { Authorization: `Basic ${encoded}` } where
   *   const encoded = btoa(`${email}:${password}`);
   * `btoa` base64-encodes in the browser. Notice how easily this decodes back!
   */
  function basicAuthHeader(): Record<string, string> {
    // const encoded = btoa(`${email}:${password}`);
    // return { Authorization: `Basic ${encoded}` };
    return {};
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
      <h1>Exercise 01b · HTTP Basic Authentication</h1>
      <p className="muted">
        Register once, then call the protected route <code>/basic/me</code> with an
        <code> Authorization: Basic</code> header you build below. No cookie, no
        token — the credentials ride on every request.
      </p>

      <div className="card">
        <h2>Credentials</h2>
        <label htmlFor="email">Username (email)</label>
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
            run(() => api("/auth/password/register", { json: { email, password } }))
          }
        >
          Register user
        </button>
      </div>

      <div className="card">
        <h2>Access the protected route</h2>
        <p className="muted">
          Sends <code>GET /basic/me</code> with the Basic header from
          <code> basicAuthHeader()</code>. Before you implement it, expect 401.
        </p>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => run(() => api("/basic/me", { headers: basicAuthHeader() }))}
        >
          Call /basic/me (Basic)
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
