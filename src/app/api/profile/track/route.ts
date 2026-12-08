import { z } from "zod";

import { getSql } from "@/lib/db";
import {
  categorizeDevice,
  categorizeReferrer,
  isBotUserAgent,
  normalizeCountryCode,
} from "@/lib/analytics";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { isSameOriginRequest } from "@/lib/server/http";

const trackSchema = z.object({
  kind: z.enum(["view", "link"]),
  username: z.string().trim().min(3).max(30),
  platform: z.string().trim().max(24).optional(),
  referrer: z.string().trim().max(300).optional(),
});

function isUndefinedColumn(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "42703"
  );
}

async function hashedClientId(request: Request): Promise<string> {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    return Array.from(new Uint8Array(digest))
      .slice(0, 8)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return "local";
  }
}

/**
 * Privacy-conscious beacon endpoint for public profiles.
 *
 * Counts a view once per page load (the browser sends one beacon) and a social
 * link click, into daily aggregate buckets. Bots are ignored, the raw IP is
 * only hashed for the in-memory rate limit, and no personal data is stored.
 * Every response is 204 so the page never waits on analytics.
 */
export async function POST(request: Request): Promise<Response> {
  const noContent = new Response(null, {
    status: 204,
    headers: { "cache-control": "no-store" },
  });

  if (!isSameOriginRequest(request)) {
    return new Response(null, { status: 403 });
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBotUserAgent(userAgent)) return noContent;

  const parsed = trackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return noContent;

  const clientId = await hashedClientId(request);
  const limit = consumeRateLimit(
    `track:${clientId}:${parsed.data.username}`,
    40,
    60_000,
  );
  if (!limit.ok) return noContent;

  const sql = getSql();

  let profileId: string | null = null;
  try {
    const rows = (await sql`
      select id from profiles
      where lower(username) = ${parsed.data.username.toLowerCase()}
        and is_published and is_visible
        and coalesce(moderation_status, 'active') = 'active'
      limit 1
    `) as unknown as Array<{ id: string }>;
    profileId = rows[0]?.id ?? null;
  } catch (error) {
    if (!isUndefinedColumn(error)) throw error;
    const rows = (await sql`
      select id from profiles
      where lower(username) = ${parsed.data.username.toLowerCase()}
        and is_published and is_visible
      limit 1
    `) as unknown as Array<{ id: string }>;
    profileId = rows[0]?.id ?? null;
  }

  if (!profileId) return noContent;

  try {
    if (parsed.data.kind === "link") {
      await sql`
        insert into profile_link_clicks (profile_id, day, platform, clicks)
        values (${profileId}, current_date, ${parsed.data.platform ?? "unknown"}, 1)
        on conflict (profile_id, day, platform) do update
          set clicks = profile_link_clicks.clicks + 1
      `;
    } else {
      const device = categorizeDevice(userAgent);
      const referrer = categorizeReferrer(
        parsed.data.referrer,
        new URL(request.url).host,
      );
      const country = normalizeCountryCode(
        request.headers.get("x-vercel-ip-country") ??
          request.headers.get("cf-ipcountry"),
      );

      await sql`
        insert into profile_analytics (profile_id, day, views)
        values (${profileId}, current_date, 1)
        on conflict (profile_id, day) do update
          set views = profile_analytics.views + 1, updated_at = now()
      `;

      await sql`
        insert into profile_traffic (profile_id, day, referrer, device, country, views)
        values (${profileId}, current_date, ${referrer}, ${device}, ${country}, 1)
        on conflict (profile_id, day, referrer, device, country) do update
          set views = profile_traffic.views + 1
      `;
    }
  } catch (error) {
    // Analytics tables may not be migrated yet; never break a page for it.
    if (!isUndefinedColumn(error) && !(typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "42P01")) {
      throw error;
    }
  }

  return noContent;
}
