import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 05b — Client Credentials web client.
 *
 * There is no user here. This page just plays the role of a *service*: it gets
 * a token from /oauth/token using a client_id + client_secret, then calls a
 * protected API with that Bearer token. In real life this runs on a server, not
 * in a browser — a secret should never live in front-end code. This UI exists
 * only to make the two-step machine flow visible.
 */
export function App() {
  const [clientId, setClientId] = useState("reporting-service");
  const [clientSecret, setClientSecret] = useState("s3cret-reporting");
  const [scope, setScope] = useState("reports:read");
  const [token, setToken] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);

  async function getToken() {
    setBusy(true);
    try {
      const res = await api("/oauth/token", {
        json: {
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
          scope,
        },
      });
      const body = res.body as { access_token?: string };
      if (body?.access_token) setToken(body.access_token);
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  async function callApi() {
    setBusy(true);
    try {
      // The service attaches the token it obtained above.
      const res = await api("/api/reports", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <h1>Exercise 05b · Client Credentials (M2M)</h1>
      <p className="muted">
        No user, no browser login. A service gets a token with its own
        credentials, then calls an API. (Secrets in front-end code are a no-no —
        this page is a teaching harness only.)
      </p>

      <div className="card">
        <h2>Step 1 · Get a token</h2>
        <label htmlFor="cid">client_id</label>
        <input id="cid" value={clientId} onChange={(e) => setClientId(e.target.value)} />
        <label htmlFor="cs">client_secret</label>
        <input id="cs" value={clientSecret} onChange={(e) => setClientSecret(e.target.value)} />
        <label htmlFor="sc">scope</label>
        <input id="sc" value={scope} onChange={(e) => setScope(e.target.value)} />
        <button disabled={busy} onClick={getToken}>POST /oauth/token</button>
      </div>

      <div className="card">
        <h2>Step 2 · Call the protected API</h2>
        <label>access_token</label>
        <input readOnly value={token} placeholder="(none yet)" />
        <button className="secondary" disabled={busy || !token} onClick={callApi}>
          GET /api/reports (Bearer)
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
