import "server-only";

import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";
import { logEvent } from "@/lib/server/log";
import { invalidateProfileCache } from "@/lib/services/profile-service";
import type { AdminIdentity } from "@/lib/server/admin";

/** Timestamps arrive as strings from Neon HTTP and as Date from other drivers. */
function isoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function isMissingRelation(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = (error as { code?: string }).code;
  return code === "42P01" || code === "42703";
}

async function safe<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (isMissingRelation(error)) return fallback;
    throw error;
  }
}

export type AdminOverview = {
  users: number;
  published: number;
  unpublished: number;
  suspended: number;
  domains: number;
  verifiedDomains: number;
  openReports: number;
  storageBytes: number;
  recentSignups: Array<{
    clerk_user_id: string;
    username: string | null;
    display_name: string;
    created_at: string;
    is_published: boolean;
  }>;
  recentActions: Array<{
    action: string;
    target_label: string | null;
    created_at: string;
  }>;
};

export async function getAdminOverview(): Promise<AdminOverview> {
  const sql = getSql();

  const counts = await safe(
    async () => {
      const rows = (await sql`
        select
          (select count(*) from profiles)::int as users,
          (select count(*) from profiles where is_published)::int as published,
          (select count(*) from profiles where not is_published)::int as unpublished,
          (select count(*) from profiles where coalesce(moderation_status, 'active') = 'suspended')::int as suspended,
          (select count(*) from profile_domains)::int as domains,
          (select count(*) from profile_domains where verified_at is not null)::int as verified_domains,
          (select count(*) from profile_reports where status in ('open', 'reviewing'))::int as open_reports,
          (select coalesce(sum(byte_size), 0) from media_assets)::bigint as storage_bytes
      `) as unknown as Array<{
        users: number;
        published: number;
        unpublished: number;
        suspended: number;
        domains: number;
        verified_domains: number;
        open_reports: number;
        storage_bytes: string | number;
      }>;
      return rows[0];
    },
    {
      users: 0,
      published: 0,
      unpublished: 0,
      suspended: 0,
      domains: 0,
      verified_domains: 0,
      open_reports: 0,
      storage_bytes: 0,
    },
  );

  const recentSignups = await safe(
    async () =>
      (
        (await sql`
          select clerk_user_id, username, display_name, created_at, is_published
          from profiles
          order by created_at desc
          limit 6
        `) as unknown as Array<Record<string, unknown>>
      ).map((row) => ({
        clerk_user_id: String(row.clerk_user_id),
        username: row.username ? String(row.username) : null,
        display_name: String(row.display_name ?? ""),
        created_at: isoDate(row.created_at),
        is_published: Boolean(row.is_published),
      })),
    [],
  );

  const recentActions = await safe(
    async () =>
      (
        (await sql`
          select action, target_label, created_at
          from admin_actions
          order by created_at desc
          limit 8
        `) as unknown as Array<Record<string, unknown>>
      ).map((row) => ({
        action: String(row.action ?? ""),
        target_label: row.target_label ? String(row.target_label) : null,
        created_at: isoDate(row.created_at),
      })),
    [],
  );

  return {
    users: counts.users,
    published: counts.published,
    unpublished: counts.unpublished,
    suspended: counts.suspended,
    domains: counts.domains,
    verifiedDomains: counts.verified_domains,
    openReports: counts.open_reports,
    storageBytes: Number(counts.storage_bytes ?? 0),
    recentSignups,
    recentActions,
  };
}

export type AdminProfileRow = {
  id: string;
  clerk_user_id: string;
  username: string | null;
  display_name: string;
  bio: string | null;
  category: string | null;
  is_published: boolean;
  is_visible: boolean;
  is_discoverable: boolean;
  moderation_status: string;
  moderation_reason: string | null;
  created_at: string;
  open_reports: number;
};

