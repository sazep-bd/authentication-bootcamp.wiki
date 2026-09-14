import NextAuth from "next-auth";
import Cognito from "next-auth/providers/cognito";
import { DynamoDBAdapter } from "@auth/dynamodb-adapter";
import { dynamo } from "@/lib/dynamo";

/**
 * Auth.js (NextAuth v5) configuration for the WEB relying party.
 *
 * This ties together the concepts from Modules 1-7:
 *  - Cognito is the OIDC IdP (Module 5/6/7 flows) — its Hosted UI does
 *    sign-in AND sign-up, so this app owns no passwords.
 *  - The DynamoDB adapter persists users + sessions (Module 2's idea, at scale).
 *  - The `cognito:groups` claim becomes app roles (Module 7 RBAC).
 *
 * `auth()` (returned below) is used in server components, route handlers, and
 * middleware to read the session. `signIn`/`signOut` trigger the Hosted UI.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  // TODO(you): persist users/sessions in DynamoDB.
  //   adapter: DynamoDBAdapter(dynamo, { tableName: process.env.AUTH_DYNAMODB_TABLE }),
  adapter: undefined,

  providers: [
    // TODO(you): configure the Cognito provider (the web app client / RP #1).
    //   Cognito({
    //     clientId: process.env.AUTH_COGNITO_ID!,
    //     clientSecret: process.env.AUTH_COGNITO_SECRET!,
    //     issuer: process.env.AUTH_COGNITO_ISSUER!,
    //   })
  ],

  callbacks: {
    /**
     * Map the IdP's `cognito:groups` claim onto a role we can gate on (Module 7).
     * This runs on sign-in; we stash the role so `session` can expose it.
     */
    async jwt({ token, profile }) {
      // TODO(you): read groups from the Cognito ID token profile and derive a role.
      //   const groups = (profile?.["cognito:groups"] as string[] | undefined) ?? [];
      //   token.roles = groups;
      //   token.isAdmin = groups.includes("admins");
      return token;
    },

    /**
     * Expose the derived role on the session object the UI reads.
     */
    async session({ session, token }) {
      // TODO(you): copy roles/isAdmin from the token onto session.user.
      //   (session.user as any).roles = token.roles ?? [];
      //   (session.user as any).isAdmin = Boolean(token.isAdmin);
      return session;
    },
  },
});

// Keep a reference so the import isn't flagged unused before you wire the adapter.
void DynamoDBAdapter;
void Cognito;
void dynamo;
