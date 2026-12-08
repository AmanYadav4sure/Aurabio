import "server-only";

import { siteConfig } from "@/config/site";
import { getSql } from "@/lib/db";
import { checkConnectableDomain, normalizeHostname } from "@/lib/host";
import { AppError } from "@/lib/server/errors";

export const DOMAIN_LIMIT = 5;
export const DOMAIN_CHALLENGE_PREFIX = "_aurabio-challenge";

export type DomainRow = {
  id: string;
  hostname: string;
  verification_token: string | null;
  verified_at: string | null;
  created_at: string;
};

export function challengeName(hostname: string): string {
  return `${DOMAIN_CHALLENGE_PREFIX}.${normalizeHostname(hostname)}`;
}

export async function listDomains(profileId: string): Promise<DomainRow[]> {
  return (await getSql()`
    select id, hostname, verification_token, verified_at, created_at
    from profile_domains
    where profile_id = ${profileId}
    order by created_at asc
  `) as unknown as DomainRow[];
}

/**
 * Adds an unverified hostname. The hostname is normalized and rejected when it
 * belongs to the platform, is an IP address or is malformed. Ownership is
 * proven later with a DNS TXT record, and the unique index prevents two people
 * claiming the same hostname.
 */
export async function addDomain(
  clerkUserId: string,
  rawHostname: string,
): Promise<DomainRow> {
  const hostname = normalizeHostname(rawHostname);
  const check = checkConnectableDomain(hostname, siteConfig.profileDomain);
  if (!check.ok) throw new AppError(400, check.reason, "invalid_hostname");

  const profileRows = (await getSql()`
    select id from profiles where clerk_user_id = ${clerkUserId} limit 1
  `) as unknown as Array<{ id: string }>;

  const profile = profileRows[0];
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");

  const countRows = (await getSql()`
    select count(*)::int as count from profile_domains where profile_id = ${profile.id}
  `) as unknown as Array<{ count: number }>;

  if ((countRows[0]?.count ?? 0) >= DOMAIN_LIMIT) {
    throw new AppError(
      409,
      `You can connect up to ${DOMAIN_LIMIT} domains.`,
      "domain_limit",
    );
  }

  try {
    const rows = (await getSql()`
      insert into profile_domains (profile_id, hostname, verification_token)
      values (${profile.id}, ${hostname}, ${crypto.randomUUID()})
      returning id, hostname, verification_token, verified_at, created_at
    `) as unknown as DomainRow[];

    return rows[0];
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
  rawHostname: string,
): Promise<void> {
  const hostname = normalizeHostname(rawHostname);
  await getSql()`
    delete from profile_domains
    where hostname = ${hostname}
      and profile_id in (select id from profiles where clerk_user_id = ${clerkUserId})
  `;
}

type DnsAnswer = { ok: boolean; answers: string[] };

/** DNS-over-HTTPS lookup, so verification works without a local resolver. */
async function lookupDns(name: string, type: "TXT" | "CNAME"): Promise<DnsAnswer> {
  try {
    const response = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
      {
        headers: { accept: "application/dns-json" },
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      },
    );

    if (!response.ok) return { ok: false, answers: [] };

    const payload = (await response.json()) as {
      Answer?: Array<{ data?: string }>;
    };

    return {
      ok: true,
      answers: (payload.Answer ?? [])
        .map((answer) => String(answer.data ?? "").replace(/^"|"$/g, "").trim())
        .filter(Boolean),
    };
  } catch {
    return { ok: false, answers: [] };
  }
}

/**
 * Checks the TXT challenge record and marks the domain verified. Only the
 * owner can verify a hostname they added, and only exact token matches count.
 * SSL and hostname registration happen in the hosting dashboard; this app
 * never claims HTTPS is configured when it cannot see it.
 */
export async function verifyDomain(
  clerkUserId: string,
  rawHostname: string,
): Promise<{ verified: boolean; message: string; ready: boolean }> {
  const hostname = normalizeHostname(rawHostname);

  const rows = (await getSql()`
    select d.id, d.verification_token, d.verified_at
    from profile_domains d
    join profiles p on p.id = d.profile_id
    where lower(d.hostname) = ${hostname}
      and p.clerk_user_id = ${clerkUserId}
    limit 1
  `) as unknown as Array<{
    id: string;
    verification_token: string | null;
    verified_at: string | null;
  }>;

  const domain = rows[0];
  if (!domain) {
    throw new AppError(404, "That domain is not connected to your profile.", "domain_not_found");
  }

  if (domain.verified_at) {
    return { verified: true, message: "This domain is already verified.", ready: true };
  }

  const token = domain.verification_token;
  if (!token) {
    throw new AppError(409, "Add the domain again to get a challenge token.", "missing_token");
  }

  const txt = await lookupDns(challengeName(hostname), "TXT");
  if (!txt.ok) {
    return {
      verified: false,
      message: "DNS lookup failed. Try again in a moment.",
      ready: false,
    };
  }

  const matched = txt.answers.some((answer) => answer === token);
  if (!matched) {
    return {
      verified: false,
      message: `No matching TXT record yet. Publish ${challengeName(hostname)} with value ${token} and try again.`,
      ready: false,
    };
  }

  // Record ownership. Routing still requires the hostname to point at the app
  // and certificates to be issued by the host; both are reported separately.
  const cname = await lookupDns(hostname, "CNAME");
  await getSql()`
    update profile_domains
    set verified_at = now(), updated_at = now()
    where id = ${domain.id}
  `;

  return {
    verified: true,
    message: cname.answers.length > 0
      ? "Ownership verified. Point the hostname at the app and let the host issue HTTPS."
      : "Ownership verified. Add a CNAME/ALIAS pointing the hostname at the app.",
    ready: true,
  };
}
