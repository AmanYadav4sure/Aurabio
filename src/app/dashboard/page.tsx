import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CopyProfileUrl } from "@/components/dashboard/copy-profile-url";
import { ProfileCard } from "@/components/landing/profile-card";
import { siteConfig } from "@/config/site";
import { getSessionProfile } from "@/lib/identity";
import { CATEGORY_LABELS, type Category } from "@/lib/username";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const profile = await getSessionProfile();

  if (!profile) redirect("/sign-in?redirect_url=/dashboard");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const username = profile.username ?? "";
  const profileUrl = `${siteConfig.url}/${username}`;
  const categoryLabel =
    profile.category && profile.category in CATEGORY_LABELS
      ? CATEGORY_LABELS[profile.category as Category]
      : "Your work";

  return (
    <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 md:px-6 md:py-16">
      <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        Dashboard
      </p>
      <h1 className="mt-3 font-display text-4xl leading-[0.98] tracking-[-0.02em] text-balance md:text-5xl">
        Your page is set up.
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Signed in as {profile.display_name}. This is the account behind{" "}
        <span className="font-mono text-foreground">@{username}</span>.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex flex-col gap-4">
          <section
            aria-labelledby="address-heading"
            className="rounded-2xl border border-border bg-surface/40 p-5"
          >
            <h2
              id="address-heading"
              className="text-sm font-medium text-foreground"
            >
              Your address
            </h2>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
              <span className="font-mono text-sm text-foreground">
                {siteConfig.profileDomain}/{username}
              </span>
              <CopyProfileUrl url={profileUrl} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Publishing is not open yet, so this address resolves to a 404 for
              everyone else. Nothing about your page is public.
            </p>
          </section>

          <section
            aria-labelledby="status-heading"
            className="rounded-2xl border border-border bg-surface/40 p-5"
          >
            <h2 id="status-heading" className="text-sm font-medium text-foreground">
              Status
            </h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  term: "Onboarding",
                  detail: "Complete",
                },
                {
                  term: "Visibility",
                  detail: "Private",
                },
                {
                  term: "Analytics",
                  detail: "Starts on publish",
                },
              ].map((item) => (
                <div
                  key={item.term}
                  className="rounded-lg border border-border bg-background px-3 py-2.5"
                >
                  <dt className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                    {item.term}
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            aria-labelledby="next-heading"
            className="rounded-2xl border border-border bg-surface/40 p-5"
          >
            <h2 id="next-heading" className="text-sm font-medium text-foreground">
              What comes next
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                Editing links, sections and music is the next build. Your badge
                shows <span className="text-foreground">{categoryLabel}</span>.
              </li>
              <li>
                Want a different handle? Choose it in the onboarding form before
                your page is public.
              </li>
            </ul>
            <Link
              href="/templates"
              className="mt-4 inline-flex text-sm text-foreground underline-offset-4 hover:underline"
            >
              Look at the templates again
            </Link>
          </section>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
            Preview
          </p>
          <ProfileCard
            index={0}
            verified={false}
            avatarUrl={profile.avatar_url}
            profile={{
              handle: username,
              name: profile.display_name,
              bio: profile.bio ?? undefined,
              tags: [categoryLabel],
            }}
          />
        </div>
      </div>
    </div>
  );
}
