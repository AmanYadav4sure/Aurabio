/**
 * Hostname routing for subdomain profiles (prompts 29-30).
 *
 * This module is import-free so the Node tests can exercise it directly. It
 * never trusts a raw Host header for anything beyond identifying which kind of
 * address was requested; the resulting username is validated by the normal
 * username pattern and the profile service still enforces published/visible.
 */

export const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "mail",
  "assets",
  "cdn",
  "static",
  "login",
  "sign-in",
  "sign-up",
  "onboarding",
  "pricing",
  "explore",
  "templates",
  "features",
  "comparison",
  "leaderboard",
  "privacy",
  "terms",
  "design",
  "create",
  "support",
] as const;

const USERNAME_LABEL = /^[a-z0-9][a-z0-9_-]{2,29}$/;

export type HostResolution =
  | { kind: "root"; host: string }
  | { kind: "subdomain"; host: string; username: string }
  | { kind: "custom"; host: string };

/** Lowercase, strip a port and any trailing dot. */
export function normalizeHostname(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
}

/** True for IPv4 and IPv6 literals, which may never be custom domains. */
export function isIpAddress(host: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return host.includes(":");
}

/**
 * Any host owned by the platform itself: the root domain, www, any subdomain,
 * localhost and platform preview hosts. These never become custom domains and
 * are never rewritten by the custom-domain route.
 */
export function isPlatformHost(rawHost: string, rootDomain: string): boolean {
  const host = normalizeHostname(rawHost);
  const root = normalizeHostname(rootDomain);

  if (!host || !root) return true;
  if (host === root || host === `www.${root}` || host.endsWith(`.${root}`)) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".vercel.app")) return true;

  return false;
}

const CONNECTABLE_HOSTNAME = /^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/;

/** Validates a hostname the owner wants to connect to their profile. */
export function checkConnectableDomain(
  rawHost: string,
  rootDomain: string,
): { ok: true } | { ok: false; reason: string } {
  const host = normalizeHostname(rawHost);

  if (!host) return { ok: false, reason: "Enter a domain, like yourname.com." };
  if (host.length > 253) return { ok: false, reason: "That domain is too long." };
  if (isIpAddress(host)) return { ok: false, reason: "IP addresses cannot be connected." };
  if (isPlatformHost(host, rootDomain)) {
    return { ok: false, reason: "That hostname belongs to the platform." };
  }
  if (!host.includes(".") || !CONNECTABLE_HOSTNAME.test(host)) {
    return { ok: false, reason: "Enter a full domain, like yourname.com." };
  }

  return { ok: true };
}

/**
 * Classifies a request host against the configured profile domain.
 * Anything that is not the root domain, a reserved label or a single valid
 * username label is treated as a custom domain and never rewritten.
 */
export function resolveHost(rawHost: string, rootDomain: string): HostResolution {
  const host = normalizeHostname(rawHost);
  const root = normalizeHostname(rootDomain);

  if (!host || !root) return { kind: "root", host };
  if (host === root || host === `www.${root}`) return { kind: "root", host };

  if (host.endsWith(`.${root}`)) {
    const label = host.slice(0, -(root.length + 1));

    if (!label || label.includes(".")) return { kind: "custom", host };
    if ((RESERVED_SUBDOMAINS as readonly string[]).includes(label)) {
      return { kind: "root", host };
    }
    if (!USERNAME_LABEL.test(label)) return { kind: "custom", host };

    return { kind: "subdomain", host, username: label };
  }

  // Local development and platform preview hosts are always the application.
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".vercel.app")
  ) {
    return { kind: "root", host };
  }

  return { kind: "custom", host };
}
