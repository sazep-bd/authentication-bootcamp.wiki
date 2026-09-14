import { NextResponse } from "next/server";

/**
 * Demonstrates the THIRD relying party: a machine-to-machine (M2M) client.
 *
 * This route acts as a backend service that needs to call a protected API as
 * ITSELF (no user) — the Client Credentials grant from Module 5b, but issued by
 * Cognito instead of our hand-built server. It exchanges the M2M app client's
 * id/secret at Cognito's token endpoint for an access token scoped to a
 * custom resource server, then would call the downstream API with it.
 */
export async function GET() {
  const domain = process.env.COGNITO_DOMAIN;
  const clientId = process.env.API_COGNITO_CLIENT_ID;
  const clientSecret = process.env.API_COGNITO_CLIENT_SECRET;
  const scope = process.env.API_COGNITO_SCOPE;

  if (!domain || !clientId || !clientSecret) {
    return NextResponse.json(
      { error: "M2M client not configured (see .env.example)" },
      { status: 501 }
    );
  }

  // TODO(you): fetch a client-credentials token from Cognito, then use it.
  //   const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  //   const body = new URLSearchParams({ grant_type: "client_credentials" });
  //   if (scope) body.set("scope", scope);
  //   const res = await fetch(`${domain}/oauth2/token`, {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/x-www-form-urlencoded",
  //       Authorization: `Basic ${basic}`,
  //     },
  //     body,
  //   });
  //   const token = await res.json();  // { access_token, token_type, expires_in }
  //   // ...call your downstream resource server with the Bearer token...
  //   return NextResponse.json({ obtainedToken: Boolean(token.access_token) });
  void scope;
  return NextResponse.json({ error: "not_implemented" }, { status: 501 });
}
