"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  isUsernameAvailable,
  saveOnboardingFields,
  UsernameTakenError,
} from "@/lib/identity";
import { changeUsername } from "@/lib/services/profile-service";
import { recordProductEvent } from "@/lib/services/feedback-service";
import {
  avatarStepSchema,
  categoryStepSchema,
  identityStepSchema,
} from "@/lib/onboarding";
import { validateUsername } from "@/lib/username";
import { templateEditorHref, templateFromRequest, templateOnboardingHref } from "@/lib/template-intent";

import type { OnboardingState } from "./state";

function fieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  return Object.fromEntries(
    issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
  );
}

export async function saveOnboardingStep(
  _previous: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const { userId } = await auth();
  const template = templateFromRequest(formData.get("template"));
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent(templateOnboardingHref(template))}`);

  const step = String(formData.get("step") ?? "");

  if (step === "identity") {
    const parsed = identityStepSchema.safeParse({
      username: formData.get("username"),
      displayName: formData.get("displayName"),
    });

    if (!parsed.success) {
      return {
        status: "error",
        message: "Check the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error.issues),
      };
    }

    try {
      await changeUsername(userId, parsed.data.username);
    } catch (error) {
      if (error instanceof UsernameTakenError) {
        return {
          status: "error",
          message: error.message,
          fieldErrors: { username: error.message },
        };
      }
      throw error;
    }

    await saveOnboardingFields(userId, {
      displayName: parsed.data.displayName,
    });
    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    redirect(templateOnboardingHref(template, "category"));
  }

  if (step === "category") {
    const parsed = categoryStepSchema.safeParse({
      category: formData.get("category"),
      theme: formData.get("theme"),
    });

    if (!parsed.success) {
      return {
        status: "error",
        message: "Pick a category and a theme.",
        fieldErrors: fieldErrors(parsed.error.issues),
      };
    }

    await saveOnboardingFields(userId, {
      category: parsed.data.category,
      theme: parsed.data.theme,
    });
    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    redirect(templateOnboardingHref(template, "finish"));
  }

  if (step === "finish") {
    const parsed = avatarStepSchema.safeParse({
      avatarUrl: formData.get("avatarUrl"),
      bio: formData.get("bio"),
    });

    if (!parsed.success) {
      return {
        status: "error",
        message: "Check the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error.issues),
      };
    }

    await saveOnboardingFields(userId, {
      avatarUrl: parsed.data.avatarUrl,
      bio: parsed.data.bio,
      complete: true,
    });
    await recordProductEvent("onboarding_completed", { clerkUserId: userId });
    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    redirect(templateEditorHref(template));
  }

  return { status: "error", message: "Unknown step. Reload the page." };
}

export async function checkUsernameAvailability(
  rawUsername: string,
): Promise<{ available: boolean; message: string | null }> {
  const { userId } = await auth();
  if (!userId) return { available: false, message: "Sign in again." };

  const problem = validateUsername(rawUsername);
  if (problem) return { available: false, message: problem };

  const available = await isUsernameAvailable(rawUsername);

  return {
    available,
    message: available ? null : "That username is taken.",
  };
}
