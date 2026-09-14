/**
 * A tiny registry of API *clients* (not users). In Client Credentials there is
 * no human — a service authenticates as ITSELF using a client_id + secret it
 * was issued out of band.
 *
 * In production these live in a secrets manager / IdP, and the secret is stored
 * hashed. We keep them in memory (and, honestly, in plaintext here) purely to
 * keep the exercise focused; the module page discusses why that's a risk.
 */
export interface ApiClient {
  clientId: string;
  clientSecret: string;
  /** Scopes this client is allowed to request. */
  allowedScopes: string[];
}

const clients: Record<string, ApiClient> = {
  "reporting-service": {
    clientId: "reporting-service",
    clientSecret: "s3cret-reporting",
    allowedScopes: ["reports:read", "reports:write"],
  },
  "billing-worker": {
    clientId: "billing-worker",
    clientSecret: "s3cret-billing",
    allowedScopes: ["invoices:read"],
  },
};

export function findClient(clientId: string): ApiClient | undefined {
  return clients[clientId];
}
