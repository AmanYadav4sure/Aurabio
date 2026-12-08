"use server";

import { revalidatePath } from "next/cache";

import { getSql } from "@/lib/db";
import { getSessionProfile } from "@/lib/identity";
import { getIntegrationProvider } from "@/lib/integrations/registry";
import { fetchGithubRepos } from "@/lib/services/github-service";

export type IntegrationActionState =
  | { error: string }
  | { success: string }
  | null;

const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/**
 * Records the GitHub username. The account is verified against the public API
 * before it is saved, so a typo cannot silently produce an empty widget. The
 * profile is always resolved from the session, never from the form.
 */
export async function connectGithub(
  _previous: IntegrationActionState,
  formData: FormData,
): Promise<IntegrationActionState> {
  const profile = await getSessionProfile();
  if (!profile) return { error: "Sign in again to connect GitHub." };

  const username = String(formData.get("username") ?? "").trim();
  if (!GITHUB_USERNAME.test(username)) {
    return { error: "Enter a valid GitHub username." };
  }

  const check = await fetchGithubRepos(username, 1);
  if (!check.ok && check.status !== 429) {
    return { error: check.error };
  }

  await getSql()`
    insert into integrations (profile_id, provider, status, external_account_id)
    values (${profile.id}, 'github', 'connected', ${username})
    on conflict (profile_id, provider) do update
      set status = 'connected',
          external_account_id = excluded.external_account_id,
          updated_at = now()
  `;

  revalidatePath("/dashboard/integrations");
  return { success: `Connected GitHub as @${username}.` };
}

/** Marks one provider disconnected; the row stays for an audit trail. */
export async function disconnectIntegration(formData: FormData): Promise<void> {
  const profile = await getSessionProfile();
  if (!profile) return;

  const provider = String(formData.get("provider") ?? "");
  if (!getIntegrationProvider(provider)) return;

  await getSql()`
    update integrations
    set status = 'disconnected', external_account_id = null, updated_at = now()
    where profile_id = ${profile.id} and provider = ${provider}
  `;

  revalidatePath("/dashboard/integrations");
}
