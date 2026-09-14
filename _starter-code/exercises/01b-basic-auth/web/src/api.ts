/**
 * Tiny fetch wrapper shared by every screen in this client.
 *
 * Requests go to the same origin (Vite proxies /auth, /authz, /health to the
 * API on :3000), so cookies "just work" when we pass credentials: "include".
 */
export interface ApiResult {
  ok: boolean;
  status: number;
  body: unknown;
}

export interface ApiOptions {
  method?: string;
  /** JSON body; will be stringified. */
  json?: unknown;
  /** Extra headers, e.g. an Authorization bearer token. */
  headers?: Record<string, string>;
}

export async function api(path: string, opts: ApiOptions = {}): Promise<ApiResult> {
  // TODO(you): perform the fetch and return { ok, status, body }.
  //
  //   const res = await fetch(path, {
  //     method: opts.method ?? (opts.json ? "POST" : "GET"),
  //     credentials: "include",              // send/receive cookies (Module 2)
  //     headers: {
  //       ...(opts.json ? { "Content-Type": "application/json" } : {}),
  //       ...(opts.headers ?? {}),
  //     },
  //     body: opts.json ? JSON.stringify(opts.json) : undefined,
  //   });
  //   const text = await res.text();
  //   let body: unknown = text;
  //   try { body = text ? JSON.parse(text) : null; } catch { /* keep text */ }
  //   return { ok: res.ok, status: res.status, body };
  void path;
  void opts;
  throw new Error("not implemented: fill in src/api.ts");
}
