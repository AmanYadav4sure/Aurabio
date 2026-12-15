import "server-only";

import { cacheLife, cacheTag, revalidateTag } from "next/cache";

import { getSql } from "@/lib/db";
import { claimUsername, getProfileByClerkId, type Profile } from "@/lib/identity";
import { normalizeUsername } from "@/lib/username";
import { AppError } from "@/lib/server/errors";
import { logEvent } from "@/lib/server/log";
import { recordProductEvent } from "@/lib/services/feedback-service";
import {
  applyTemplate,
  normalizeProfileDocument,
  type ProfileDocument,
  type ProfileThemeState,
  type TemplatePreset,
} from "@/lib/profile-document";

/**
 * Everything the editor, dashboard preview and (later) public renderer need,
 * loaded with one ownership check and four scoped queries.
 */
export async function loadProfileDocument(
  clerkUserId: string,
): Promise<ProfileDocument | null> {
  const profile = await getProfileByClerkId(clerkUserId);
  if (!profile) return null;

  return loadDocumentForProfile(profile);
}

/**
 * Builds the full document for one profile row. Shared by the owner-facing
 * loader above and the public renderer, so a visitor sees exactly what the
 * editor previews. Callers are responsible for any visibility gate.
 */
export async function loadDocumentForProfile(
  profile: Profile,
): Promise<ProfileDocument> {
  const sql = getSql();

  const [themeRows, socialRows, sectionRows, widgetRows] = await Promise.all([
    sql`select preset, accent, font, background, layout, social_layout, text_color, card_opacity, effects from profile_themes where profile_id = ${profile.id} limit 1`,
    sql`select id, platform, url, label, position, is_visible from social_links where profile_id = ${profile.id} order by position asc`,
    sql`select id, kind, title, body, position, is_visible from profile_sections where profile_id = ${profile.id} order by position asc`,
    sql`select id, kind, config, position, is_enabled from profile_widgets where profile_id = ${profile.id} order by position asc`,
  ]);

  const theme = (themeRows as Array<Record<string, unknown>>)[0] ?? {};
  // Background and effect settings share the effects JSON column, so a
  // deployment does not need a schema change to store them.
  const effects = (theme.effects ?? {}) as Record<string, unknown>;

  return normalizeProfileDocument({
    username: profile.username ?? "",
    displayName: profile.display_name,
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    category: profile.category ?? "",
    avatarUrl: profile.avatar_url ?? "",
    bannerUrl: profile.banner_url ?? "",
    isVisible: profile.is_visible,
    isPublished: profile.is_published,
    theme: {
      preset: theme.preset ?? "noir",
      accent: theme.accent ?? "#ffffff",
      font: theme.font ?? "sans",
      background: theme.background ?? theme.preset ?? "noir",
      layout: theme.layout ?? "vertical",
      socialLayout: theme.social_layout ?? "horizontal",
      textColor: theme.text_color ?? "#ffffff",
      cardOpacity: theme.card_opacity ?? 0.8,
      backgroundKind: effects.backgroundKind,
      backgroundColor: effects.backgroundColor,
      gradientFrom: effects.gradientFrom,
      gradientTo: effects.gradientTo,
      backgroundImageUrl: effects.backgroundImageUrl,
      backgroundVideoUrl: effects.backgroundVideoUrl,
      overlayOpacity: effects.overlayOpacity,
      templateStyle: effects.templateStyle,
      templateStyleVersion: effects.templateStyleVersion,
      effects,
    },
    socials: (socialRows as Array<Record<string, unknown>>).map((row) => ({
      id: row.id,
      platform: row.platform,
      url: row.url,
      label: row.label ?? "",
      position: row.position,
      visible: row.is_visible,
    })),
    sections: (sectionRows as Array<Record<string, unknown>>).map((row) => ({
      id: row.id,
      kind: row.kind,
      title: row.title ?? "",
      body: row.body ?? "",
      position: row.position,
      visible: row.is_visible,
    })),
    widgets: (widgetRows as Array<Record<string, unknown>>).map((row) => ({
      id: row.id,
      kind: row.kind,
      config: row.config ?? {},
      position: row.position,
      enabled: row.is_enabled,
    })),
  });
}

