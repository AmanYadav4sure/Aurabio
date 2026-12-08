/**
 * Canonical URLs for public profiles.
 *
 * Prompts 29-30 leave room for username.yourdomain.com, but the owner chose
 * path-based addresses, so every link, canonical tag and redirect goes through
 * here and switches in one place if subdomains come later.
 */

import { siteConfig } from "@/config/site";

/**
 * Bare host shown to people, e.g. aurabio.app. No protocol, no trailing slash.
 * Every visible address in the UI comes from here so a domain change is one edit.
 */
export const profileHost = siteConfig.profileDomain
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");

/** Display address for a handle, e.g. aurabio.app/aman. */
export function profileAddress(username: string | null | undefined): string {
  const handle = (username ?? "").trim().toLowerCase();
  return handle ? `${profileHost}/${handle}` : profileHost;
}

/** Path portion of a profile: /username, or / when the handle is missing. */
export function profilePath(username: string | null | undefined): string {
  const handle = (username ?? "").trim().toLowerCase();
  return handle ? `/${encodeURIComponent(handle)}` : "/";
}

/**
 * Absolute canonical URL, always https and without a trailing slash. When the
 * deployment has wildcard subdomains enabled the handle becomes the label;
 * otherwise the path-based address is canonical.
 */
export function profileUrl(username: string | null | undefined): string {
  const handle = (username ?? "").trim().toLowerCase();
  if (!handle) return siteConfig.url;
  if (siteConfig.subdomains) {
    return `https://${handle}.${siteConfig.profileDomain}`;
  }
  return `${siteConfig.url}${profilePath(handle)}`;
}
