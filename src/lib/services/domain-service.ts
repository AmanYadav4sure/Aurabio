import "server-only";

import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";

export type DomainRow = {
  id: string;
  hostname: string;
  verification_token: string | null;
  verified_at: string | null;
  created_at: string;
};

export async function listDomains(profileId: string): Promise<DomainRow[]> {
  return (await getSql()`
    select id, hostname, verification_token, verified_at, created_at
    from profile_domains
    where profile_id = ${profileId}
    order by created_at asc
  `) as unknown as DomainRow[];
}

/** Adds an unverified hostname. Ownership is proven later by DNS or a file. */
export async function addDomain(
  clerkUserId: string,
  hostname: string,
): Promise<void> {
  const profileRows = (await getSql()`
    select id from profiles where clerk_user_id = ${clerkUserId} limit 1
  `) as unknown as Array<{ id: string }>;

  const profile = profileRows[0];
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");

  try {
    await getSql()`
      insert into profile_domains (profile_id, hostname, verification_token)
      values (${profile.id}, ${hostname}, ${crypto.randomUUID()})
    `;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      throw new AppError(
        409,
        "That hostname is already connected to a profile.",
        "domain_taken",
      );
    }
    throw error;
  }
}

export async function removeDomain(
  clerkUserId: string,
  hostname: string,
): Promise<void> {
  await getSql()`
    delete from profile_domains
    where hostname = ${hostname}
      and profile_id in (select id from profiles where clerk_user_id = ${clerkUserId})
  `;
}
