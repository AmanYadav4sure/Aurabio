"use server";

import { clerkClient, auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { AppError } from "@/lib/server/errors";
import { logError } from "@/lib/server/log";
import {
  deleteAccountData,
  saveNotificationPrefs,
} from "@/lib/services/settings-service";

export type SettingsActionState = { ok: boolean; message: string };

export async function updateNotificationsAction(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "You must be signed in." };

  try {
    await saveNotificationPrefs(userId, {
      securityAlerts: formData.get("securityAlerts") === "on",
      productUpdates: formData.get("productUpdates") === "on",
      weeklyDigest: formData.get("weeklyDigest") === "on",
    });
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError
          ? error.message
          : "Could not save notification preferences.",
    };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Notification preferences saved." };
}

/**
 * Destructive account deletion. It requires the exact confirmation phrase,
 * removes uploaded objects and the profile row (cascading every related
 * table), and only then deletes the Clerk account. A failure at any step is
 * reported instead of being hidden.
 */
export async function deleteAccountAction(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const confirmation = String(formData.get("confirm") ?? "").trim().toLowerCase();
  if (confirmation !== "delete my account") {
    return {
      ok: false,
      message: 'Type "delete my account" exactly to confirm.',
    };
  }

  try {
    await deleteAccountData(userId);
  } catch (error) {
    logError("account.delete.data_failed", error);
    return {
      ok: false,
      message:
        "Account deletion did not finish. Some data may already be removed; check your profile before retrying.",
    };
  }

  try {
    const client = await clerkClient();
    await client.users.deleteUser(userId);
  } catch (error) {
    logError("account.delete.clerk_failed", error);
    return {
      ok: false,
      message:
        "Your profile and uploads were deleted, but the sign-in account could not be removed. Contact support with this message.",
    };
  }

  redirect("/");
}
