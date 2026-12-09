import "server-only";

import { getSql } from "@/lib/db";
import { getProfileByClerkId } from "@/lib/identity";
import { AppError } from "@/lib/server/errors";
import {
  normalizeProfileDocument,
  type ProfileThemeState,
} from "@/lib/profile-document";
import { loadProfileDocument, saveProfileDocument } from "@/lib/services/profile-service";

export type SavedProfileTemplate = {
  id: string;
  name: string;
  theme: ProfileThemeState;
  created_at: string;
};

export type TemplateActivity = {
  template_id: string;
  is_favorite: boolean;
  last_used_at: string | null;
};

export async function listSavedProfileTemplates(profileId: string): Promise<SavedProfileTemplate[]> {
  return (await getSql()`
    select id, name, theme, created_at
    from saved_profile_templates
    where profile_id = ${profileId} and deleted_at is null
    order by created_at desc
    limit 12
  `) as unknown as SavedProfileTemplate[];
}

export async function listTemplateActivity(profileId: string): Promise<TemplateActivity[]> {
  return (await getSql()`
    select template_id, is_favorite, last_used_at
    from profile_template_activity
    where profile_id = ${profileId}
  `) as unknown as TemplateActivity[];
}

export async function createSavedProfileTemplate(clerkUserId: string, rawName: string, importedTheme?: unknown): Promise<void> {
  const name = rawName.trim().replace(/\s+/g, " ").slice(0, 50);
  if (name.length < 2) throw new AppError(400, "Name your template.", "invalid_template_name");

  const profile = await getProfileByClerkId(clerkUserId);
  const document = await loadProfileDocument(clerkUserId);
  if (!profile || !document) throw new AppError(404, "Profile not found.", "profile_not_found");

  const sql = getSql();
  const rows = (await sql`
    select count(*)::int as total from saved_profile_templates
    where profile_id = ${profile.id} and deleted_at is null
  `) as unknown as Array<{ total: number }>;
  if ((rows[0]?.total ?? 0) >= 12) {
    throw new AppError(400, "You can save up to 12 designs.", "template_limit");
  }

  try {
    await sql`
      insert into saved_profile_templates (profile_id, name, theme)
      values (${profile.id}, ${name}, ${JSON.stringify(importedTheme ? normalizeProfileDocument({ ...document, theme: importedTheme }).theme : document.theme)}::jsonb)
    `;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      throw new AppError(409, "You already have a design with that name.", "template_name_taken");
    }
    throw error;
  }
}

export async function applySavedProfileTemplate(clerkUserId: string, templateId: string): Promise<void> {
  const profile = await getProfileByClerkId(clerkUserId);
  const document = await loadProfileDocument(clerkUserId);
  if (!profile || !document) throw new AppError(404, "Profile not found.", "profile_not_found");

  const rows = (await getSql()`
    select theme from saved_profile_templates
    where id::text = ${templateId} and profile_id = ${profile.id} and deleted_at is null
    limit 1
  `) as unknown as Array<{ theme: unknown }>;
  if (!rows[0]) throw new AppError(404, "Template not found.", "template_not_found");

  const next = normalizeProfileDocument({ ...document, theme: rows[0].theme });
  await saveProfileDocument(clerkUserId, next);
  await markTemplateUsed(profile.id, `custom:${templateId}`);
}

export async function removeSavedProfileTemplate(clerkUserId: string, templateId: string): Promise<void> {
  const profile = await getProfileByClerkId(clerkUserId);
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");
  await getSql()`
    update saved_profile_templates set deleted_at = now()
    where id::text = ${templateId} and profile_id = ${profile.id} and deleted_at is null
  `;
}

export async function markTemplateUsed(profileId: string, templateId: string): Promise<void> {
  await getSql()`
    insert into profile_template_activity (profile_id, template_id, last_used_at)
    values (${profileId}, ${templateId}, now())
    on conflict (profile_id, template_id) do update set last_used_at = now()
  `;
}

export async function setTemplateFavorite(profileId: string, templateId: string, favorite: boolean): Promise<void> {
  await getSql()`
    insert into profile_template_activity (profile_id, template_id, is_favorite)
    values (${profileId}, ${templateId}, ${favorite})
    on conflict (profile_id, template_id) do update set is_favorite = excluded.is_favorite
  `;
}
