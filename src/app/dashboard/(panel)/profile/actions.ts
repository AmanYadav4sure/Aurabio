"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

import { getSessionProfile, UsernameTakenError } from "@/lib/identity";
import {
  changeUsername,
  setDiscoverable,
  setPublishing,
  setVisibility,
  saveProfileDocument,
} from "@/lib/services/profile-service";
import { loadProfileDocument } from "@/lib/services/profile-service";
import { sanitizeImageUrl } from "@/lib/profile-document";
import { AppError } from "@/lib/server/errors";
import { profileBasicsSchema } from "@/lib/validation/profile";

export type ProfileActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

const usernameSchema = z.string().min(3).max(20);

export async function updateProfileBasics(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session.userId) {
    return { ok: false, message: "You must be signed in." };
  }

  const raw = {
    displayName: String(formData.get("displayName") ?? ""),
    headline: String(formData.get("headline") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    category: String(formData.get("category") ?? ""),
    avatarUrl: String(formData.get("avatarUrl") ?? ""),
    bannerUrl: String(formData.get("bannerUrl") ?? ""),
  };

  const parsed = profileBasicsSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string") fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const profile = await getSessionProfile();
  if (!profile) return { ok: false, message: "Profile not found." };

  const doc = await loadProfileDocument(profile.clerk_user_id);
  if (!doc) return { ok: false, message: "Profile not found." };

  const next = {
    ...doc,
    displayName: parsed.data.displayName,
    headline: parsed.data.headline,
    bio: parsed.data.bio,
    category: parsed.data.category,
    avatarUrl: sanitizeImageUrl(parsed.data.avatarUrl),
    bannerUrl: sanitizeImageUrl(parsed.data.bannerUrl),
  };

  await saveProfileDocument(profile.clerk_user_id, next);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Profile saved." };
}

export async function claimHandle(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session.userId) {
    return { ok: false, message: "You must be signed in." };
  }

  const username = String(formData.get("username") ?? "").trim();
  const parsed = usernameSchema.safeParse(username);
  if (!parsed.success) {
    return { ok: false, message: "Handle must be 3-20 characters." };
  }

  try {
    await changeUsername(session.userId, parsed.data);
  } catch (error) {
    if (error instanceof UsernameTakenError) {
      return { ok: false, message: "That handle is already taken." };
    }
    return { ok: false, message: "Could not claim that handle." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Handle updated." };
}

export async function toggleVisibility(
  visible: boolean,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session.userId) {
    return { ok: false, message: "You must be signed in." };
  }
  await setVisibility(session.userId, visible);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  return { ok: true, message: visible ? "Profile visible." : "Profile hidden." };
}

export async function toggleDiscovery(
  discoverable: boolean,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session.userId) {
    return { ok: false, message: "You must be signed in." };
  }

  try {
    await setDiscoverable(session.userId, discoverable);
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError
          ? error.message
          : "Could not update discovery. Try again.",
    };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/explore");
  return {
    ok: true,
    message: discoverable
      ? "Your profile can appear in Explore."
      : "Your profile is hidden from Explore.",
  };
}

export async function togglePublish(
  publish: boolean,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session.userId) {
    return { ok: false, message: "You must be signed in." };
  }

  try {
    await setPublishing(session.userId, publish);
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError
          ? error.message
          : "Could not update publishing. Try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  return {
    ok: true,
    message: publish ? "Profile published." : "Profile unpublished.",
  };
}

