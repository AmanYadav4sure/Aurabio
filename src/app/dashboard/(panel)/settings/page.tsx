import { redirect } from "next/navigation";

import { auth, currentUser } from "@clerk/nextjs/server";
import { getSessionProfile } from "@/lib/identity";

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

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Settings
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Account settings
        </h1>
      </header>

      <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 space-y-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
            Email
          </p>
          <p className="mt-1 text-sm text-white/85">
            {user?.primaryEmailAddress?.emailAddress ?? "Not available"}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
            Handle
          </p>
          <p className="mt-1 text-sm text-white/85">
            {profile.username ?? "Not set"}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
            Account ID
          </p>
          <p className="mt-1 font-mono text-xs text-white/55">{profile.clerk_user_id}</p>
        </div>
      </section>
    </div>
  );
}