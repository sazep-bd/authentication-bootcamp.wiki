import type { ApiResult } from "./api";

/** Shows the last API response (status + JSON) in a readable panel. */
export function ResultPanel({ result }: { result: ApiResult | null }) {
  if (!result) return <p className="muted">No request sent yet.</p>;
  const cls = result.ok ? "status-ok" : "status-err";
  return (
    <div>
      <p className={cls}>
        HTTP {result.status} {result.ok ? "OK" : "Error"}
      </p>
      <pre>{JSON.stringify(result.body, null, 2)}</pre>
    </div>
  );
}
