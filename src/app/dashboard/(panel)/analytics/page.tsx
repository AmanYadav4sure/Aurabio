import { redirect } from "next/navigation";

import { getSessionProfile } from "@/lib/identity";
import {
  getProfileAnalytics,
  getTopLinks,
  getTrafficBreakdown,
} from "@/lib/services/analytics-service";

export const metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

const DEVICE_LABELS: Record<string, string> = {
  desktop: "Desktop",
  mobile: "Mobile",
  tablet: "Tablet",
  bot: "Bot",
};

const REFERRER_LABELS: Record<string, string> = {
  direct: "Direct",
  search: "Search",
  social: "Social",
  referral: "Referral",
  other: "Other",
};

function labelFor(kind: "referrer" | "device" | "country", value: string) {
  if (kind === "device") return DEVICE_LABELS[value] ?? value;
  if (kind === "referrer") return REFERRER_LABELS[value] ?? value;
  return value === "unknown" ? "Unknown" : value;
}

function BreakdownList({
  title,
  rows,
  kind,
  note,
}: {
  title: string;
  rows: { label: string; views: number }[];
  kind: "referrer" | "device" | "country";
  note: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.views));

  return (
    <div className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
      <h2 className="text-sm font-medium text-[#141710]">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-xs text-[#52604e]">{note}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-[#354b34]">{labelFor(kind, row.label)}</span>
                <span className="font-mono text-[#52604e]">{row.views}</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#e9f2df]">
                <div
                  className="h-full rounded-full bg-[#4b9148]"
                  style={{ width: `${Math.round((row.views / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AnalyticsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/analytics");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [analytics, traffic, links] = await Promise.all([
    getProfileAnalytics(profile.id),
    getTrafficBreakdown(profile.id),
    getTopLinks(profile.id),
  ]);

  const chartDays = analytics.days.slice(-30);
  const maxDay = Math.max(1, ...chartDays.map((day) => day.views));

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">
          Analytics
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">
          Profile analytics
        </h1>
        <p className="mt-1 text-sm text-[#52604e]">
          Counted once per visitor session on your public page. Only daily
          totals and coarse categories are stored — no IP addresses or raw URLs.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Today", value: analytics.today },
          { label: "Last 7 days", value: analytics.last7 },
          { label: "Last 30 days", value: analytics.last30 },
          { label: "All time", value: analytics.totalViews },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-4"
          >
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#52604e] uppercase">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#141710]">
              {item.value.toLocaleString()}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-[#141710]">Views, last 30 days</h2>
          <span className="font-mono text-[10px] text-[#62705e]">
            {chartDays.length} {chartDays.length === 1 ? "day" : "days"} recorded
          </span>
        </div>
        {chartDays.length === 0 ? (
          <p className="mt-3 text-xs text-[#52604e]">
            No views recorded yet. Publish your profile and share the link — this
            chart fills in from real visits only.
          </p>
        ) : (
          <div className="mt-4 flex h-32 items-end gap-1" aria-hidden="true">
            {chartDays.map((day) => (
              <div
                key={day.day}
                title={`${day.day}: ${day.views}`}
                className="flex-1 rounded-t-sm bg-[#76a56d] transition-colors hover:bg-[#26743a]"
                style={{ height: `${Math.max(4, (day.views / maxDay) * 100)}%` }}
              />
            ))}
          </div>
        )}
        {chartDays.length > 0 ? (
          <div className="mt-2 flex justify-between font-mono text-[10px] text-[#62705e]">
            <span>{chartDays[0]?.day}</span>
            <span>{chartDays[chartDays.length - 1]?.day}</span>
          </div>
        ) : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <BreakdownList
          title="Referrers"
          rows={traffic.referrers}
          kind="referrer"
          note="Appears after the first tracked visit."
        />
        <BreakdownList
          title="Devices"
          rows={traffic.devices}
          kind="device"
          note="Appears after the first tracked visit."
        />
        <BreakdownList
          title="Countries"
          rows={traffic.countries}
          kind="country"
          note="Country comes from a coarse edge header; precise location is never stored."
        />
      </section>

      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <h2 className="text-sm font-medium text-[#141710]">Link clicks</h2>
        {links.length === 0 ? (
          <p className="mt-2 text-xs text-[#52604e]">
            No social link clicks yet. Profiles count a click without blocking
            the visit.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {links.map((link) => (
              <li
                key={link.label}
                className="flex items-center justify-between rounded-xl border border-[#dce5d1] bg-[#f3f7ed] px-3 py-2 text-xs"
              >
                <span className="text-[#354b34]">{link.label}</span>
                <span className="font-mono text-[#52604e]">{link.views}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
