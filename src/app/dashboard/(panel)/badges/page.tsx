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
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">Milestones</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">Your badges</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52604e]">
          Badges reflect real progress on your page. Keep building to unlock more.
        </p>
      </header>

      <div className="flex items-center gap-3 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-4">
        <div className="grid size-12 place-items-center rounded-xl bg-[#e9f2df] text-[#141710]">
          <Award className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xl font-semibold text-[#141710]">{earned} / {badges.length}</p>
          <p className="text-xs text-[#52604e]">Milestones earned</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {badges.map((badge) => {
          const unlocked = badge.current >= badge.goal;
          return (
            <article
              key={badge.id}
              className={`rounded-2xl border p-5 ${unlocked ? "border-[#c8d7be] bg-[#f1f7e8]" : "border-[#dce5d1] bg-[#fffef6]"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`grid size-11 place-items-center rounded-xl ${unlocked ? "bg-white text-black" : "bg-[#e9f2df] text-[#52604e]"}`}>
                  {unlocked ? <Award className="size-5" aria-hidden="true" /> : <LockKeyhole className="size-4" aria-hidden="true" />}
                </div>
                {unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e1f1dc] px-2.5 py-1 text-[10px] text-[#216b2b]">
                    <Check className="size-3" aria-hidden="true" /> Earned
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-[#62705e]">{badge.current}/{badge.goal}</span>
                )}
              </div>
              <h2 className="mt-4 text-sm font-medium text-[#141710]">{badge.name}</h2>
              <p className="mt-1 text-xs text-[#52604e]">{badge.description}</p>
              <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#e9f2df]">
                <div className="h-full rounded-full bg-[#26743a]" style={{ width: `${Math.round((badge.current / badge.goal) * 100)}%` }} />
              </div>
              {!unlocked ? (
                <Link href={badge.href} className="mt-4 inline-flex text-xs text-[#354b34] underline-offset-4 hover:text-[#141710] hover:underline">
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
