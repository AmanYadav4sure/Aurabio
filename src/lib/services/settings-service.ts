import "server-only";

import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";
import { logEvent } from "@/lib/server/log";
import { deleteObject } from "@/lib/storage";

export type NotificationPrefs = {
  securityAlerts: boolean;
  productUpdates: boolean;
  weeklyDigest: boolean;
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  securityAlerts: true,
  productUpdates: false,
  weeklyDigest: false,
};

function isMissingRelation(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = (error as { code?: string }).code;
  return code === "42P01" || code === "42703";
}

export async function getNotificationPrefs(
  profileId: string,
): Promise<NotificationPrefs> {
  try {
    const rows = (await getSql()`
      select notification_prefs from profiles where id = ${profileId} limit 1
    `) as unknown as Array<{ notification_prefs: unknown }>;

    const stored = (rows[0]?.notification_prefs ?? {}) as Partial<NotificationPrefs>;

    return {
      securityAlerts:
        typeof stored.securityAlerts === "boolean"
          ? stored.securityAlerts
          : DEFAULT_NOTIFICATION_PREFS.securityAlerts,
      productUpdates:
        typeof stored.productUpdates === "boolean"
          ? stored.productUpdates
          : DEFAULT_NOTIFICATION_PREFS.productUpdates,
      weeklyDigest:
        typeof stored.weeklyDigest === "boolean"
          ? stored.weeklyDigest
          : DEFAULT_NOTIFICATION_PREFS.weeklyDigest,
    };
  } catch (error) {
    if (isMissingRelation(error)) return DEFAULT_NOTIFICATION_PREFS;
    throw error;
  }
}

export async function saveNotificationPrefs(
  clerkUserId: string,
  input: unknown,
): Promise<NotificationPrefs> {
  const raw = (input ?? {}) as Record<string, unknown>;
  const prefs: NotificationPrefs = {
    securityAlerts:
      typeof raw.securityAlerts === "boolean"
        ? raw.securityAlerts
        : DEFAULT_NOTIFICATION_PREFS.securityAlerts,
    productUpdates: raw.productUpdates === true,
    weeklyDigest: raw.weeklyDigest === true,
  };

  try {
    await getSql()`
      update profiles
      set notification_prefs = ${JSON.stringify(prefs)}::jsonb, updated_at = now()
      where clerk_user_id = ${clerkUserId}
    `;
  } catch (error) {
    if (isMissingRelation(error)) {
      throw new AppError(
        503,
        "Notification settings need the latest database migration.",
        "migration_required",
      );
    }
    throw error;
  }

  return prefs;
}

export type AccountOverview = {
  domains: number;
  verifiedDomains: number;
  connectedIntegrations: number;
  mediaCount: number;
  mediaBytes: number;
};

export async function getAccountOverview(
  profileId: string,
): Promise<AccountOverview> {
  try {
    const rows = (await getSql()`
      select
        (select count(*) from profile_domains where profile_id = ${profileId})::int as domains,
        (select count(*) from profile_domains where profile_id = ${profileId} and verified_at is not null)::int as verified_domains,
        (select count(*) from integrations where profile_id = ${profileId} and status = 'connected')::int as connected_integrations,
        (select count(*) from media_assets where profile_id = ${profileId})::int as media_count,
        (select coalesce(sum(byte_size), 0) from media_assets where profile_id = ${profileId})::bigint as media_bytes
    `) as unknown as Array<{
      domains: number;
      verified_domains: number;
      connected_integrations: number;
      media_count: number;
      media_bytes: string | number;
    }>;

    const row = rows[0];
    return {
      domains: row?.domains ?? 0,
      verifiedDomains: row?.verified_domains ?? 0,
      connectedIntegrations: row?.connected_integrations ?? 0,
      mediaCount: row?.media_count ?? 0,
      mediaBytes: Number(row?.media_bytes ?? 0),
    };
  } catch (error) {
    if (isMissingRelation(error)) {
      return {
        domains: 0,
        verifiedDomains: 0,
        connectedIntegrations: 0,
        mediaCount: 0,
        mediaBytes: 0,
      };
    }
    throw error;
  }
}

/**
 * Deletes the profile and everything the schema cascades from it, then removes
 * uploaded objects from storage. The Clerk user is deleted by the caller after
 * this succeeds, so a storage failure cannot leave a signed-in account with no
 * profile unreachable.
 */
export async function deleteAccountData(
  clerkUserId: string,
): Promise<{ mediaDeleted: number; mediaFailed: number }> {
  const sql = getSql();

  const profileRows = (await sql`
    select id from profiles where clerk_user_id = ${clerkUserId} limit 1
  `) as unknown as Array<{ id: string }>;

  const profileId = profileRows[0]?.id;
  if (!profileId) return { mediaDeleted: 0, mediaFailed: 0 };

  let keys: string[] = [];
  try {
    const mediaRows = (await sql`
      select storage_key from media_assets where profile_id = ${profileId}
    `) as unknown as Array<{ storage_key: string }>;
    keys = mediaRows.map((row) => row.storage_key);
  } catch (error) {
    if (!isMissingRelation(error)) throw error;
  }

  let mediaDeleted = 0;
  let mediaFailed = 0;

  for (const key of keys) {
    try {
      await deleteObject(key);
      mediaDeleted += 1;
    } catch {
      mediaFailed += 1;
    }
  }

  // Cascades to sections, socials, themes, widgets, domains, analytics,
  // reports, publications, integrations and media rows.
  await sql`delete from profiles where clerk_user_id = ${clerkUserId}`;

  logEvent("info", "account.data_deleted", {
    userId: clerkUserId,
    mediaDeleted,
    mediaFailed,
  });

  return { mediaDeleted, mediaFailed };
}
