import "server-only";

import { getSql } from "@/lib/db";

export type DailyViews = { day: string; views: number };

export type AnalyticsSummary = {
  totalViews: number;
  days: DailyViews[];
};

/**
 * Real view counts only. A profile with no traffic returns zero and an empty
 * series, and the UI shows an honest empty state rather than invented numbers.
 */
export async function getProfileAnalytics(
  profileId: string,
  dayLimit = 30,
): Promise<AnalyticsSummary> {
  const sql = getSql();

  const [totalRows, dayRows] = await Promise.all([
    sql`select coalesce(sum(views), 0)::int as total from profile_analytics where profile_id = ${profileId}`,
    sql`
      select day::text as day, views
      from profile_analytics
      where profile_id = ${profileId}
      order by day desc
      limit ${dayLimit}
    `,
  ]);

  const days = (dayRows as unknown as DailyViews[]).reverse();

  return {
    totalViews: (totalRows as unknown as Array<{ total: number }>)[0]?.total ?? 0,
    days,
  };
}
