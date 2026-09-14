import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/auth-buttons";

/**
 * A protected page. Middleware already guards /dashboard, but we also check on
 * the server here (defense in depth — never rely on the client or a single gate).
 */
export default async function Dashboard() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const roles = (session.user as { roles?: string[] }).roles ?? [];

  return (
    <>
      <h1>Dashboard</h1>
      <p className="muted">Only signed-in users can see this page.</p>

      <div className="card">
        <h2>Your session</h2>
        <p>Email: <strong>{session.user.email}</strong></p>
        <p>Roles (from Cognito groups): <strong>{roles.join(", ") || "user"}</strong></p>
        <pre>{JSON.stringify(session.user, null, 2)}</pre>
        <SignOutButton />
      </div>
    </>
  );
}