export type PublicProfile = {
  profile: Profile;
  document: ProfileDocument;
};

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9_-]{2,29}$/;

const PUBLIC_PROFILE_COLUMNS_BASE =
  "id, clerk_user_id, username, display_name, bio, category, avatar_url, banner_url, headline, onboarding_completed_at, is_published, is_visible, published_at, created_at, updated_at";

const PUBLIC_PROFILE_COLUMNS = `${PUBLIC_PROFILE_COLUMNS_BASE}, is_featured, moderation_status`;

export const EXPLORE_CACHE_TAG = "explore:profiles";

export function profileCacheTag(username: string): string {
  return `profile:${username.toLowerCase()}`;
}

/** Drops the cached public render for one handle after any owner-side write. */
export async function invalidateProfileCache(
  username: string | null | undefined,
): Promise<void> {
  if (!username) return;
  revalidateTag(profileCacheTag(username), { expire: 0 });
  // Publishing, renaming, hiding or a moderation change alters the directory.
  revalidateTag(EXPLORE_CACHE_TAG, { expire: 0 });
}

/**
 * Resolves a published profile for anonymous visitors. Returns null for
 * anything a visitor must not see: an unknown handle, a profile that was never
 * published, or one the owner hid. Usernames are matched case-insensitively,
 * mirroring the unique index on lower(username).
 *
 * Cached per handle and tagged, so a publish or unpublish only invalidates its
 * own profile instead of every page.
 */
export async function getPublicProfileByUsername(
  rawUsername: string,
): Promise<PublicProfile | null> {
  "use cache";
  const username = normalizeUsername(rawUsername);
  if (!USERNAME_PATTERN.test(username)) return null;

  cacheTag(profileCacheTag(username));
  cacheLife("minutes");

  const sql = getSql();
  let rows: Profile[];

  try {
    rows = (await sql.query(
      `select ${PUBLIC_PROFILE_COLUMNS} from profiles
        where lower(username) = $1 and is_published and is_visible
          and coalesce(moderation_status, 'active') = 'active'
        limit 1`,
      [username],
    )) as unknown as Profile[];
  } catch (error) {
    if (!isUndefinedColumn(error)) throw error;
    // Deployment before migration 0006: fall back to the columns that exist.
    rows = (await sql.query(
      `select ${PUBLIC_PROFILE_COLUMNS_BASE} from profiles
        where lower(username) = $1 and is_published and is_visible
        limit 1`,
      [username],
    )) as unknown as Profile[];
  }

  const profile = rows[0];
  if (!profile) return null;

  return { profile, document: await loadPublishedDocument(profile) };
}

function isMissingTable(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "42P01"
  );
}

function isUndefinedColumn(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "42703"
  );
}

/**
 * Public pages render the published snapshot, never the live editor rows, so
 * autosaved drafts cannot leak to visitors between publish actions. Profiles
 * published before snapshots existed fall back to their live document; the
 * next publish writes a snapshot.
 */
export async function loadPublishedDocument(
  profile: Profile,
): Promise<ProfileDocument> {
  try {
    const rows = (await getSql()`
      select document from profile_publications where profile_id = ${profile.id} limit 1
    `) as unknown as Array<{ document: unknown }>;

    if (rows[0]?.document) {
      return normalizeProfileDocument({
        ...(rows[0].document as Record<string, unknown>),
        username: profile.username ?? "",
        isPublished: true,
        isVisible: profile.is_visible,
      });
    }
  } catch (error) {
    if (!isMissingTable(error)) throw error;
  }

  return loadDocumentForProfile(profile);
}

