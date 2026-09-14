# Module 7 — Authorization (RBAC)

## The Problem

Every concept module so far answered **authentication**: *who are you?* We can now log a user in with passwords, sessions, JWTs, MFA, and delegated/social login. But knowing *who* someone is says nothing about *what they may do*.

**Authentication ≠ Authorization.**

- **AuthN** — proving identity. (Done.)
- **AuthZ** — deciding what that identity is permitted to do.

Without authorization, every authenticated user can hit every endpoint. A regular user could call the admin-only "delete all accounts" route just because they're logged in. We need to gate actions by what the user is *allowed* to do.

The most common model is **RBAC — Role-Based Access Control**: users have **roles** (`user`, `admin`, `editor`), roles grant **permissions**, and endpoints require a role or permission. It's simple, auditable, and covers most apps.

---

## The flow

```mermaid
sequenceDiagram
    participant C as Client
    participant AN as requireJwt (AuthN)
    participant AZ as requireRole / requirePermission (AuthZ)
    participant H as Route handler

    C->>AN: request + Authorization: Bearer <token>
    AN->>AN: verify token
    alt token missing/invalid
        AN-->>C: 401 Not authenticated
    else valid
        AN->>AZ: set req.userId, req.userRoles; next()
        AZ->>AZ: does the user's role grant this action?
        alt authorized
            AZ->>H: next()
            H-->>C: 200 { data }
        else lacks role/permission
            AZ-->>C: 403 Forbidden
        end
    end
    Note over AN,AZ: AuthN = who are you (401) · AuthZ = what may you do (403)
```

## What you'll build

- A permission map: role → permissions.
- `requireRole(role)` and `requirePermission(perm)` middleware that build on any AuthN middleware from earlier modules (they read `req.userRoles`).
- Protected demo routes: a user-level route and an admin-only route.

Your existing middleware (`requireSession` / `requireJwt`) already sets `req.userId` and `req.userRoles`. Authorization middleware runs *after* it.

---

## Boilerplate

> **Where to work:** exercise folder [`exercises/07-authorization/`](_starter-code) (includes the `password` and `jwt` modules for authentication). Paths are relative to that folder; `src/index.ts` mounts the routers for you.

Permission model — `src/modules/authz/permissions.ts`:

```ts
/** Roles -> the permissions they grant. Extend as your app grows. */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  user: ["profile:read", "profile:update"],
  editor: ["profile:read", "profile:update", "content:write"],
  admin: ["profile:read", "profile:update", "content:write", "user:delete"],
};

/** Does any of the user's roles grant this permission? */
export function hasPermission(roles: string[], permission: string): boolean {
  // TODO(you): return true if ANY role in `roles` includes `permission`
  // in ROLE_PERMISSIONS. Otherwise false.
  void roles; void permission; void ROLE_PERMISSIONS;
  return false;
}
```

Middleware — `src/modules/authz/middleware.ts`:

```ts
import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { hasPermission } from "./permissions";

/** Require the user to hold a specific role. Use AFTER an AuthN middleware. */
export function requireRole(role: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const roles = req.userRoles ?? [];
    // TODO(you):
    // - if roles includes `role` -> next()
    // - else respond 403 { error: "Forbidden" }
    // (403 = authenticated but not allowed; distinct from 401 = not authenticated)
    void roles; void next;
    res.status(403).json({ error: "Forbidden" });
  };
}

/** Require a specific permission (finer-grained than a role). */
export function requirePermission(permission: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const roles = req.userRoles ?? [];
    // TODO(you): if hasPermission(roles, permission) -> next(); else 403.
    void roles; void hasPermission; void next;
    res.status(403).json({ error: "Forbidden" });
  };
}
```

Demo routes — `src/modules/authz/routes.ts`:

```ts
import { Router } from "express";
import { AuthedRequest } from "../../http";
import { requireJwt } from "../jwt/middleware";       // AuthN (or requireSession)
import { requireRole, requirePermission } from "./middleware";

export const authzRouter = Router();

// Any authenticated user.
authzRouter.get("/me/profile", requireJwt, (req: AuthedRequest, res) => {
  res.json({ userId: req.userId, roles: req.userRoles });
});

// Requires the `content:write` permission (user role lacks it -> 403).
authzRouter.post(
  "/content",
  requireJwt,
  requirePermission("content:write"),
  (req: AuthedRequest, res) => {
    // TODO(you): pretend to create content; respond 201 { ok: true }.
    res.status(501).json({ error: "not implemented" });
  }
);

// Admin only.
authzRouter.delete(
  "/users/:id",
  requireJwt,
  requireRole("admin"),
  (req: AuthedRequest, res) => {
    // TODO(you): pretend to delete a user; respond { deleted: req.params.id }.
    res.status(501).json({ error: "not implemented" });
  }
);
```

