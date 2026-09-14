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
  void roles;
  void permission;
  void ROLE_PERMISSIONS;
  return false;
}
