import { redirect } from "next/navigation";

import { getSessionProfile } from "@/lib/identity";
import { getProfileAnalytics } from "@/lib/services/analytics-service";

export const metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

export default async function AnalyticsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/analytics");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const analytics = await getProfileAnalytics(profile.id);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Analytics
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Profile analytics
        </h1>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total views", value: analytics.totalViews },
          { label: "Days tracked", value: analytics.days.length },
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
      <p className="text-xs text-white/40">
        Counts are recorded when the public profile is viewed after publishing.
      </p>
    </div>
  );
}