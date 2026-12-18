import { redirect } from "next/navigation";

import { siteConfig } from "@/config/site";
import { getSessionProfile } from "@/lib/identity";
import {
  challengeName,
  listDomains,
} from "@/lib/services/domain-service";
import { AddDomainForm, VerifyDomainButton } from "./domain-forms";
import { removeDomainAction } from "./actions";

export const metadata = {
  title: "Domains",
  robots: { index: false, follow: false },
};

export default async function DomainsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/domains");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const domains = await listDomains(profile.id);
  const cnameTarget = siteConfig.profileDomain;

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">
          Domains
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">
          Custom domains
        </h1>
        <p className="mt-1 max-w-xl text-sm text-[#52604e]">
          Point a domain you own at your published profile. Ownership is proven
          with a DNS TXT record; HTTPS and hostname registration stay in your
          hosting dashboard.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <h2 className="text-sm font-medium text-[#141710]">Connect a domain</h2>
        <p className="mt-1 text-xs text-[#52604e]">
          Use the bare domain (for example <span className="font-mono">yourname.com</span>).
          You can add up to five.
        </p>
        <div className="mt-3">
          <AddDomainForm />
        </div>
      </section>

      {domains.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dce5d1] px-6 py-10 text-center text-sm text-[#52604e]">
          No custom domains connected yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {domains.map((domain) => (
            <li
              key={domain.id}
              className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-sm text-[#243326]">{domain.hostname}</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase ${
                    domain.verified_at
                      ? "bg-[#e1f1dc] text-[#216b2b]"
                      : "bg-[#e9f2df] text-[#52604e]"
                  }`}
                >
                  {domain.verified_at ? "Verified" : "Pending verification"}
                </span>
              </div>

              {!domain.verified_at ? (
                <div className="mt-4 grid gap-3 text-xs md:grid-cols-2">
                  <div className="rounded-xl border border-[#dce5d1] bg-[#f3f7ed] p-3">
                    <p className="text-[10px] tracking-[0.12em] text-[#62705e] uppercase">
                      1. TXT record (ownership)
                    </p>
                    <dl className="mt-1.5 space-y-1 font-mono text-[11px] text-[#354b34]">
                      <div className="flex gap-2">
                        <dt className="text-[#62705e]">Name</dt>
                        <dd className="truncate">{challengeName(domain.hostname)}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-[#62705e]">Value</dt>
                        <dd className="truncate">{domain.verification_token}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-xl border border-[#dce5d1] bg-[#f3f7ed] p-3">
                    <p className="text-[10px] tracking-[0.12em] text-[#62705e] uppercase">
                      2. CNAME / ALIAS (routing)
                    </p>
                    <dl className="mt-1.5 space-y-1 font-mono text-[11px] text-[#354b34]">
                      <div className="flex gap-2">
                        <dt className="text-[#62705e]">Host</dt>
                        <dd className="truncate">{domain.hostname}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-[#62705e]">Target</dt>
                        <dd className="truncate">{cnameTarget}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[#52604e]">
                  Ownership is verified. Visitors resolve this domain through the
                  shared profile resolver; make sure the hostname and HTTPS
                  are registered in the hosting dashboard.
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!domain.verified_at ? (
                  <VerifyDomainButton hostname={domain.hostname} />
                ) : null}
                <form action={removeDomainAction}>
                  <input type="hidden" name="hostname" value={domain.hostname} />
                  <button
                    type="submit"
                    className="text-[11px] text-[#52604e] underline-offset-4 hover:text-[#af3030] hover:underline"
                  >
                    Remove
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-[11px] leading-relaxed text-[#62705e]">
        This app verifies ownership by looking up the TXT record over DNS. It
        cannot see or issue TLS certificates, and it does not call the hosting
        provider&apos;s API — configure the hostname there as well. A domain is
        never shown as live before verification succeeds.
      </p>
    </div>
  );
}
