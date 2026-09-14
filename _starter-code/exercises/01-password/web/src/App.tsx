import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 01 — Password Auth web client.
 * Two forms: register and login. Both hit the API you build in src/ (server).
 *
 * CLIENT-SIDE auth note: at this stage there is NOTHING to send on later
 * requests — no cookie, no token. Logging in just returns a user object; the
 * server immediately forgets you. That's exactly the gap Modules 2 (cookie)
 * and 3 (Authorization: Bearer) fix. Here, your only client TODO is the fetch
 * itself, in src/api.ts.
 */
export function App() {
  const [email, setEmail] = useState("ada@example.com");
  const [password, setPassword] = useState("correct horse battery");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(path: string) {
    setBusy(true);
    try {
      // TODO(you): call the API and store the result.
      //   const res = await api(path, { json: { email, password } });
      //   setResult(res);
      void path;
      void api;
      setResult({ ok: false, status: 0, body: "wire me up in App.tsx" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <h1>Exercise 01 · Password Authentication</h1>
      <p className="muted">
        API expected at <code>/auth/password</code> (proxied to :3000). Start the
        server with <code>npm run dev</code> in the exercise root, then this client
        with <code>npm run dev</code> in <code>web/</code>.
      </p>

      <div className="card">
        <h2>Credentials</h2>
        <label htmlFor="email">Email</label>
        <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div>
          <button disabled={busy} onClick={() => submit("/auth/password/register")}>
            Register
          </button>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => submit("/auth/password/login")}
          >
            Log in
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
