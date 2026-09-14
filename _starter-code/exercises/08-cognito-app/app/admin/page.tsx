import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * A ROLE-GATED page (Module 7 RBAC, applied to a real app).
 *
 * Authentication says who you are; authorization decides if you may be here.
 * The `admins` Cognito group maps to isAdmin in the session (see auth.ts).
 */
export default async function Admin() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const isAdmin = Boolean((session.user as { isAdmin?: boolean }).isAdmin);

  // TODO(you): enforce authorization. A signed-in NON-admin must NOT see admin
  // content — show a 403-style message (or redirect). Only admins pass.
  //   if (!isAdmin) {
  //     return (
  //       <>
  //         <h1>Admin</h1>
  //         <div className="card"><p>403 — Forbidden. You are signed in but not an admin.</p></div>
  //       </>
  //     );
  //   }

  return (
    <>
      <h1>Admin area</h1>
      {isAdmin ? (
        <div className="card">
          <p>Welcome, admin. This content is restricted to the <code>admins</code> group.</p>
        </div>
      ) : (
        <div className="card">
          <p className="muted">
            (You are signed in but not an admin. Once you implement the gate
            above, this should be a 403 instead of showing anything.)
          </p>
        </div>
      )}
    </>
  );
}
