import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";

import { getSql } from "@/lib/db";
import {
  buildProfileSeed,
  planUserUpdate,
  type ClerkUserLike,
} from "@/lib/identity-core";
import { normalizeUsername, validateUsername } from "@/lib/username";

export type Profile = {
  id: string;
  clerk_user_id: string;
  username: string | null;
  display_name: string;
  bio: string | null;
  category: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  headline: string | null;
  onboarding_completed_at: string | null;
  is_published: boolean;
  is_visible: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  /** Present only when the row was selected from the public column set. */
  is_featured?: boolean;
  is_discoverable?: boolean;
  moderation_status?: "active" | "suspended" | null;
};

const PROFILE_COLUMNS =
  "id, clerk_user_id, username, display_name, bio, category, avatar_url, banner_url, headline, onboarding_completed_at, is_published, is_visible, published_at, created_at, updated_at";

export class UsernameTakenError extends Error {
  constructor() {
    super("That username is already taken.");
    this.name = "UsernameTakenError";
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

function isMissingTable(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "42P01"
  );
}

/** Admin-reserved names, in addition to the static list. */
async function isDatabaseReserved(username: string): Promise<boolean> {
  try {
    const rows = (await getSql()`
      select 1 from reserved_usernames where lower(name) = ${username} limit 1
    `) as unknown as unknown[];
    return rows.length > 0;
  } catch (error) {
    if (isMissingTable(error)) return false;
    throw error;
  }
}

export async function getProfileByClerkId(
  clerkUserId: string,
): Promise<Profile | null> {
  const rows = (await getSql().query(
    `select ${PROFILE_COLUMNS} from profiles where clerk_user_id = $1 limit 1`,
    [clerkUserId],
  )) as unknown as Profile[];

  return rows[0] ?? null;
}

/** Creates the profile row for a Clerk user if it does not exist yet. */
export async function ensureProfile(clerkUserId: string): Promise<Profile> {
  const existing = await getProfileByClerkId(clerkUserId);
  if (existing) return existing;

  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  const seed = buildProfileSeed(user);

  await getSql()`
    insert into profiles (clerk_user_id, display_name, avatar_url)
    values (${clerkUserId}, ${seed.displayName}, ${seed.avatarUrl})
    on conflict (clerk_user_id) do nothing
  `;

  const created = await getProfileByClerkId(clerkUserId);
  if (!created) {
    throw new Error("Could not create the profile row for this account.");
  }

  return created;
}

/**
 * The signed-in person's profile, or null when signed out.
 * The Clerk ID always comes from the session, never from the client.
 */
export async function getSessionProfile(): Promise<Profile | null> {
  const { userId } = await auth();
  if (!userId) return null;

  return ensureProfile(userId);
}

export async function isUsernameAvailable(
  rawUsername: string,
): Promise<boolean> {
  const username = normalizeUsername(rawUsername);
  if (validateUsername(username)) return false;
  if (await isDatabaseReserved(username)) return false;

  const rows = (await getSql()`
    select 1
    from profiles
    where lower(username) = ${username}
    limit 1
  `) as unknown as unknown[];

  return rows.length === 0;
}

export async function claimUsername(
  clerkUserId: string,
  rawUsername: string,
): Promise<string> {
  const username = normalizeUsername(rawUsername);
  const problem = validateUsername(username);
  if (problem) throw new Error(problem);
  if (await isDatabaseReserved(username)) {
    throw new Error("That username is reserved.");
  }

  try {
    const sql = getSql();
    const rows = (await sql.query(
      "select username from profiles where clerk_user_id = $1 limit 1",
      [clerkUserId],
    )) as unknown as Array<{ username: string | null }>;

    const previous = rows[0]?.username ?? null;

    if (previous && previous !== username) {
      await sql.query(
        `insert into username_history (profile_id, username)
         select id, $1 from profiles where clerk_user_id = $2
         on conflict (lower(username)) do nothing`,
        [previous, clerkUserId],
      );
      // Free the old handle if someone else later claims it.
      await sql.query(
        `delete from username_history
          where lower(username) = $1
            and profile_id = (select id from profiles where clerk_user_id = $2)`,
        [username, clerkUserId],
      );
    }

    const updated = (await sql.query(
      "update profiles set username = $1, updated_at = now() where clerk_user_id = $2 returning username",
      [username, clerkUserId],
    )) as unknown as Array<{ username: string }>;

    const row = updated[0];
    if (!row) throw new Error("Profile not found.");
    return row.username;
  } catch (error) {
    if (isUniqueViolation(error)) throw new UsernameTakenError();
    throw error;
  }
}

export type OnboardingFields = {
  displayName?: string;
  category?: string;
  theme?: string;
  avatarUrl?: string;
  bio?: string;
  complete?: boolean;
};

/**
 * Updates onboarding fields for the signed-in person, scoped by Clerk user ID.
 * Never accepts a profile ID from the browser.
 */
export async function saveOnboardingFields(
  clerkUserId: string,
  fields: OnboardingFields,
): Promise<Profile> {
  const sets: string[] = [];
  const values: unknown[] = [];

  const push = (column: string, value: unknown) => {
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  };

  if (fields.displayName !== undefined) push("display_name", fields.displayName);
  if (fields.category !== undefined) push("category", fields.category);
  if (fields.avatarUrl !== undefined) push("avatar_url", fields.avatarUrl);
  if (fields.bio !== undefined) push("bio", fields.bio);

  sets.push("updated_at = now()");
  if (fields.complete) {
    sets.push("onboarding_completed_at = coalesce(onboarding_completed_at, now())");
  }

  values.push(clerkUserId);

  const query = `update profiles set ${sets.join(", ")} where clerk_user_id = $${values.length} returning ${PROFILE_COLUMNS}`;
  const rows = (await getSql().query(query, values)) as unknown as Profile[];

  if (!rows[0]) throw new Error("Profile not found.");

  if (fields.category !== undefined || fields.theme !== undefined) {
    const profile = rows[0];
    await getSql()`
      insert into profile_themes (profile_id, preset)
      values (${profile.id}, ${fields.theme ?? "noir"})
      on conflict (profile_id) do update
        set preset = excluded.preset, updated_at = now()
    `;
  }

  return rows[0];
}

/** Stored theme preset for a profile, or null before onboarding. */
export async function getProfileTheme(profileId: string): Promise<string | null> {
  const rows = (await getSql()
    `select preset from profile_themes where profile_id = ${profileId} limit 1`) as unknown as Array<{
    preset: string;
  }>;

  return rows[0]?.preset ?? null;
}

/** Webhook: creates the profile row for a newly registered Clerk user. */
export async function syncUserCreated(
  clerkUserId: string,
  user: ClerkUserLike,
): Promise<void> {
  const seed = buildProfileSeed(user);

  await getSql()`
    insert into profiles (clerk_user_id, display_name, avatar_url)
    values (${clerkUserId}, ${seed.displayName}, ${seed.avatarUrl})
    on conflict (clerk_user_id) do nothing
  `;
}

/** Webhook: mirrors name/avatar until the person finishes onboarding. */
export async function syncUserUpdated(
  clerkUserId: string,
  user: ClerkUserLike,
): Promise<void> {
  const profile = await getProfileByClerkId(clerkUserId);
  if (!profile) {
    await syncUserCreated(clerkUserId, user);
    return;
  }

  const patch = planUserUpdate(profile, user);
  const entries = Object.entries(patch);
  if (entries.length === 0) return;

  const sets = entries.map(([key], index) => {
    const column = key === "displayName" ? "display_name" : "avatar_url";
    return `${column} = $${index + 1}`;
  });

  const values = [...entries.map(([, value]) => value), clerkUserId];
  const query = `update profiles set ${sets.join(", ")}, updated_at = now() where clerk_user_id = $${values.length}`;

  await getSql().query(query, values);
}

/** Webhook: deleting the profile cascades to every related table. */
export async function syncUserDeleted(clerkUserId: string): Promise<void> {
  await getSql()`delete from profiles where clerk_user_id = ${clerkUserId}`;
}
