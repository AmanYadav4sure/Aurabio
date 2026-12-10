import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { getSql } from "@/lib/db";
import { profilePath } from "@/lib/urls";

import "./leaderboard.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Leaderboard",
  description: "Discover the most-viewed public profiles on AuraBio.",
  alternates: { canonical: "/leaderboard" },
});
type LeaderboardEntry = {
  rank: number;
  handle: string;
  name: string;
  views: number;
};

type LeaderboardRow = {
  username: string;
  display_name: string;
  total_views: number;
};

async function getLeaderboard(): Promise<LeaderboardEntry[] | null> {
  "use cache";

  const run = async (withModeration: boolean) =>
    (await getSql().query(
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
  } catch (error) {
    if (!error || typeof error !== "object" || !("code" in error) || error.code !== "42703") return null;
    // Before migration 0006 there is no moderation column; keep the board working.
    try {
      rows = await run(false);
    } catch {
      return null;
    }
  }

  return rows.map((row, index) => ({
    rank: index + 1,
    handle: row.username,
    name: row.display_name || row.username,
    views: row.total_views,
  }));
}

export default async function LeaderboardPage() {
  const entries = await getLeaderboard();

  return (
    <section id="leaderboard" aria-labelledby="leaderboard-heading" className="leaderboard-page">
      <header className="leaderboard-hero">
        <Container>
          <h1 id="leaderboard-heading">AuraBio<br /><em>Leaderboard.</em></h1>
          <p>Discover the most-viewed public profiles, ranked by all-time views.</p>
        </Container>
      </header>

      <Container>
        <div className="leaderboard-board">
          <header className="leaderboard-board__heading">
            <h2 id="leaderboard-ranks">Top public profiles</h2>
          </header>
          {entries?.length ? (
            <table aria-labelledby="leaderboard-ranks">
              <thead>
                <tr><th scope="col">Rank</th><th scope="col">Profile</th><th scope="col">Views</th></tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.handle} data-podium={entry.rank <= 3}>
                    <th scope="row"><span className="leaderboard-rank">{entry.rank}</span></th>
                    <td>
                      <Link href={profilePath(entry.handle)} prefetch={false} className="leaderboard-profile">
                        <span className="leaderboard-profile__initial" aria-hidden="true">{entry.name.trim().charAt(0).toUpperCase()}</span>
                        <span className="leaderboard-profile__identity">
                          <span>{entry.name}</span>
                          <span className="leaderboard-profile__handle">@{entry.handle}</span>
                        </span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    </td>
                    <td className="leaderboard-views">{entry.views.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="leaderboard-empty">
              {entries === null ? (
                <p>Rankings are temporarily unavailable. Please check back later.</p>
              ) : (
                <>
                  <p>No public profiles yet. Publish yours to appear on the leaderboard.</p>
                  <Link href="/create" className={buttonVariants({ variant: "outline", size: "lg" })}>
                    Create your page <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
