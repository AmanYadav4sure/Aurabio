import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowSquareOut,
  ChartBar,
  CheckCircle,
  GithubLogo,
  Globe,
  Link as LinkIcon,
  PencilSimple,
  SquaresFour,
} from "@phosphor-icons/react/ssr";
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
const panel =
  "rounded-2xl border border-[var(--workspace-border)] bg-[#fffef6] p-4 shadow-[0_12px_32px_-28px_#1c4d22] sm:p-5";
const action =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--workspace-border)] bg-[#fffef6] px-3.5 text-sm font-medium text-[var(--workspace-ink)] transition-colors hover:bg-[#e9f2df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26743a]";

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
  const canonicalUrl = username ? profileUrl(username) : "";
  const publicPage =
    profile.is_published && profile.is_visible && Boolean(username);
  const setup = profileBadges(doc, views, counts.domains).filter((badge) =>
    ["claimed", "portrait", "story", "connected", "live"].includes(badge.id),
  );
  const completed = setup.filter((badge) => badge.current >= badge.goal).length;
  const pending = setup.filter((badge) => badge.current < badge.goal);
  const github = integrations.find((row) => row.provider === "github");
  const date = (value: string) =>
    new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const events = [
    { title: "Profile created", at: profile.created_at },
    profile.updated_at !== profile.created_at && {
      title: "Profile updated",
      at: profile.updated_at,
    },
    profile.published_at && {
      title: "Profile published",
      at: profile.published_at,
    },
  ].filter((event): event is { title: string; at: string } => Boolean(event));

  return (
    <div
      data-dashboard-overview
      className="space-y-5 pb-8 text-[var(--workspace-ink)]"
    >
      <header className="flex flex-wrap items-end justify-between gap-5 pb-2">
        <div>
          <h1 className="text-[clamp(1.8rem,3vw,2.15rem)] leading-tight font-semibold tracking-tight">
            Welcome back,{" "}
            {profile.display_name?.trim().split(/\s+/)[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-[var(--workspace-muted)]">
            Manage your page, content, and audience.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/editor"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#174d16] px-4 text-sm font-medium text-white transition-colors hover:bg-[#256f24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26743a]"
          >
            <PencilSimple className="size-4" aria-hidden="true" />
            Customize page
          </Link>
          {publicPage ? (
            <Link
              href={`/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className={action}
            >
              View page <ArrowSquareOut className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link href="/dashboard/profile" className={action}>
              Publish page
            </Link>
          )}
        </div>
      </header>

      <section
        aria-label="Profile snapshot"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {[
          {
            label: "Total views",
            value: views,
            icon: ChartBar,
            detail: "Public page views",
          },
          {
            label: "Social links",
            value: counts.socials,
            icon: LinkIcon,
            detail: "On your page",
          },
          {
            label: "Widgets",
            value: counts.widgets,
            icon: SquaresFour,
            detail: "On your page",
          },
          {
            label: "Domains",
            value: counts.domains,
            icon: Globe,
            detail: "Connected domains",
          },
        ].map(({ label, value, icon: Icon, detail }) => (
          <div key={label} className={`${panel} min-w-0`}>
            <div className="flex items-center gap-2 text-xs font-medium text-[#3f3b43]">
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {label}
            </div>
            <p className="mt-3 text-[1.9rem] leading-none font-semibold tabular-nums tracking-tight">
              {value.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-[var(--workspace-muted)]">
              {detail}
            </p>
          </div>
        ))}
      </section>

      <section className={panel} aria-labelledby="setup-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="setup-title"
              className="flex items-center gap-2 text-base font-semibold"
            >
              {completed === setup.length ? (
                <>
                  <CheckCircle
                    className="size-5 text-[#4a785d]"
                    aria-hidden="true"
                  />
                  Your page is ready.
                </>
              ) : (
                "Finish setting up your page."
              )}
            </h2>
            {pending.length > 0 && (
              <p className="mt-0.5 text-xs text-[var(--workspace-muted)]">
                {completed} of {setup.length} steps complete
              </p>
            )}
          </div>
          <Link
            href={pending.length ? "/dashboard/badges" : "/dashboard/profile"}
            className="text-sm font-medium text-[#226c2b] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26743a]"
          >
            {pending.length ? "View remaining steps" : "Manage page"}
          </Link>
        </div>
        {pending.length > 0 && (
          <>
            <div
              role="progressbar"
              aria-label="Profile setup"
              aria-valuenow={completed}
              aria-valuemin={0}
              aria-valuemax={setup.length}
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e0edc9]"
            >
              <div
                className="h-full rounded-full bg-[#26743a]"
                style={{
                  width: `${Math.round((completed / setup.length) * 100)}%`,
                }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {pending.map((badge) => (
                <Link
                  key={badge.id}
                  href={badge.href}
                  className="text-xs text-[#52604e] underline-offset-4 hover:text-[#226c2b] hover:underline"
                >
                  {badge.description}
                </Link>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,35%)]">
        <div className="min-w-0 space-y-4">
          <section className={panel} aria-labelledby="address-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="address-title" className="text-base font-semibold">
                Your page
              </h2>
              <span
                className={`rounded-md px-2 py-1 text-xs font-medium ${publicPage ? "bg-[#eaf5ee] text-[#286344]" : "bg-[#f2f0f3] text-[#5d5661]"}`}
              >
                {publicPage
                  ? "Published"
                  : profile.is_published
                    ? "Hidden"
                    : "Draft"}
              </span>
            </div>
            <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--workspace-border)] bg-[#fafafa] px-3 py-2">
              <span className="min-w-0 break-all font-mono text-xs sm:text-sm">
                {siteConfig.profileDomain}/{username || "your-handle"}
              </span>
              {username && <CopyProfileUrl url={canonicalUrl} />}
            </div>
            <p className="mt-2 text-xs text-[var(--workspace-muted)]">
              {publicPage
                ? "Your page is live at this address."
                : profile.is_published
                  ? "Your page is hidden from visitors."
                  : "Publish your page to make this address public."}
            </p>
            <Link href="/dashboard/profile" className={`${action} mt-3`}>
              Manage profile
            </Link>
          </section>
          <ShareProfile
            url={canonicalUrl}
            username={username}
            displayName={profile.display_name}
            published={publicPage}
          />
          <section className={panel} aria-labelledby="activity-title">
            <h2 id="activity-title" className="text-base font-semibold">
              Recent activity
            </h2>
            <ol className="mt-3 divide-y divide-[var(--workspace-border)]">
              {events.map((event) => (
                <li
                  key={event.title}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span>{event.title}</span>
                  <time
                    dateTime={event.at}
                    className="shrink-0 text-xs text-[var(--workspace-muted)]"
                  >
                    {date(event.at)}
                  </time>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-[var(--workspace-muted)]">
              Visibility is {profile.is_visible ? "on" : "off"}.
            </p>
          </section>
          <section className={panel} aria-labelledby="integrations-title">
            <h2 id="integrations-title" className="text-base font-semibold">
              Integrations
            </h2>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GithubLogo className="size-5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">
                    GitHub{" "}
                    <span className="font-normal text-[var(--workspace-muted)]">
                      ·{" "}
                      {github?.status === "connected"
                        ? "Connected"
                        : "Not connected"}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--workspace-muted)]">
                    {github?.status === "connected" &&
                    github.external_account_id
                      ? `@${github.external_account_id}`
                      : "Show public repositories on your page."}
                  </p>
                </div>
              </div>
              <Link href="/dashboard/integrations" className={action}>
                {github?.status === "connected" ? "Manage" : "Connect"}
              </Link>
            </div>
          </section>
        </div>
        <section
          className={`${panel} min-w-0 self-start p-3!`}
          aria-labelledby="preview-title"
        >
          <div className="flex items-center justify-between gap-2 px-1 pb-3">
            <h2 id="preview-title" className="text-base font-semibold">
              Live preview
            </h2>
            {publicPage && (
              <Link
                href={`/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#226c2b] hover:underline"
              >
                Open page{" "}
                <ArrowSquareOut
                  className="inline size-3.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>
          <div
            className="max-h-[680px] overflow-y-auto rounded-lg border border-[var(--workspace-border)] bg-[#ece9ee]"
            aria-label="Saved profile preview"
            tabIndex={0}
          >
            <ProfileRenderer
              document={doc}
              interactive={false}
              compact
              trackInteractions={false}
            />
          </div>
          {!publicPage && (
            <p className="px-1 pt-2 text-xs text-[var(--workspace-muted)]">
              Preview only. Your page is not publicly available.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