export async function searchProfiles(
  query: string,
  page = 1,
  perPage = 20,
): Promise<{ rows: AdminProfileRow[]; total: number; page: number; pages: number }> {
  const sql = getSql();
  const needle = query.trim().toLowerCase().slice(0, 60);
  const like = `%${needle}%`;
  const safePage = Math.max(1, Math.trunc(page));
  const safePerPage = Math.min(50, Math.max(5, Math.trunc(perPage)));
  const offset = (safePage - 1) * safePerPage;

  const run = async (withModeration: boolean) => {
    const where = `($1 = '' or lower(coalesce(p.username, '')) like $2 or lower(p.display_name) like $2 or p.clerk_user_id = $1)`;
    const countRows = (await sql.query(
      `select count(*)::int as total from profiles p where ${where}`,
      [needle, like],
    )) as unknown as Array<{ total: number }>;

    const rows = (await sql.query(
      `select p.id, p.clerk_user_id, p.username, p.display_name, p.bio, p.category,
              p.is_published, p.is_visible,
              ${withModeration ? "p.is_discoverable, p.moderation_status, p.moderation_reason," : ""}
              p.created_at,
              (select count(*) from profile_reports r where r.profile_id = p.id and r.status = 'open')::int as open_reports
         from profiles p
        where ${where}
        order by p.created_at desc
        limit $3 offset $4`,
      [needle, like, safePerPage, offset],
    )) as unknown as Array<Record<string, unknown>>;

    return {
      rows: rows.map((row) => ({
        id: String(row.id),
        clerk_user_id: String(row.clerk_user_id),
        username: row.username ? String(row.username) : null,
        display_name: String(row.display_name ?? ""),
        bio: row.bio ? String(row.bio) : null,
        category: row.category ? String(row.category) : null,
        is_published: Boolean(row.is_published),
        is_visible: Boolean(row.is_visible),
        is_discoverable: row.is_discoverable === undefined ? true : Boolean(row.is_discoverable),
        moderation_status: row.moderation_status ? String(row.moderation_status) : "active",
        moderation_reason: row.moderation_reason ? String(row.moderation_reason) : null,
        created_at: isoDate(row.created_at),
        open_reports: Number(row.open_reports ?? 0),
      })),
      total: countRows[0]?.total ?? 0,
    };
  };

  let result: { rows: AdminProfileRow[]; total: number };
  try {
    result = await run(true);
  } catch (error) {
    if (!isMissingRelation(error)) throw error;
    result = await run(false);
  }

  const pages = Math.max(1, Math.ceil(result.total / safePerPage));
  return {
    rows: result.rows,
    total: result.total,
    page: Math.min(safePage, pages),
    pages,
  };
}

export type AdminReportRow = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  profile_id: string;
  username: string | null;
  display_name: string;
  moderation_status: string;
};

export async function listReports(
  status: "open" | "reviewing" | "resolved" | "dismissed" | "all" = "open",
): Promise<AdminReportRow[]> {
  const sql = getSql();

  return safe(
    async () =>
      (await sql.query(
        `select r.id, r.reason, r.details, r.status, r.created_at,
                p.id as profile_id, p.username, p.display_name,
                coalesce(p.moderation_status, 'active') as moderation_status
           from profile_reports r
           join profiles p on p.id = r.profile_id
          where ($1 = 'all' or r.status = $1)
          order by r.created_at desc
          limit 100`,
        [status],
      )) as unknown as AdminReportRow[],
    [],
  );
}

export type ModerationEventRow = {
  id: string;
  action: string;
  reason: string | null;
  created_at: string;
  username: string | null;
  display_name: string;
};

export async function listModerationHistory(
  limit = 20,
): Promise<ModerationEventRow[]> {
  return safe(
    async () =>
      (await getSql()
        `select e.id, e.action, e.reason, e.created_at, p.username, p.display_name
           from moderation_events e
           left join profiles p on p.id = e.profile_id
          order by e.created_at desc
          limit ${Math.min(100, Math.max(1, limit))}`) as unknown as ModerationEventRow[],
    [],
  );
}

/** Records an admin action that is not tied to a single profile. */
export async function logAdminEvent(
  admin: AdminIdentity,
  action: string,
  label: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  await getSql()`
    insert into admin_actions (admin_clerk_id, admin_email, action, target_label, details)
    values (${admin.userId}, ${admin.email}, ${action}, ${label}, ${JSON.stringify(details)}::jsonb)
  `;
}

async function logAdminAction(
  admin: AdminIdentity,
  action: string,
  profile: { id: string; username: string | null; display_name: string },
  details: Record<string, unknown> = {},
): Promise<void> {
  await getSql()`
    insert into admin_actions (admin_clerk_id, admin_email, action, target_profile_id, target_label, details)
    values (
      ${admin.userId},
      ${admin.email},
      ${action},
      ${profile.id},
      ${profile.username ?? profile.display_name},
      ${JSON.stringify(details)}::jsonb
    )
  `;
}

async function recordModerationEvent(
  admin: AdminIdentity,
  profileId: string,
  action: string,
  reason: string | null,
): Promise<void> {
  try {
    await getSql()`
      insert into moderation_events (profile_id, admin_clerk_id, action, reason)
      values (${profileId}, ${admin.userId}, ${action}, ${reason})
    `;
  } catch (error) {
    if (!isMissingRelation(error)) throw error;
  }
}

async function loadProfileForModeration(profileId: string) {
  const rows = (await getSql()`
    select id, username, display_name from profiles where id = ${profileId} limit 1
  `) as unknown as Array<{ id: string; username: string | null; display_name: string }>;

  const profile = rows[0];
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");
  return profile;
}

