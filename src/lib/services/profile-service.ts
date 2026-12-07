import "server-only";

import { getSql } from "@/lib/db";
import { getProfileByClerkId, type Profile } from "@/lib/identity";
import { AppError } from "@/lib/server/errors";
import {
  normalizeProfileDocument,
  type ProfileDocument,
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

  const sql = getSql();

  const [themeRows, socialRows, sectionRows, widgetRows] = await Promise.all([
    sql`select preset, accent, font, background, layout, social_layout, text_color, card_opacity, effects from profile_themes where profile_id = ${profile.id} limit 1`,
    sql`select id, platform, url, label, position, is_visible from social_links where profile_id = ${profile.id} order by position asc`,
    sql`select id, kind, title, body, position, is_visible from profile_sections where profile_id = ${profile.id} order by position asc`,
    sql`select id, kind, config, position, is_enabled from profile_widgets where profile_id = ${profile.id} order by position asc`,
  ]);

  const theme = (themeRows as Array<Record<string, unknown>>)[0] ?? {};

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
      effects: theme.effects ?? {},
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

  await sql`
    insert into profile_themes (
      profile_id, preset, accent, font, background,
      layout, social_layout, text_color, card_opacity, effects
    )
    values (
      ${profile.id},
      ${doc.theme.preset},
      ${doc.theme.accent},
      ${doc.theme.font},
      ${doc.theme.background},
      ${doc.theme.layout},
      ${doc.theme.socialLayout},
      ${doc.theme.textColor},
      ${doc.theme.cardOpacity},
      ${JSON.stringify(doc.theme.effects)}::jsonb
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

  return { savedAt: new Date().toISOString(), profile };
}

/** Publishing is separate from autosave so edits never go live by accident. */
export async function setPublishing(
  clerkUserId: string,
  published: boolean,
): Promise<void> {
  const rows = (await getSql()`
    update profiles
    set is_published = ${published},
        published_at = case
          when ${published} then coalesce(published_at, now())
          else published_at
        end,
        updated_at = now()
    where clerk_user_id = ${clerkUserId}
    returning id
  `) as unknown as Array<{ id: string }>;

  if (!rows[0]) throw new AppError(404, "Profile not found.", "profile_not_found");
}

export async function setVisibility(
  clerkUserId: string,
  visible: boolean,
): Promise<void> {
  const rows = (await getSql()`
    update profiles
    set is_visible = ${visible}, updated_at = now()
    where clerk_user_id = ${clerkUserId}
    returning id
  `) as unknown as Array<{ id: string }>;

  if (!rows[0]) throw new AppError(404, "Profile not found.", "profile_not_found");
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