/**
 * Writes the live document as the public snapshot. If the publication table
 * has not been migrated yet the publish still succeeds, but the page keeps
 * rendering live rows; the migration is reported separately.
 */
async function savePublication(
  profileId: string,
  doc: ProfileDocument,
): Promise<boolean> {
  try {
    await getSql()`
      insert into profile_publications (profile_id, document, published_at)
      values (${profileId}, ${JSON.stringify(doc)}::jsonb, now())
      on conflict (profile_id) do update
        set document = excluded.document, published_at = now()
    `;
    return true;
  } catch (error) {
    if (!isMissingTable(error)) throw error;
    logEvent("warn", "profile.publication.table_missing", { profileId });
    return false;
  }
}

/**
 * Renames a handle: records the old one so its address can redirect, drops any
 * stale history row for the new one, and returns the handle now in use.
 */
export async function changeUsername(
  clerkUserId: string,
  rawUsername: string,
): Promise<string> {
  const username = await claimUsername(clerkUserId, rawUsername);
  await invalidateProfileCache(username);
  return username;
}

/** Username history, oldest first, used to redirect retired handles. */
export async function getUsernameRedirect(
  rawUsername: string,
): Promise<string | null> {
  const username = normalizeUsername(rawUsername);
  const rows = (await getSql().query(
    `select p.username from username_history h
       join profiles p on p.id = h.profile_id
      where lower(h.username) = $1
      limit 1`,
    [username],
  )) as unknown as Array<{ username: string | null }>;

  return rows[0]?.username ?? null;
}

/**
 * Persists a normalized document for the signed-in person. The profile row is
 * looked up by Clerk user ID, so a browser cannot point this at someone else.
 * Child rows are replaced wholesale, which keeps ordering and deletion exact.
 */
export async function saveProfileDocument(
  clerkUserId: string,
  doc: ProfileDocument,
): Promise<{ savedAt: string; profile: Profile }> {
  const profile = await getProfileByClerkId(clerkUserId);
  if (!profile) {
    throw new AppError(404, "Profile not found.", "profile_not_found");
  }

  const sql = getSql();

  await sql`
    update profiles
    set display_name = ${doc.displayName},
        headline = ${doc.headline || null},
        bio = ${doc.bio || null},
        category = ${doc.category || null},
        avatar_url = ${doc.avatarUrl || null},
        banner_url = ${doc.bannerUrl || null},
        is_visible = ${doc.isVisible},
        updated_at = now()
    where id = ${profile.id} and clerk_user_id = ${clerkUserId}
  `;

  await writeProfileTheme(sql, profile.id, doc.theme);

  await sql`delete from social_links where profile_id = ${profile.id}`;
  for (const social of doc.socials) {
    await sql`
      insert into social_links (profile_id, platform, url, label, position, is_visible)
      values (
        ${profile.id},
        ${social.platform},
        ${social.url},
        ${social.label || null},
        ${social.position},
        ${social.visible}
      )
    `;
  }

  await sql`delete from profile_sections where profile_id = ${profile.id}`;
  for (const section of doc.sections) {
    await sql`
      insert into profile_sections (profile_id, kind, title, body, position, is_visible)
      values (
        ${profile.id},
        ${section.kind},
        ${section.title || null},
        ${section.body || null},
        ${section.position},
        ${section.visible}
      )
    `;
  }

  await sql`delete from profile_widgets where profile_id = ${profile.id}`;
  for (const widget of doc.widgets) {
    await sql`
      insert into profile_widgets (profile_id, kind, config, position, is_enabled)
      values (
        ${profile.id},
        ${widget.kind},
        ${JSON.stringify(widget.config)}::jsonb,
        ${widget.position},
        ${widget.enabled}
      )
    `;
  }

  await invalidateProfileCache(profile.username);

  return { savedAt: new Date().toISOString(), profile };
}

