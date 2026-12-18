import Link from "next/link";
import { redirect } from "next/navigation";

import { auth, currentUser } from "@clerk/nextjs/server";
import { getSessionProfile } from "@/lib/identity";
import { getProfileDiscovery } from "@/lib/services/profile-service";
import {
  getAccountOverview,
  getNotificationPrefs,
} from "@/lib/services/settings-service";
import { SettingsForm } from "./settings-form";

export const metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/dashboard/settings");

  const [profile, user] = await Promise.all([getSessionProfile(), currentUser()]);
  if (!profile) redirect("/onboarding");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [prefs, overview, discoverable] = await Promise.all([
    getNotificationPrefs(profile.id),
    getAccountOverview(profile.id),
    getProfileDiscovery(profile.id),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">
          Settings
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-[#52604e]">
          Account details, privacy, notifications and deletion.
        </p>
      </header>

      <section className="grid gap-3 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#52604e] uppercase">
            Email
          </p>
          <p className="mt-1 truncate text-sm text-[#243326]">
            {user?.primaryEmailAddress?.emailAddress ?? "Not available"}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#52604e] uppercase">
            Handle
          </p>
          <p className="mt-1 text-sm text-[#243326]">
            {profile.username ?? "Not set"}
          </p>
          <Link
            href="/dashboard/profile"
            className="mt-1 inline-block text-[11px] text-[#52604e] underline-offset-4 hover:text-[#141710] hover:underline"
          >
            Manage username and profile
          </Link>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#52604e] uppercase">
            Account ID
          </p>
          <p className="mt-1 truncate font-mono text-xs text-[#52604e]">
            {profile.clerk_user_id}
          </p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            href: "/dashboard/integrations",
            label: "Integrations",
            value: `${overview.connectedIntegrations} connected`,
          },
          {
            href: "/dashboard/domains",
            label: "Domains",
            value: `${overview.verifiedDomains} of ${overview.domains} verified`,
          },
          {
            href: "/dashboard/editor",
            label: "Uploads",
            value: `${overview.mediaCount} files`,
          },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-4 transition-colors hover:bg-[#e9f2df]"
          >
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#52604e] uppercase">
              {item.label}
            </p>
            <p className="mt-1 text-sm text-[#354b34]">{item.value}</p>
            <p className="mt-2 text-[11px] text-[#62705e]">Manage →</p>
          </Link>
        ))}
      </section>

      <SettingsForm
        profile={{
          username: profile.username,
          isVisible: profile.is_visible,
          isPublished: profile.is_published,
          discoverable,
        }}
        prefs={prefs}
      />
    </div>
  );
}
