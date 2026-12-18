import { redirect } from "next/navigation";

import { DarkButton } from "@/components/dashboard/form-controls";
import { getSessionProfile } from "@/lib/identity";
import { INTEGRATION_PROVIDERS } from "@/lib/integrations/registry";
import { listIntegrations } from "@/lib/services/profile-service";
import { GithubConnectForm } from "./github-form";
import { disconnectIntegration } from "./actions";

export const metadata = {
  title: "Integrations",
  robots: { index: false, follow: false },
};

/**
 * Every provider the platform knows about, with an honest state: connected,
 * available by username, or waiting for OAuth credentials this deployment does
 * not have. No provider is shown as working when it is not.
 */
export default async function IntegrationsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/integrations");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const integrations = await listIntegrations(profile.id);
  const byProvider = new Map(integrations.map((row) => [row.provider, row]));

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">
          Integrations
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">
          Connected services
        </h1>
        <p className="mt-1 max-w-xl text-sm text-[#52604e]">
          Public, read-only data only. Manual social links always work; an
          integration adds live data where the provider&apos;s API supports it.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        {INTEGRATION_PROVIDERS.map((provider) => {
          const row = byProvider.get(provider.id);
          const connected = row?.status === "connected";
          const username = connected ? row?.external_account_id ?? "" : "";

          return (
            <section
              key={provider.id}
              className="flex flex-col rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-[#141710]">{provider.name}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#52604e]">
                    {provider.description}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] uppercase ${
                    connected
                      ? "bg-[#e1f1dc] text-[#216b2b]"
                      : "bg-[#e9f2df] text-[#52604e]"
                  }`}
                >
                  {connected ? "Connected" : "Not connected"}
                </span>
              </div>

              <ul className="mt-3 flex flex-wrap gap-1.5">
                {provider.capabilities.map((capability) => (
                  <li
                    key={capability}
                    className="rounded-md border border-[#dce5d1] bg-[#f3f7ed] px-2 py-0.5 font-mono text-[10px] text-[#52604e]"
                  >
                    {capability}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-[11px] leading-relaxed text-[#62705e]">
                {provider.notes}
              </p>

              <div className="mt-auto pt-3">
                {provider.id === "github" ? (
                  <>
                    <GithubConnectForm username={username} />
                    <p className="mt-2 text-[10px] leading-relaxed text-[#62705e]">
                      Add a GitHub widget in the editor and enter the same username
                      to show repositories on your page.
                    </p>
                  </>
                ) : provider.oauthConfigured ? (
                  <p className="text-[11px] text-[#52604e]">
                    OAuth credentials detected. The connect flow for this provider
                    is not wired up yet.
                  </p>
                ) : (
                  <p className="text-[11px] text-[#62705e]">
                    Needs OAuth credentials in the deployment environment. Use a
                    manual social link until then.
                  </p>
                )}

                {connected && provider.id !== "github" ? (
                  <form action={disconnectIntegration} className="mt-2">
                    <input type="hidden" name="provider" value={provider.id} />
                    <DarkButton type="submit" variant="ghost">
                      Disconnect
                    </DarkButton>
                  </form>
                ) : null}

                {connected && provider.id === "github" ? (
                  <form action={disconnectIntegration} className="mt-2">
                    <input type="hidden" name="provider" value={provider.id} />
                    <DarkButton type="submit" variant="ghost">
                      Disconnect GitHub
                    </DarkButton>
                  </form>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
