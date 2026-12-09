"use server";

import { revalidatePath } from "next/cache";

import { getProfileByClerkId } from "@/lib/identity";
import { requireUserId } from "@/lib/server/auth";
import { AppError } from "@/lib/server/errors";
import {
  PROFILE_TEMPLATES,
  applyTemplate,
  type TemplatePreset,
} from "@/lib/profile-document";
import { loadProfileDocument, saveProfileDocument } from "@/lib/services/profile-service";
import {
  applySavedProfileTemplate,
  createSavedProfileTemplate,
  listSavedProfileTemplates,
  markTemplateUsed,
  removeSavedProfileTemplate,
  setTemplateFavorite,
} from "@/lib/services/template-service";

export async function applyProfileTemplateAction(templateId: string): Promise<void> {
  const userId = await requireUserId();
  if (!PROFILE_TEMPLATES.some((template) => template.id === templateId)) {
    throw new AppError(400, "Choose a valid template.", "invalid_template");
  }

  const document = await loadProfileDocument(userId);
  if (!document) {
    throw new AppError(404, "Profile not found.", "profile_not_found");
  }

  const { profile } = await saveProfileDocument(userId, applyTemplate(document, templateId as TemplatePreset));
  await markTemplateUsed(profile.id, templateId);
  revalidatePath("/dashboard/templates");
}

export async function saveCurrentDesignAction(name: string): Promise<void> {
  await createSavedProfileTemplate(await requireUserId(), name);
  revalidatePath("/dashboard/templates");
}

export async function importDesignAction(name: string, theme: unknown): Promise<void> {
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) {
    throw new AppError(400, "Choose a valid template JSON file.", "invalid_template");
  }
  await createSavedProfileTemplate(await requireUserId(), name, theme);
  revalidatePath("/dashboard/templates");
}

export async function applySavedDesignAction(templateId: string): Promise<void> {
  await applySavedProfileTemplate(await requireUserId(), templateId);
  revalidatePath("/dashboard/templates");
}

export async function removeSavedDesignAction(templateId: string): Promise<void> {
  await removeSavedProfileTemplate(await requireUserId(), templateId);
  revalidatePath("/dashboard/templates");
}

export async function setTemplateFavoriteAction(templateId: string, favorite: boolean): Promise<void> {
  const userId = await requireUserId();
  const profile = await getProfileByClerkId(userId);
  if (!profile) throw new AppError(404, "Profile not found.", "profile_not_found");

  const curated = PROFILE_TEMPLATES.some((template) => template.id === templateId);
  const saved = templateId.startsWith("custom:") &&
    (await listSavedProfileTemplates(profile.id)).some((template) => `custom:${template.id}` === templateId);
  if (!curated && !saved) throw new AppError(404, "Template not found.", "template_not_found");

  await setTemplateFavorite(profile.id, templateId, favorite);
  revalidatePath("/dashboard/templates");
}
