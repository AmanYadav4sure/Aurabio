/**
 * Canonical URLs for public profiles.
 *
 * Prompts 29-30 leave room for username.yourdomain.com, but the owner chose
 * path-based addresses, so every link, canonical tag and redirect goes through
 * here and switches in one place if subdomains come later.
 */

import { siteConfig } from "@/config/site";

/** Path portion of a profile: /username, or / when the handle is missing. */
export function profilePath(username: string | null | undefined): string {
  const handle = (username ?? "").trim().toLowerCase();
  return handle ? `/${encodeURIComponent(handle)}` : "/";
}

/** Absolute canonical URL, always https and without a trailing slash. */
export function profileUrl(username: string | null | undefined): string {
  return `${siteConfig.url}${profilePath(username)}`;
}