The router is already mounted for you in `src/index.ts` (alongside the JWT router for AuthN):

```ts
import { authzRouter } from "./modules/authz/routes";
app.use("/authz", authzRouter);
```

> **Where do roles come from?** For local users, from `store` (default `["user"]`). For federated users, map an IdP claim (e.g. a Cognito group in `cognito:groups`) to your roles when you upsert the user — you'll do exactly this in the **Module 8 Cognito capstone**.

---

## Verify

Give a test user the `admin` role (e.g. set `roles: ["admin"]` when creating them, or mutate via the store), and keep another as a plain `user`. Then, using JWTs from Module 3:

```bash
# plain user hitting an admin route -> 403 Forbidden
curl -X DELETE http://localhost:3000/authz/users/123 \
  -H "Authorization: Bearer <USER_TOKEN>"

# admin hitting the same route -> 200 { "deleted": "123" }
curl -X DELETE http://localhost:3000/authz/users/123 \
  -H "Authorization: Bearer <ADMIN_TOKEN>"

# no token at all -> 401 (AuthN fails before AuthZ even runs)
curl -X DELETE http://localhost:3000/authz/users/123
```

Confirm the **401 vs 403** distinction: missing/invalid identity is 401; valid identity without permission is 403.

### Try it in the browser (React client)

The `web/` client makes the **401 vs 403 vs 200** distinction tangible: log in, then click each action button and watch the status change with the user's role.

```bash
# terminal 1 — the API
npm run dev
# terminal 2 — the web client
cd web && npm install && npm run dev   # http://localhost:5173
```

Client TODOs: `web/src/api.ts` and **`authHeaders()` in `web/src/App.tsx`** — every `/authz` call is protected, so the client sends `Authorization: Bearer <token>` to prove *who* is asking (the server decides *what* they may do). Log in, then try **Read my profile** (200 for any user), **Write content** (403 unless the role has `content:write`), and **Delete user** (403 unless `admin`). Promote your test user to `admin` in the store and watch the same buttons turn green. Note: without the header you'd get **401**, not 403 — the client-side and server-side halves are distinct.

Commit: `git commit -am "feat: RBAC authorization + web client (module 7)"`

---

## Weaknesses / where to go next

- **RBAC gets coarse.** "Can this user edit *this specific* document?" needs **resource-level / ownership** checks, not just roles. That's **ABAC** (attribute-based) or **ReBAC** (relationship-based, e.g. Google Zanzibar / OpenFGA).
- **Role explosion.** Real orgs sprout dozens of overlapping roles. Permissions-first design and periodic access reviews help.
- **Enforce on the server, always.** Hiding a button in the UI is not authorization. Every protected action must be checked server-side (as you did here).
- **Least privilege & auditing.** Grant the minimum; log authorization decisions for sensitive actions so you can answer "who did what."
- **Token freshness.** If you put roles in a JWT (Module 3), a role change won't take effect until the token refreshes. Short access-token lifetimes or a revocation check keep authorization current.

---

## Concepts complete

You've now built, from scratch and by hand, the full set of authentication and authorization **concepts**:

1. Password hashing → 1b. Basic → 1c. Digest → 2. Sessions → 3. JWT + refresh rotation → 4. MFA → 5. OAuth 2.0 & OIDC (all flows) → 6. Social login → **7. RBAC**.

More importantly, you can explain *why* each step exists and where each one breaks — which is what lets you choose the right tool in real systems.

**But you wouldn't build all of this by hand in production.** The whole point of the concepts was to understand what a real identity platform does for you. So the capstone puts it together the way you'd actually ship it: a full **Next.js** application using **NextAuth (Auth.js)**, **AWS Cognito** (Hosted UI for sign-in/sign-up), and a **DynamoDB** session store — with **multiple relying parties** mapping to the flows you just learned.

Next → **[Module 8: Cognito Capstone — build the real thing](08-Cognito-Capstone)**
