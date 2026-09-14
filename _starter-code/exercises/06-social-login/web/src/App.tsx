import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 06 — Social Login web client.
 * "Continue with ..." is a full-page navigation to the provider's start
 * endpoint (NOT a fetch): the browser must follow redirects to the provider
 * and back. Your /callback handler finishes by issuing your own session/JWT.
 */
export function App() {
  const [result, setResult] = useState<ApiResult | null>(null);

  function go(path: string) {
    // TODO(you): a social login MUST be a top-level navigation, not fetch,
    // so the browser can redirect to Google/Facebook and back.
    //   window.location.href = path;
    window.location.href = path;
  }

  return (
    <div className="wrap">
      <h1>Exercise 06 · Social Login</h1>
      <p className="muted">
        Buttons navigate to <code>/auth/google/start</code> and
        <code> /auth/facebook/start</code>. After consent you land back on your
        callback, which logs you in.
      </p>

      <div className="card">
        <h2>Continue with a provider</h2>
        <button onClick={() => go("/auth/google/start")}>Continue with Google</button>
        <button onClick={() => go("/auth/facebook/start")}>Continue with Facebook</button>
      </div>

      <div className="card">
        <h2>Server health</h2>
        <p className="muted">Confirm the API is up before starting a flow.</p>
        <button className="secondary" onClick={async () => setResult(await api("/health"))}>
          Check /health
        </button>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
