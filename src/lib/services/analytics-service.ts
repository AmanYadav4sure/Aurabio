import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getSql } from "@/lib/db";

export type DailyViews = { day: string; views: number };

export type AnalyticsSummary = {
  totalViews: number;
  today: number;
  last7: number;
  last30: number;
  days: DailyViews[];
};

export type BreakdownRow = { label: string; views: number };

function isMissingRelation(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = (error as { code?: string }).code;
  return code === "42P01" || code === "42703";
}

async function safeQuery<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    // Analytics is additive; a database without migration 0006 still renders.
    if (isMissingRelation(error)) return fallback;
    throw error;
  }
}

/**
 * Total public views for one profile, used by the views widget. Cached for a
 * short window because it is rendered on every public page load; the counter
 * itself is updated from the tracking endpoint.
 */
export async function getTotalProfileViews(profileId: string): Promise<number> {
  "use cache";
  cacheTag(`profile-views:${profileId}`);
  cacheLife("minutes");

  const rows = (await getSql()`
    select coalesce(sum(views), 0)::int as total
    from profile_analytics
    where profile_id = ${profileId}
  `) as unknown as Array<{ total: number }>;

  return rows[0]?.total ?? 0;
}

/**
 * Real view counts only. A profile with no traffic returns zero and an empty
 * series, and the UI shows an honest empty state rather than invented numbers.
 */
export async function getProfileAnalytics(
  profileId: string,
  dayLimit = 30,
): Promise<AnalyticsSummary> {
  const sql = getSql();

  const [summaryRows, dayRows] = await Promise.all([
    safeQuery(
      async () =>
        (await sql`
          select
            coalesce(sum(views), 0)::int as total,
            coalesce(sum(case when day = current_date then views else 0 end), 0)::int as today,
            coalesce(sum(case when day >= current_date - 6 then views else 0 end), 0)::int as last7,
            coalesce(sum(case when day >= current_date - 29 then views else 0 end), 0)::int as last30
          from profile_analytics
          where profile_id = ${profileId}
        `) as unknown as Array<{
          total: number;
          today: number;
          last7: number;
          last30: number;
        }>,
      [{ total: 0, today: 0, last7: 0, last30: 0 }],
    ),
    safeQuery(
      async () =>
        (await sql`
          select day::text as day, views
          from profile_analytics
          where profile_id = ${profileId}
          order by day desc
          limit ${dayLimit}
        `) as unknown as DailyViews[],
      [],
    ),
  ]);

  const summary = summaryRows[0] ?? { total: 0, today: 0, last7: 0, last30: 0 };

  return {
    totalViews: summary.total,
    today: summary.today,
    last7: summary.last7,
    last30: summary.last30,
    days: dayRows.reverse(),
  };
}

/** Referrer, device and country buckets for the last `days` (coarse only). */
export async function getTrafficBreakdown(
  profileId: string,
  days = 30,
): Promise<{
  referrers: BreakdownRow[];
  devices: BreakdownRow[];
  countries: BreakdownRow[];
}> {
  const sql = getSql();
  const window = Math.min(90, Math.max(1, Math.trunc(days)));

  const bucket = (column: "referrer" | "device" | "country") =>
    safeQuery(
      async () =>
        (await sql.query(
          `select ${column} as label, sum(views)::int as views
             from profile_traffic
            where profile_id = $1 and day >= current_date - ($2::int - 1)
            group by ${column}
            order by views desc
            limit 8`,
          [profileId, window],
        )) as unknown as BreakdownRow[],
      [],
    );

  const [referrers, devices, countries] = await Promise.all([
    bucket("referrer"),
    bucket("device"),
    bucket("country"),
  ]);

  return { referrers, devices, countries };
}

/** Most clicked social platforms over the last `days`. */
export async function getTopLinks(
  profileId: string,
  days = 30,
  limit = 5,
): Promise<BreakdownRow[]> {
  const sql = getSql();
  const window = Math.min(90, Math.max(1, Math.trunc(days)));

  return safeQuery(
    async () =>
      (await sql.query(
        `select platform as label, sum(clicks)::int as views
           from profile_link_clicks
          where profile_id = $1 and day >= current_date - ($2::int - 1)
          group by platform
          order by views desc
          limit $3`,
        [profileId, window, Math.min(10, Math.max(1, limit))],
      )) as unknown as BreakdownRow[],
    [],
  );
}
