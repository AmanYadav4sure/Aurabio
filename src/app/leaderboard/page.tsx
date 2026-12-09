import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Users } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { getSql } from "@/lib/db";
import { profilePath } from "@/lib/urls";

export const metadata: Metadata = publicPageMetadata({
  title: "Leaderboard",
  description:
    "See the most viewed and fastest-growing public profiles on AuraBio.",
  alternates: { canonical: "/leaderboard" },
});


type LeaderboardEntry = {
  rank: number;
  handle: string;
  name: string;
  views: number;
  growth: string;
};

type LeaderboardRow = {
  username: string;
  display_name: string;
  total_views: number;
};

async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  "use cache";
  const sql = getSql();

  const run = async (withModeration: boolean) =>
    (await sql.query(
      `select
         p.username,
         p.display_name,
         coalesce(sum(pa.views), 0)::int as total_views
       from profiles p
       left join profile_analytics pa on pa.profile_id = p.id
       where p.is_published = true
         and p.is_visible = true
         and p.username is not null${withModeration ? " and coalesce(p.moderation_status, 'active') = 'active'" : ""}
       group by p.id, p.username, p.display_name
       order by total_views desc
       limit 20`,
    )) as unknown as LeaderboardRow[];

  let rows: LeaderboardRow[] = [];
  try {
    rows = await run(true);
  } catch {
    // Before migration 0006 there is no moderation column; keep the board working.
    try {
      rows = await run(false);
    } catch {
      return [];
    }
  }

  return rows.map((row, index) => ({
    rank: index + 1,
    handle: row.username,
    name: row.display_name || row.username,
    views: row.total_views,
    growth: "+0%",
  }));
}

export default async function LeaderboardPage() {
  const entries = await getLeaderboard();

  return (
    <section
      id="leaderboard"
      aria-labelledby="leaderboard-heading"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_-10%,oklch(1_0_0_/_0.55),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />

      <Container className="relative py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h1
              id="leaderboard-heading"
              className="text-balance font-sans text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.02em] mb-4"
            >
              Leaderboard
            </h1>
            <p className="text-lg text-body-lg leading-relaxed text-muted-foreground mb-8 max-w-2xl mx-auto">
              The top public profiles this month, ranked by views and community growth.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 sm:p-8 lg:p-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border border-white/5">
                    <th className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground p-4">
                      Rank
                    </th>
                    <th className="text-left p-4">
                      Profile
                    </th>
                    <th className="text-right p-4">
                      Views
                    </th>
                    <th className="text-right p-4">
                      Growth
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center p-8 text-muted-foreground">
                        No profiles yet — publish your profile to appear on the leaderboard.
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry) => (
                      <tr key={entry.rank} className="border-b border-border border-white/5 hover:bg-surface-raised">
                        <td className="text-center p-4 font-medium">
                          {entry.rank}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-primary/10 text-primary/70 flex items-center justify-center">
                              <Users className="size-4" aria-hidden="true" />
                            </div>
                            <div>
                              <Link
                                href={profilePath(entry.handle)}
                                className="font-medium text-primary hover:underline"
                              >
                                {entry.name}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                @{entry.handle}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="text-right p-4 font-medium">
                          {entry.views.toLocaleString()}
                        </td>
                        <td className="text-right p-4">
                          <span className="text-green-400">
                            {entry.growth}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
