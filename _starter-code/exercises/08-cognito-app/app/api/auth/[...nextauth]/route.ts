import { handlers } from "@/auth";

/**
 * The Auth.js catch-all route. It serves the OAuth callback
 * (/api/auth/callback/cognito), sign-in/out endpoints, and session lookups.
 * Cognito must have this callback URL registered on the web app client:
 *   http://localhost:3000/api/auth/callback/cognito
 */
export const { GET, POST } = handlers;
