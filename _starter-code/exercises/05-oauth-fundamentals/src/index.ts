import { createState, createPkcePair } from "./modules/oauth/pkce";
import { rememberFlow, consumeFlow } from "./modules/oauth/flowStore";

/**
 * Exercise 05 — OAuth 2.0 & OIDC Fundamentals.
 *
 * This exercise is mostly conceptual: you implement the reusable PKCE + state
 * helpers that Exercises 06 and 07 depend on. There is no server to run.
 *
 * Once you've filled in the TODOs, this quick smoke check should pass:
 *   npx ts-node src/index.ts
 */
function smokeTest(): void {
  const s1 = createState();
  const s2 = createState();
  if (!s1 || s1 === s2) throw new Error("createState must return unique values");

  const a = createPkcePair();
  const b = createPkcePair();
  if (a.verifier === b.verifier) throw new Error("verifiers must be unique");
  if (!a.challenge) throw new Error("challenge must be derived from verifier");

  const state = createState();
  rememberFlow(state, a.verifier);
  const got = consumeFlow(state);
  if (got !== a.verifier) throw new Error("flow store must round-trip the verifier");
  if (consumeFlow(state) !== undefined) throw new Error("flow must be one-time use");

  // eslint-disable-next-line no-console
  console.log("[05-oauth-fundamentals] all helper checks passed ✔");
}

if (require.main === module) {
  smokeTest();
}

export { smokeTest };
