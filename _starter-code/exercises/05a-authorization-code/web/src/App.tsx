import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 05a — Authorization Code + PKCE web client.
 *
 * This is the browser's view of the flow you build on the server (both the
 * authorization server AND the client live in the same Node process here).
 *
 * "Log in" is a full-page navigation to /client/login/start — the client then
 * redirects the browser to /oauth/authorize, which redirects back to
 * /client/callback with a code, which the server exchanges for tokens.
 * It's a browser redirect chain, not a fetch — same as Sign in with Google.
 */
export function App() {
  const [result, setResult] = useState<ApiResult | null>(null);

  function login() {
    // Kick off the redirect chain. You'll end up on /client/callback.
    window.location.href = "/client/login/start";
  }

  return (
    <div className="wrap">
      <h1>Exercise 05a · Authorization Code + PKCE</h1>
      <p className="muted">
        You build <em>both</em> sides here: the authorization server
        (<code>/oauth/authorize</code>, <code>/oauth/token</code>) and the client
        (<code>/client/login/start</code>, <code>/client/callback</code>). This is
        the exact flow Google and Cognito run for you in Modules 6–7.
      </p>

      <div className="card">
        <h2>Start the flow</h2>
        <p className="muted">
          Redirects: your app → /oauth/authorize → back to /client/callback with a
          code → server exchanges it (with the PKCE verifier) for tokens.
        </p>
        <button onClick={login}>Log in with our own IdP</button>
      </div>

      <div className="card">
        <h2>Server health</h2>
        <button className="secondary" onClick={async () => setResult(await api("/health"))}>
          Check /health
        </button>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
