import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowSquareOut, ChartLineUp, Globe, Link as LinkIcon, Sparkle, SquaresFour } from "@phosphor-icons/react/ssr";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { profileBadges } from "@/lib/badges";
import { CopyProfileUrl } from "@/components/dashboard/copy-profile-url";
import { ShareProfile } from "@/components/dashboard/share-profile";
import { siteConfig } from "@/config/site";
import { getSessionProfile } from "@/lib/identity";
import {
  getProfileCounts,
  listIntegrations,
  loadProfileDocument,
} from "@/lib/services/profile-service";
import { getTotalProfileViews } from "@/lib/services/analytics-service";
import { profileUrl } from "@/lib/urls";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardOverviewPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [doc, counts, views, integrations] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    getProfileCounts(profile.id),
    getTotalProfileViews(profile.id),
    listIntegrations(profile.id),
  ]);
  if (!doc) redirect("/onboarding");

  const username = profile.username ?? "";
  const canonicalUrl = profileUrl(username);
  const connected = integrations.filter((row) => row.status === "connected");
  const setup = profileBadges(doc, views, counts.domains).filter((badge) =>
    ["claimed", "portrait", "story", "connected", "live"].includes(badge.id),
  );
  const completed = setup.filter((badge) => badge.current >= badge.goal).length;
  const date = (value: string | null) =>
    value
      ? new Date(value).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : null;

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-[1.7rem] border border-white/10 bg-gradient-to-br from-[#222039]/95 via-[#161924] to-[#101724] p-6 shadow-[0_24px_80px_rgba(0,0,0,.22)] sm:p-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-violet-200 uppercase">
            <Sparkle className="size-3.5" weight="fill" aria-hidden="true" /> Your creative workspace
          </p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white md:text-4xl">
            Welcome back, {profile.display_name.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
            Your page, audience, and creative tools are all here. Keep making it yours.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/editor"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#11121b] shadow-lg shadow-black/15 transition-transform hover:-translate-y-0.5 hover:bg-white/90"
          >
            <Sparkle className="size-4" weight="fill" aria-hidden="true" /> Customize page
          </Link>
          {username ? (
            <Link
              href={`/${username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-medium text-white/85 transition-colors hover:bg-white/[0.12]"
            >
              View page <ArrowSquareOut className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex h-9 cursor-not-allowed items-center rounded-lg border border-white/8 px-4 text-xs font-medium text-white/30">
              Claim a handle to view
            </span>
          )}
        </div>
      </header>

      <section aria-label="Profile snapshot" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total views", value: views, icon: ChartLineUp, note: "Page visits" },
          { label: "Social links", value: counts.socials, icon: LinkIcon, note: "Ways to connect" },
          { label: "Widgets", value: counts.widgets, icon: SquaresFour, note: "On your page" },
          { label: "Domains", value: counts.domains, icon: Globe, note: "Connected domains" },
        ].map((item) => {
          const Icon = item.icon;
          return (
          <div
            key={item.label}
            className="group rounded-[1.35rem] border border-white/10 bg-[#151721]/85 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-violet-300/25 hover:bg-[#1b1d2a]"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-white/55">{item.label}</p>
              <span className="flex size-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200 transition-colors group-hover:bg-violet-300/20"><Icon className="size-[19px]" weight="duotone" aria-hidden="true" /></span>
            </div>
            <p className="mt-3 text-[2rem] leading-none font-semibold tracking-tight text-white">{item.value.toLocaleString()}</p>
            <p className="mt-2 text-[11px] text-white/35">{item.note}</p>
          </div>
        );})}
      </section>

      <section className="rounded-[1.35rem] border border-white/10 bg-[#151721]/85 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Sparkle className="size-4 text-violet-300" weight="fill" aria-hidden="true" /> Make your page yours</h2>
            <p className="mt-1 text-xs text-white/45">{completed} of {setup.length} setup steps complete</p>
          </div>
          <Link href="/dashboard/badges" className="text-xs text-white/65 underline-offset-4 hover:text-white hover:underline">
            View all badges
          </Link>
        </div>
        <div
          role="progressbar"
          aria-label="Profile setup"
          aria-valuenow={completed}
          aria-valuemin={0}
          aria-valuemax={setup.length}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-300 transition-all" style={{ width: `${Math.round((completed / setup.length) * 100)}%` }} />
        </div>
        {completed < setup.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {setup.filter((badge) => badge.current < badge.goal).map((badge) => (
              <Link
                key={badge.id}
                href={badge.href}
                className="rounded-lg border border-white/12 bg-white/[0.035] px-3 py-2 text-xs text-white/70 hover:bg-white/[0.07] hover:text-white"
              >
                {badge.description}
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs text-white/55">Your page is ready to share. Keep building to unlock more milestones.</p>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-white">Your address</h2>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase ${
                  profile.is_published
                    ? "bg-emerald-400/15 text-emerald-200"
                    : "bg-white/10 text-white/55"
                }`}
              >
                {profile.is_published ? "Published" : "Draft"}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
              <span className="min-w-0 break-all font-mono text-sm text-white/85">
                {siteConfig.profileDomain}/{username || "your-handle"}
              </span>
              <CopyProfileUrl url={canonicalUrl} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/45">
              {profile.is_published
                ? "Your profile is live at this address."
                : "Publishing is off, so this address resolves to a 404 for everyone else."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/dashboard/profile"
                className="inline-flex h-8 items-center rounded-lg border border-white/12 bg-white/[0.05] px-3 text-xs text-white/85 hover:bg-white/[0.08]"
              >
                Manage profile
              </Link>
            </div>
          </div>

          <ShareProfile
            url={canonicalUrl}
            username={username}
            displayName={profile.display_name}
            published={profile.is_published && profile.is_visible}
          />

          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
            <h2 className="text-sm font-medium text-white">Recent activity</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/55">
              <li>Profile created {date(profile.created_at) ?? "recently"}.</li>
              <li>Last edited {date(profile.updated_at) ?? "recently"}.</li>
              <li>
                {profile.is_published
                  ? `Published ${date(profile.published_at) ?? "previously"}.`
                  : "Not published yet."}
              </li>
              <li>Visibility is {profile.is_visible ? "on" : "off"}.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
            <h2 className="text-sm font-medium text-white">Integrations</h2>
            {connected.length === 0 ? (
              <p className="mt-2 text-xs text-white/45">
                No integrations connected yet. You can connect a public GitHub
                username from the integrations page.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs text-white/60">
                {connected.map((row) => (
                  <li key={row.provider}>
                    {row.provider}
                    {row.external_account_id ? (
                      <span className="text-white/35"> · @{row.external_account_id}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/dashboard/integrations"
              className="mt-3 inline-flex text-xs text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              Manage integrations
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
            Live preview
          </p>
          <div className="overflow-hidden rounded-2xl border border-white/8 bg-black/20">
            <ProfileRenderer document={doc} interactive={false} />
          </div>
        </div>
      </section>
    </div>
  );
}
