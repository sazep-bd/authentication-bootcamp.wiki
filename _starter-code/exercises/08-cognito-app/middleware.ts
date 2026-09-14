import { auth } from "@/auth";
import { NextResponse } from "next/server";

/**
 * Protect app routes at the edge, before the page renders (Module 7 idea:
 * enforce on the server, not by hiding a button).
 *
 * `auth` wraps the middleware so `req.auth` holds the session (or null).
 */
export default auth((req) => {
  const isLoggedIn = Boolean(req.auth);
  const path = req.nextUrl.pathname;

  const isProtected = path.startsWith("/dashboard") || path.startsWith("/admin");

  // TODO(you): if the route is protected and there's no session, redirect to
  // the sign-in page:
  //   if (isProtected && !isLoggedIn) {
  //     return NextResponse.redirect(new URL("/api/auth/signin", req.nextUrl));
  //   }
  void isProtected;
  void isLoggedIn;
  void NextResponse;
  return undefined;
});

export const config = {
  // Run middleware on app routes but skip static assets and the auth API.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
