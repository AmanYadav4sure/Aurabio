import "server-only";

import { AppError } from "@/lib/server/errors";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

/**
 * A small fixed-window limiter. It lives in memory per server instance, which
 * is enough to blunt accidental save loops and upload abuse. A multi-instance
 * deployment should move this to a shared store later; the call sites do not
 * need to change.
 */
export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > MAX_BUCKETS) prune(now);
    return { ok: true, retryAfter: 0 };
  }

  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { ok: true, retryAfter: 0 };
}

export function enforceRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): void {
  const result = consumeRateLimit(key, limit, windowMs);
  if (!result.ok) {
    throw new AppError(
      429,
      `Too many requests. Try again in ${result.retryAfter} seconds.`,
      "rate_limited",
    );
  }
}

function prune(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