async function writeProfileTheme(
  sql: ReturnType<typeof getSql>,
  profileId: string,
  theme: ProfileThemeState,
) {
  const themeEffects = {
    ...theme.effects,
    backgroundKind: theme.backgroundKind,
    backgroundColor: theme.backgroundColor,
    gradientFrom: theme.gradientFrom,
    gradientTo: theme.gradientTo,
    backgroundImageUrl: theme.backgroundImageUrl,
    backgroundVideoUrl: theme.backgroundVideoUrl,
    overlayOpacity: theme.overlayOpacity,
    templateStyle: theme.templateStyle,
    templateStyleVersion: theme.templateStyleVersion,
  };

  await sql`
    insert into profile_themes (
      profile_id, preset, accent, font, background,
      layout, social_layout, text_color, card_opacity, effects
    )
    values (
      ${profileId},
      ${theme.preset},
      ${theme.accent},
      ${theme.font},
      ${theme.background},
      ${theme.layout},
      ${theme.socialLayout},
      ${theme.textColor},
      ${theme.cardOpacity},
      ${JSON.stringify(themeEffects)}::jsonb
    )
    on conflict (profile_id) do update
      set preset = excluded.preset,
          accent = excluded.accent,
          font = excluded.font,
          background = excluded.background,
          layout = excluded.layout,
          social_layout = excluded.social_layout,
          text_color = excluded.text_color,
          card_opacity = excluded.card_opacity,
          effects = excluded.effects,
          updated_at = now()
  `;
}

