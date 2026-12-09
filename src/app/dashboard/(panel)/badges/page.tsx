import Link from "next/link";
import { redirect } from "next/navigation";
import { Medal as Award, Check, LockKey as LockKeyhole } from "@phosphor-icons/react/ssr";

import { getSessionProfile } from "@/lib/identity";
import { profileBadges } from "@/lib/badges";
import { getTotalProfileViews } from "@/lib/services/analytics-service";
import { getProfileCounts, loadProfileDocument } from "@/lib/services/profile-service";

export const metadata = {
  title: "Badges",
  robots: { index: false, follow: false },
};

export default async function BadgesPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/badges");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [document, views, counts] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    getTotalProfileViews(profile.id),
    getProfileCounts(profile.id),
  ]);
  if (!document) redirect("/onboarding");
  const badges = profileBadges(document, views, counts.domains);
  const earned = badges.filter((badge) => badge.current >= badge.goal).length;

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">Milestones</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">Your badges</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
          Badges reflect real progress on your page. Keep building to unlock more.
        </p>
      </header>

      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
        <div className="grid size-12 place-items-center rounded-xl bg-white/10 text-white">
          <Award className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xl font-semibold text-white">{earned} / {badges.length}</p>
          <p className="text-xs text-white/45">Milestones earned</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {badges.map((badge) => {
          const unlocked = badge.current >= badge.goal;
          return (
            <article
              key={badge.id}
              className={`rounded-2xl border p-5 ${unlocked ? "border-white/20 bg-white/[0.055]" : "border-white/8 bg-white/[0.025]"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`grid size-11 place-items-center rounded-xl ${unlocked ? "bg-white text-black" : "bg-white/[0.06] text-white/40"}`}>
                  {unlocked ? <Award className="size-5" aria-hidden="true" /> : <LockKeyhole className="size-4" aria-hidden="true" />}
                </div>
                {unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-200">
                    <Check className="size-3" aria-hidden="true" /> Earned
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-white/35">{badge.current}/{badge.goal}</span>
                )}
              </div>
              <h2 className="mt-4 text-sm font-medium text-white">{badge.name}</h2>
              <p className="mt-1 text-xs text-white/45">{badge.description}</p>
              <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-white/70" style={{ width: `${Math.round((badge.current / badge.goal) * 100)}%` }} />
              </div>
              {!unlocked ? (
                <Link href={badge.href} className="mt-4 inline-flex text-xs text-white/70 underline-offset-4 hover:text-white hover:underline">
                  Make progress
                </Link>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
