import { useState } from "react";
import { api, type ApiResult } from "./api";
import { ResultPanel } from "./ui";

/**
 * Exercise 05c — Device Flow web client.
 *
 * This page plays BOTH roles so you can see the whole dance on one screen:
 *  - "The device" (top): requests codes, then polls the token endpoint.
 *  - "The second device" (bottom): the human enters the user_code and approves.
 * In reality these are two different devices (a TV and your phone).
 */
export function App() {
  const [deviceCode, setDeviceCode] = useState("");
  const [userCode, setUserCode] = useState("");
  const [approveCode, setApproveCode] = useState("");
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

  async function startDevice() {
    setBusy(true);
    try {
      const res = await api("/oauth/device_authorization", { method: "POST" });
      const body = res.body as { device_code?: string; user_code?: string };
      if (body?.device_code) setDeviceCode(body.device_code);
      if (body?.user_code) {
        setUserCode(body.user_code);
        setApproveCode(body.user_code); // prefill the "second device" for convenience
      }
      setResult(res);
    } finally {
      setBusy(false);
    }
  }

  function poll() {
    return api("/oauth/token", {
      json: {
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        device_code: deviceCode,
      },
    });
  }

  function approve(decision: "approve" | "deny") {
    return api("/oauth/device_approve", {
      json: { user_code: approveCode, subject: "ada@example.com", decision },
    });
  }

  return (
    <div className="wrap">
      <h1>Exercise 05c · Device Authorization Flow</h1>
      <p className="muted">
        For devices that can't show a browser. The device shows a short code; you
        approve it elsewhere; the device polls until it gets a token.
      </p>

      <div className="card">
        <h2>📺 The device</h2>
        <button disabled={busy} onClick={startDevice}>
          1 · Request codes
        </button>
        <label>Your code (show this to the user)</label>
        <input readOnly value={userCode} placeholder="(none yet)" />
        <button className="secondary" disabled={busy || !deviceCode} onClick={() => run(poll)}>
          3 · Poll for token
        </button>
        <p className="muted">
          Poll before approving → <code>authorization_pending</code>. Poll after
          approving → an access token.
        </p>
      </div>

      <div className="card">
        <h2>📱 The second device (the human)</h2>
        <label htmlFor="uc">Enter the user code</label>
        <input id="uc" value={approveCode} onChange={(e) => setApproveCode(e.target.value)} />
        <button disabled={busy || !approveCode} onClick={() => run(() => approve("approve"))}>
          2 · Approve
        </button>
        <button
          className="secondary"
          disabled={busy || !approveCode}
          onClick={() => run(() => approve("deny"))}
        >
          Deny
        </button>
      </div>

      <div className="card">
        <h2>Response</h2>
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
