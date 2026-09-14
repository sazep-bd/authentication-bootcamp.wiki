import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 01c — HTTP Digest Auth web client.
 *
 * Unlike Basic/Bearer, you do NOT hand-build the Authorization header here.
 * Digest is a challenge/response handshake: the server sends a `nonce`, the
 * client hashes it together with the password. Browsers implement this
 * natively — so the real way to "log in" is the browser's built-in popup
 * (or `curl --digest`), not a fetch you write.
 *
 * This client therefore does two things:
 *   1. Register (stores HA1 on the server) — a normal fetch.
 *   2. Kick off a plain fetch to the protected route so you can SEE the 401 +
 *      WWW-Authenticate challenge. (A browser navigating directly to the route
 *      would then show the native username/password popup and retry for you.)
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
      <h1>Exercise 01c · HTTP Digest Authentication</h1>
      <p className="muted">
        Digest is a challenge/response scheme (RFC 7616). The password is never
        sent — the browser answers a server <code>nonce</code> with a hash. The
        client can't easily do that by hand, so the real auth path is the
        browser's native popup or <code>curl --digest</code>.
      </p>

      <div className="card">
        <h2>Step 1 · Register (stores HA1)</h2>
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
            run(() => api("/digest/register", { json: { email, password } }))
          }
        >
          Register user
        </button>
      </div>

      <div className="card">
        <h2>Step 2 · See the challenge</h2>
        <p className="muted">
          A plain request (no Digest response) returns <code>401</code> with a
          <code> WWW-Authenticate: Digest ...</code> header — the server's nonce
          challenge. This is where the browser would show its login popup.
        </p>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => run(() => api("/digest/me"))}
        >
          GET /digest/me (expect 401 challenge)
        </button>
        <p className="muted">
          To actually authenticate, open{" "}
          <a href="/digest/me" target="_blank" rel="noreferrer">
            /digest/me
          </a>{" "}
          directly in a new tab and use the browser popup, or run{" "}
          <code>curl --digest -u user:pass</code> (see the wiki).
        </p>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
