interface FlowData {
  verifier: string;
  createdAt: number;
}

const flows = new Map<string, FlowData>();
const TEN_MINUTES = 10 * 60 * 1000;

export function rememberFlow(state: string, verifier: string): void {
  // TODO(you): flows.set(state, { verifier, createdAt: Date.now() })
  void state;
  void verifier;
  void flows;
}

/** One-time consume: returns the verifier and deletes the entry. */
export function consumeFlow(state: string): string | undefined {
  // TODO(you):
  // const data = flows.get(state);
  // flows.delete(state);
  // if (!data || Date.now() - data.createdAt > TEN_MINUTES) return undefined;
  // return data.verifier;
  void state;
  void TEN_MINUTES;
  return undefined;
}
