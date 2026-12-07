/**
 * Username rules shared by the client form, the server actions and the tests.
 * Keep this file free of server-only imports.
 */

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;

/** Handles that would collide with real routes or read as official. */
export const RESERVED_USERNAMES = new Set([
  "about",
  "admin",
  "api",
  "aurabio",
  "blog",
  "create",
  "dashboard",
  "design",
  "docs",
  "explore",
  "features",
  "help",
  "legal",
  "login",
  "logout",
  "mail",
  "onboarding",
  "official",
  "privacy",
  "root",
  "settings",
  "sign-in",
  "sign-up",
  "status",
  "support",
  "system",
  "team",
  "templates",
  "terms",
  "verified",
  "www",
]);

export const CATEGORIES = [
  "developer",
  "designer",
  "content-creator",
  "gamer",
  "student",
  "photographer",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  developer: "Developer",
  designer: "Designer",
  "content-creator": "Content creator",
  gamer: "Gamer",
  student: "Student",
  photographer: "Photographer",
  other: "Other",
};

export const THEMES = ["noir", "paper", "slate"] as const;

export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  noir: "Noir",
  paper: "Paper",
  slate: "Slate",
};

/** Lowercase, trim, and drop anything the handle pattern does not allow. */
export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function validateUsername(input: string): string | null {
  const username = normalizeUsername(input);

  if (!username) return "Choose a username.";
  if (username.length < USERNAME_MIN_LENGTH)
    return `Use at least ${USERNAME_MIN_LENGTH} characters.`;
  if (username.length > USERNAME_MAX_LENGTH)
    return `Use at most ${USERNAME_MAX_LENGTH} characters.`;
  if (!/^[a-z][a-z0-9_-]*$/.test(username))
    return "Start with a letter and use letters, numbers, hyphens or underscores.";
  if (RESERVED_USERNAMES.has(username)) return "That username is reserved.";
  if (/--|__/.test(username)) return "Avoid repeated hyphens or underscores.";

  return null;
}

/** Joins the available Clerk name parts into a display name. */
export function deriveDisplayName(user: {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
}): string {
  const full = [user.firstName, user.lastName]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

  if (full) return full;
  if (user.username) return user.username;
  return "New member";
}