/** Applying a preset must leave identity, links, sections and widgets intact. */
export async function applyCuratedProfileTemplate(clerkUserId: string, template: TemplatePreset) {
  const profile = await getProfileByClerkId(clerkUserId);
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");

  const document = await loadDocumentForProfile(profile);
  const { theme } = applyTemplate(document, template);
  const sql = getSql();
  await writeProfileTheme(sql, profile.id, theme);
  await sql`
    update profiles set updated_at = now()
    where id = ${profile.id} and clerk_user_id = ${clerkUserId}
  `;
  await invalidateProfileCache(profile.username);
  return profile;
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

/**
 * True when the saved document differs from the published snapshot, so the
 * owner can be told the live page has not picked up their latest edits yet.
 */
export async function hasUnpublishedChanges(
  profileId: string,
  doc: ProfileDocument,
): Promise<boolean> {
  const rows = (await getSql().query(
    "select document from profile_publications where profile_id = $1",
    [profileId],
  )) as unknown as Array<{ document: unknown }>;

  const published = rows[0]?.document;
  if (!published) return true;
  return canonicalJson(published) !== canonicalJson(doc);
}

/** Publishing is separate from autosave so edits never go live by accident. */
export async function setPublishing(
  clerkUserId: string,
  published: boolean,
): Promise<void> {
  const sql = getSql();
  let publishedProfileId: string | null = null;

  if (published) {
    const profile = await getProfileByClerkId(clerkUserId);
    if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");
    publishedProfileId = profile.id;

    const doc = await loadDocumentForProfile(profile);
    if (!doc.username) {
      throw new AppError(
        422,
        "Claim a handle before publishing your page.",
        "username_required",
      );
    }
    if (!doc.displayName.trim()) {
      throw new AppError(
        422,
        "Add a display name before publishing your page.",
        "display_name_required",
      );
    }

    await savePublication(profile.id, doc);
  }

  const rows = (await sql.query(
    `update profiles
        set is_published = $1,
            published_at = case when $1 then coalesce(published_at, now()) else published_at end,
            updated_at = now()
      where clerk_user_id = $2
      returning username`,
    [published, clerkUserId],
  )) as unknown as Array<{ username: string | null }>;

  if (!rows[0]) throw new AppError(404, "Profile not found.", "profile_not_found");

  await invalidateProfileCache(rows[0].username);

  if (published && publishedProfileId) {
    await recordProductEvent("profile_published", {
      profileId: publishedProfileId,
      clerkUserId,
    });
  }
}

/**
 * Flips hidden/visible. A hidden profile must stop resolving publicly at once,
 * so this also drops the cached render.
 */
export async function setVisibility(
  clerkUserId: string,
  visible: boolean,
): Promise<void> {
  const rows = (await getSql()`
    update profiles
    set is_visible = ${visible}, updated_at = now()
    where clerk_user_id = ${clerkUserId}
    returning username
  `) as unknown as Array<{ username: string | null }>;

  if (!rows[0]) throw new AppError(404, "Profile not found.", "profile_not_found");

  await invalidateProfileCache(rows[0].username);
}

export type ProfileCounts = {
  sections: number;
  socials: number;
  widgets: number;
  domains: number;
};

export async function getProfileCounts(profileId: string): Promise<ProfileCounts> {
  const rows = (await getSql()`
    select
      (select count(*) from profile_sections where profile_id = ${profileId})::int as sections,
      (select count(*) from social_links where profile_id = ${profileId})::int as socials,
      (select count(*) from profile_widgets where profile_id = ${profileId})::int as widgets,
      (select count(*) from profile_domains where profile_id = ${profileId})::int as domains
  `) as unknown as ProfileCounts[];

  return rows[0] ?? { sections: 0, socials: 0, widgets: 0, domains: 0 };
}

export type IntegrationRow = {
  id: string;
  provider: string;
  status: "connected" | "disconnected" | "error";
  external_account_id: string | null;
  created_at: string;
};

export async function listIntegrations(profileId: string): Promise<IntegrationRow[]> {
  return (await getSql()`
    select id, provider, status, external_account_id, created_at
    from integrations
    where profile_id = ${profileId}
    order by provider asc
  `) as unknown as IntegrationRow[];
}

export async function disconnectIntegration(
  clerkUserId: string,
  provider: string,
): Promise<void> {
  await getSql()`
    update integrations
    set status = 'disconnected', external_account_id = null, updated_at = now()
    where provider = ${provider}
      and profile_id in (select id from profiles where clerk_user_id = ${clerkUserId})
  `;
}

export type PublicProfileListItem = {
  username: string;
  displayName: string;
  bio: string;
  category: string;
  avatarUrl: string;
  bannerUrl: string;
  isFeatured: boolean;
  publishedAt: string | null;
  views: number;
};

/**
 * Directory query for /explore (prompt 34). Only published, visible, active and
 * discoverable profiles are returned, never drafts or suspended pages. Cached
 * under the explore tag that every publish/visibility/discovery change bumps.
 */
export async function listPublicProfiles(options: {
  query?: string;
  category?: string;
  sort?: "recent" | "popular";
  page?: number;
  perPage?: number;
}): Promise<{
  items: PublicProfileListItem[];
  total: number;
  page: number;
  pages: number;
}> {
  "use cache";
  cacheTag(EXPLORE_CACHE_TAG);
  cacheLife("minutes");

  const page = Math.max(1, Math.trunc(options.page ?? 1));
  const perPage = Math.min(36, Math.max(6, Math.trunc(options.perPage ?? 24)));
  const needle = (options.query ?? "").trim().toLowerCase().slice(0, 60);
  const category = (options.category ?? "").trim().slice(0, 32);
  const sort = options.sort === "popular" ? "popular" : "recent";

  const clauses = [
    "p.is_published = true",
    "p.is_visible = true",
    "p.username is not null",
    "coalesce(p.is_discoverable, true) = true",
    "coalesce(p.moderation_status, 'active') = 'active'",
  ];
  const values: unknown[] = [];

  if (needle) {
    values.push(`%${needle}%`);
    clauses.push(
      `(lower(p.username) like $${values.length} or lower(p.display_name) like $${values.length})`,
    );
  }

  if (category && /^[a-z-]{3,32}$/.test(category)) {
    values.push(category);
    clauses.push(`p.category = $${values.length}`);
  }

  const where = clauses.join(" and ");
  const order =
    sort === "popular"
      ? "views desc, p.published_at desc nulls last"
      : "p.published_at desc nulls last, p.is_featured desc";

  try {
    const sql = getSql();
    const countRows = (await sql.query(
      `select count(*)::int as total from profiles p where ${where}`,
      values,
    )) as unknown as Array<{ total: number }>;

    const total = countRows[0]?.total ?? 0;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(page, pages);
    const offset = (safePage - 1) * perPage;

    const rows = (await sql.query(
      `select p.username, p.display_name, p.bio, p.category, p.avatar_url, p.banner_url,
              p.is_featured, p.published_at,
              coalesce((select sum(pa.views) from profile_analytics pa where pa.profile_id = p.id), 0)::int as views
         from profiles p
        where ${where}
        order by ${order}
        limit $${values.length + 1} offset $${values.length + 2}`,
      [...values, perPage, offset],
    )) as unknown as Array<Record<string, unknown>>;

    return {
      items: rows.map((row) => ({
        username: String(row.username ?? ""),
        displayName: String(row.display_name ?? ""),
        bio: String(row.bio ?? ""),
        category: String(row.category ?? ""),
        avatarUrl: String(row.avatar_url ?? ""),
        bannerUrl: String(row.banner_url ?? ""),
        isFeatured: Boolean(row.is_featured),
        publishedAt: row.published_at ? String(row.published_at) : null,
        views: Number(row.views ?? 0),
      })),
      total,
      page: safePage,
      pages,
    };
  } catch (error) {
    if (isUndefinedColumn(error) || isMissingTable(error)) {
      return { items: [], total: 0, page: 1, pages: 1 };
    }
    throw error;
  }
}

/** Discovery opt-in for the owner; defaults to on for published profiles. */
export async function getProfileDiscovery(profileId: string): Promise<boolean> {
  try {
    const rows = (await getSql()`
      select is_discoverable from profiles where id = ${profileId} limit 1
    `) as unknown as Array<{ is_discoverable: boolean }>;

    return rows[0]?.is_discoverable ?? true;
  } catch (error) {
    if (isUndefinedColumn(error)) return true;
    throw error;
  }
}

export async function setDiscoverable(
  clerkUserId: string,
  discoverable: boolean,
): Promise<void> {
  try {
    const rows = (await getSql()`
      update profiles
      set is_discoverable = ${discoverable}, updated_at = now()
      where clerk_user_id = ${clerkUserId}
      returning username
    `) as unknown as Array<{ username: string | null }>;

    if (!rows[0]) {
      throw new AppError(404, "Profile not found.", "profile_not_found");
    }

    await invalidateProfileCache(rows[0].username);
  } catch (error) {
    if (isUndefinedColumn(error)) {
      throw new AppError(
        503,
        "Discovery settings need the latest database migration.",
        "migration_required",
      );
    }
    throw error;
  }
}

/**
 * Custom-domain resolver (prompt 32). A host only resolves when a verified
 * domain record points at a published, visible, active profile. The username
 * then goes through the same public loader as /handle, so caching and
 * moderation rules are shared.
 */
export async function resolveVerifiedDomain(
  rawHost: string,
): Promise<PublicProfile | null> {
  const host = rawHost
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
  if (!host) return null;

  try {
    const rows = (await getSql()`
      select p.username
      from profile_domains d
      join profiles p on p.id = d.profile_id
      where lower(d.hostname) = ${host}
        and d.verified_at is not null
      limit 1
    `) as unknown as Array<{ username: string | null }>;

    const username = rows[0]?.username;
    if (!username) return null;

    return getPublicProfileByUsername(username);
  } catch (error) {
    if (isMissingTable(error)) return null;
    throw error;
  }
}
