import { signIn, signOut } from "@/auth";

/**
 * Sign-in / sign-out buttons implemented with server actions.
 *
 * signIn("cognito") kicks off the Authorization Code + PKCE flow and sends the
 * user to the Cognito HOSTED UI (which handles both sign-in and sign-up). We
 * own no login form and no passwords — that's the whole point of the capstone.
 */
export function SignInButton() {
  return (
    <form
      action={async () => {
        "use server";
        // TODO(you): start the Cognito login. redirectTo controls where the
        // user lands after a successful login.
        //   await signIn("cognito", { redirectTo: "/dashboard" });
        void signIn;
      }}
    >
      <button className="btn" type="submit">
        Sign in / Sign up with Cognito
      </button>
    </form>
  );
}

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        // TODO(you): end the local session.
        //   await signOut({ redirectTo: "/" });
        void signOut;
      }}
    >
      <button className="btn secondary" type="submit">
        Sign out
      </button>
    </form>
  );
}
