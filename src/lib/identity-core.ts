/**
 * Pure identity helpers shared by the webhook handler, the server actions and
 * the tests. No database or framework imports so it can run under `node --test`.
 */

export type ClerkUserLike = {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  imageUrl?: string | null;
};

export type ProfileSnapshot = {
  display_name: string;
  avatar_url: string | null;
  onboarding_completed_at: string | null;
};

export function deriveDisplayName(user: ClerkUserLike): string {
  const full = [user.firstName, user.lastName]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

  if (full) return full;
  if (user.username) return user.username;
  return "New member";
}

export function buildProfileSeed(user: ClerkUserLike): {
  displayName: string;
  avatarUrl: string | null;
} {
  return {
    displayName: deriveDisplayName(user),
    avatarUrl: user.imageUrl?.trim() || null,
  };
}

/**
 * Decides which Clerk fields may overwrite profile data.
 *
 * Once onboarding is complete the person's own choices win, and an uploaded
 * avatar is never replaced. Returns an empty object when nothing changes, so
 * repeated `user.updated` deliveries are no-ops.
 */
export function planUserUpdate(
  profile: ProfileSnapshot,
  user: ClerkUserLike,
): { displayName?: string; avatarUrl?: string } {
  const patch: { displayName?: string; avatarUrl?: string } = {};

  if (!profile.onboarding_completed_at) {
    const nextName = deriveDisplayName(user);
    if (nextName && nextName !== profile.display_name) {
      patch.displayName = nextName;
    }
  }

  const nextAvatar = user.imageUrl?.trim() || null;
  if (!profile.avatar_url && nextAvatar) {
    patch.avatarUrl = nextAvatar;
  }

  return patch;
}