export async function suspendProfile(
  admin: AdminIdentity,
  profileId: string,
  reason: string,
): Promise<void> {
  const cleanReason = reason.trim().slice(0, 300);
  if (!cleanReason) {
    throw new AppError(400, "Give a reason for the suspension.", "reason_required");
  }

  const profile = await loadProfileForModeration(profileId);

  await getSql()`
    update profiles
    set moderation_status = 'suspended', moderation_reason = ${cleanReason}, updated_at = now()
    where id = ${profile.id}
  `;

  await recordModerationEvent(admin, profile.id, "suspended", cleanReason);
  await logAdminAction(admin, "profile.suspended", profile, { reason: cleanReason });
  await invalidateProfileCache(profile.username);
  logEvent("warn", "admin.profile.suspended", { profileId: profile.id });
}

export async function restoreProfile(
  admin: AdminIdentity,
  profileId: string,
  reason = "",
): Promise<void> {
  const profile = await loadProfileForModeration(profileId);

  await getSql()`
    update profiles
    set moderation_status = 'active', moderation_reason = null, updated_at = now()
    where id = ${profile.id}
  `;

  await recordModerationEvent(admin, profile.id, "restored", reason.slice(0, 300) || null);
  await logAdminAction(admin, "profile.restored", profile, {
    reason: reason.slice(0, 300) || null,
  });
  await invalidateProfileCache(profile.username);
  logEvent("info", "admin.profile.restored", { profileId: profile.id });
}

/**
 * Removes prohibited content while keeping the account and its identity. The
 * action is explicit, reason-bearing and recorded in both the moderation and
 * admin logs; the owner is never silently emptied.
 */
export async function removeProfileContent(
  admin: AdminIdentity,
  profileId: string,
  reason: string,
): Promise<void> {
  const cleanReason = reason.trim().slice(0, 300);
  if (!cleanReason) {
    throw new AppError(400, "Give a reason for removing the content.", "reason_required");
  }

  const profile = await loadProfileForModeration(profileId);
  const sql = getSql();

  await sql`delete from social_links where profile_id = ${profile.id}`;
  await sql`delete from profile_sections where profile_id = ${profile.id}`;
  await sql`delete from profile_widgets where profile_id = ${profile.id}`;
  await sql`
    update profiles
    set bio = null, headline = null, banner_url = null, updated_at = now()
    where id = ${profile.id}
  `;

  try {
    await sql`delete from profile_publications where profile_id = ${profile.id}`;
  } catch (error) {
    if (!isMissingRelation(error)) throw error;
  }

  await recordModerationEvent(admin, profile.id, "content_removed", cleanReason);
  await logAdminAction(admin, "profile.content_removed", profile, {
    reason: cleanReason,
  });
  await invalidateProfileCache(profile.username);
  logEvent("warn", "admin.content.removed", { profileId: profile.id });
}

export async function resolveReport(
  admin: AdminIdentity,
  reportId: string,
  status: "resolved" | "dismissed",
  note = "",
): Promise<void> {
  const rows = (await getSql()`
    update profile_reports
    set status = ${status}, updated_at = now()
    where id = ${reportId}
    returning profile_id
  `) as unknown as Array<{ profile_id: string }>;

  const profileId = rows[0]?.profile_id;
  if (!profileId) throw new AppError(404, "Report not found.", "report_not_found");

  const profile = await loadProfileForModeration(profileId);
  await logAdminAction(admin, `report.${status}`, profile, {
    reportId,
    note: note.slice(0, 300) || null,
  });
}

export type ReservedNameRow = { name: string; created_at: string | null };

export async function listReservedNames(): Promise<ReservedNameRow[]> {
  return safe(
    async () =>
      (await getSql()`
        select name, created_at from reserved_usernames order by name asc
      `) as unknown as ReservedNameRow[],
    [],
  );
}

export async function addReservedName(
  admin: AdminIdentity,
  rawName: string,
): Promise<void> {
  const name = rawName.trim().toLowerCase();
  if (!/^[a-z][a-z0-9_-]{1,29}$/.test(name)) {
    throw new AppError(400, "Use 2-30 lowercase letters, numbers, - or _.", "invalid_name");
  }

  try {
    await getSql()`insert into reserved_usernames (name) values (${name})`;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      throw new AppError(409, "That name is already reserved.", "already_reserved");
    }
    if (isMissingRelation(error)) {
      throw new AppError(
        503,
        "Reserved names need the latest database migration.",
        "migration_required",
      );
    }
    throw error;
  }

  await getSql()`
    insert into admin_actions (admin_clerk_id, admin_email, action, target_label, details)
    values (${admin.userId}, ${admin.email}, 'reserved.added', ${name}, ${JSON.stringify({ name })}::jsonb)
  `;
}

export async function removeReservedName(
  admin: AdminIdentity,
  rawName: string,
): Promise<void> {
  const name = rawName.trim().toLowerCase();
  await getSql()`delete from reserved_usernames where name = ${name}`;
  await getSql()`
    insert into admin_actions (admin_clerk_id, admin_email, action, target_label, details)
    values (${admin.userId}, ${admin.email}, 'reserved.removed', ${name}, ${JSON.stringify({ name })}::jsonb)
  `;
}
