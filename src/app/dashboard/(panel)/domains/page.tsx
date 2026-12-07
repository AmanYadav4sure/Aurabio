import { redirect } from "next/navigation";

import { getSessionProfile } from "@/lib/identity";
import { listDomains } from "@/lib/services/domain-service";

export const metadata = {
  title: "Domains",
  robots: { index: false, follow: false },
};

export default async function DomainsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/domains");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const domains = await listDomains(profile.id);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Domains
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Custom domains
        </h1>
        <p className="mt-1 text-sm text-white/55">
          Connect a domain you own to your published profile.
        </p>
      </header>

      {domains.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 px-6 py-10 text-center text-sm text-white/45">
          No custom domains connected yet.
        </div>
      ) : (
        <ul className="space-y-2">
          {domains.map((domain) => (
            <li
              key={domain.id}
              className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3"
            >
              <span className="font-mono text-sm text-white/85">{domain.hostname}</span>
              <span className="text-xs text-white/45">
                {domain.verified_at ? "Verified" : "Pending verification"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}