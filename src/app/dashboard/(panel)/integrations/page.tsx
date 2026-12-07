import { redirect } from "next/navigation";

import { getSessionProfile } from "@/lib/identity";
import { listIntegrations } from "@/lib/services/profile-service";

export const metadata = {
  title: "Integrations",
  robots: { index: false, follow: false },
};

export default async function IntegrationsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/integrations");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const integrations = await listIntegrations(profile.id);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Integrations
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Connected services
        </h1>
        <p className="mt-1 text-sm text-white/55">
          GitHub, Spotify and Discord connections are planned.
        </p>
      </header>

      {integrations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 px-6 py-10 text-center text-sm text-white/45">
          No integrations connected yet.
        </div>
      ) : (
        <ul className="space-y-2">
          {integrations.map((integration) => (
            <li
              key={integration.id}
              className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3"
            >
              <span className="text-sm text-white/85">{integration.provider}</span>
              <span className="text-xs text-white/45">{integration.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}