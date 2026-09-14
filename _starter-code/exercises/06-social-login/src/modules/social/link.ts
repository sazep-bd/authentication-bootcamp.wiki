import { store, User } from "../../store";

/**
 * Find-or-create a local user for a federated identity.
 * IMPORTANT: match on (provider, providerUserId), NOT email.
 */
export function upsertFederatedUser(input: {
  provider: string; // "google" | "facebook"
  providerUserId: string; // the provider's stable `sub`/id
  email?: string;
}): User {
  // TODO(you):
  // 1. const existing = store.findUserByFederated(provider, providerUserId)
  //    -> if found, return it
  // 2. (optional) if input.email, try store.findUserByEmail to LINK to an
  //    existing local account -> set user.federated[provider] = providerUserId,
  //    store.updateUser(user), return it
  // 3. otherwise create a new user:
  //    store.createUser({ email: input.email ?? `${provider}:${providerUserId}`,
  //                       federated: { [provider]: providerUserId } })
  void input;
  void store;
  throw new Error("not implemented");
}
