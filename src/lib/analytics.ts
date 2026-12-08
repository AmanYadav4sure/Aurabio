/**
 * Coarse analytics classification (prompt 33).
 *
 * Only bucket labels are stored: a referrer category, a device category, a
 * two-letter country and a count. Raw URLs, IP addresses, user agents and
 * precise locations never reach the database. Import-free so the tests can
 * exercise it directly.
 */

export const REFERRER_CATEGORIES = [
  "direct",
  "search",
  "social",
  "referral",
  "other",
] as const;
export type ReferrerCategory = (typeof REFERRER_CATEGORIES)[number];

export const DEVICE_CATEGORIES = ["desktop", "mobile", "tablet", "bot"] as const;
export type DeviceCategory = (typeof DEVICE_CATEGORIES)[number];

const SEARCH_HOSTS = [
  "google.",
  "bing.com",
  "duckduckgo.com",
  "yahoo.",
  "ecosia.org",
  "yandex.",
  "baidu.com",
];

const SOCIAL_HOSTS = [
  "x.com",
  "twitter.com",
  "t.co",
  "instagram.com",
  "tiktok.com",
  "facebook.com",
  "linkedin.com",
  "reddit.com",
  "youtube.com",
  "discord.com",
  "telegram.org",
  "t.me",
  "pinterest.com",
];

const BOT_PATTERN =
  /bot|crawler|spider|crawl|slurp|bingpreview|facebookexternalhit|headless|lighthouse|python-requests|curl|wget|monitor|preview/i;

const TABLET_PATTERN = /ipad|tablet|playbook|silk|(android(?!.*mobile))/i;
const MOBILE_PATTERN = /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  if (userAgent.trim().length < 8) return true;
  return BOT_PATTERN.test(userAgent);
}

export function categorizeDevice(
  userAgent: string | null | undefined,
): DeviceCategory {
  if (isBotUserAgent(userAgent)) return "bot";
  const ua = userAgent ?? "";
  if (TABLET_PATTERN.test(ua)) return "tablet";
  if (MOBILE_PATTERN.test(ua)) return "mobile";
  return "desktop";
}

export function categorizeReferrer(
  rawReferrer: string | null | undefined,
  ownHost?: string | null,
): ReferrerCategory {
  if (!rawReferrer) return "direct";

  let host: string;
  try {
    host = new URL(rawReferrer).hostname.toLowerCase();
  } catch {
    return "other";
  }

  if (ownHost) {
    const own = ownHost.toLowerCase();
    if (host === own || host.endsWith(`.${own}`)) return "direct";
  }

  if (SEARCH_HOSTS.some((needle) => host.includes(needle))) return "search";
  if (SOCIAL_HOSTS.some((needle) => host === needle || host.endsWith(`.${needle}`))) {
    return "social";
  }
  return "referral";
}

/** Coarse country code only; anything unexpected becomes "unknown". */
export function normalizeCountryCode(value: string | null | undefined): string {
  if (!value) return "unknown";
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : "unknown";
}

export type AnalyticsRange = { from: Date; to: Date };

/** Inclusive UTC day window, used for the 7/30-day summaries. */
export function utcDayWindow(days: number, now = new Date()): AnalyticsRange {
  const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (Math.max(1, days) - 1));
  return { from, to };
}
