import Link from "next/link";
import { redirect } from "next/navigation";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { CopyProfileUrl } from "@/components/dashboard/copy-profile-url";
import { siteConfig } from "@/config/site";
import { getSessionProfile } from "@/lib/identity";
import { getProfileCounts } from "@/lib/services/profile-service";
import { loadProfileDocument } from "@/lib/services/profile-service";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardOverviewPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [doc, counts] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    getProfileCounts(profile.id),
  ]);
  if (!doc) redirect("/onboarding");

  const username = profile.username ?? "";
  const profileUrl = `${siteConfig.url}/${username}`;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
            Overview
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            {profile.display_name}
          </h1>
          <p className="mt-1 text-sm text-white/55">
            Signed in as{" "}
            <span className="font-mono text-white/80">@{username || "your-handle"}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/editor"
            className="inline-flex h-9 items-center rounded-lg bg-white px-4 text-xs font-medium text-black hover:bg-white/90"
          >
            Open editor
          </Link>
          <Link
            href={username ? `/${username}` : "#"}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-lg border border-white/12 bg-white/[0.05] px-4 text-xs font-medium text-white/85 hover:bg-white/[0.08]"
          >
            View public page
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Sections", value: counts.sections },
          { label: "Social links", value: counts.socials },
          { label: "Widgets", value: counts.widgets },
          { label: "Domains", value: counts.domains },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/8 bg-white/[0.025] p-4"
          >
            <p className="font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-white">{item.value}</p>
          </div>
        ))}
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
              <span className="font-mono text-sm text-white/85">
                {siteConfig.profileDomain}/{username || "your-handle"}
              </span>
              <CopyProfileUrl url={profileUrl} />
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

          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
            <h2 className="text-sm font-medium text-white">Recent activity</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/55">
              <li>Profile saved automatically as you edit.</li>
              <li>
                Visibility is {profile.is_visible ? "on" : "off"} for the public page.
              </li>
              <li>
                {profile.is_published ? "Last published." : "Not published yet."}
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
            <h2 className="text-sm font-medium text-white">Integrations</h2>
            <p className="mt-2 text-xs text-white/45">
              No integrations connected yet. GitHub, Spotify and Discord are
              planned.
            </p>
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
            Preview
          </p>
          <div className="overflow-hidden rounded-2xl border border-white/8 bg-black/20">
            <ProfileRenderer document={doc} interactive={false} />
          </div>
        </div>
      </section>
    </div>
  );
}