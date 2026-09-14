import Link from "next/link";
import { auth } from "@/auth";
import { SignInButton, SignOutButton } from "@/components/auth-buttons";

/**
 * Home page. Server Component: it reads the session on the server with auth().
 */
export default async function Home() {
  const session = await auth();

  return (
    <>
      <h1>Cognito Capstone</h1>
      <p className="muted">
        Next.js + NextAuth (Auth.js) + AWS Cognito Hosted UI + DynamoDB. The
        capstone that ties Modules 1–7 together into a real app.
      </p>

      <div className="card">
        <h2>Session</h2>
        {session?.user ? (
          <>
            <p>
              Signed in as <strong>{session.user.email ?? session.user.name}</strong>{" "}
              <span className="badge">via Cognito</span>
            </p>
            <p>
              <Link href="/dashboard">Go to dashboard →</Link>
              {"  "}
              <Link href="/admin">Admin area →</Link>
            </p>
            <SignOutButton />
          </>
        ) : (
          <>
            <p className="muted">You are not signed in.</p>
            <SignInButton />
          </>
        )}
      </div>

      <div className="card">
        <h2>Relying parties in this capstone</h2>
        <ul className="muted">
          <li><strong>Web app</strong> (this app) — Cognito app client, Authorization Code + PKCE via NextAuth.</li>
          <li><strong>Admin</strong> — same login, gated by the <code>admins</code> Cognito group → role (Module 7).</li>
          <li><strong>API (M2M)</strong> — a separate client-credentials app client; see <code>/api/reports</code>.</li>
        </ul>
      </div>
    </>
  );
}
