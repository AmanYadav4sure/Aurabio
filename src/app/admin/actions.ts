"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/server/admin";
import { AppError } from "@/lib/server/errors";
import {
  addReservedName,
  logAdminEvent,
  removeProfileContent,
  removeReservedName,
  resolveReport,
  restoreProfile,
  suspendProfile,
} from "@/lib/services/admin-service";
import { setFeedbackStatus } from "@/lib/services/feedback-service";

function returnPath(formData: FormData, fallback: string): string {
  const raw = String(formData.get("redirectTo") ?? "");
  return raw.startsWith("/admin") ? raw : fallback;
}

function finish(path: string, message: string, ok: boolean): never {
  const key = ok ? "notice" : "error";
  redirect(`${path}?${key}=${encodeURIComponent(message)}`);
}

export async function suspendProfileAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const path = returnPath(formData, "/admin");
  let message = "Profile suspended.";

  try {
    await suspendProfile(
      admin,
      String(formData.get("profileId") ?? ""),
      String(formData.get("reason") ?? ""),
    );
    revalidatePath("/admin");
    revalidatePath("/admin/reports");
    revalidatePath("/explore");
  } catch (error) {
    message = error instanceof AppError ? error.message : "Could not suspend the profile.";
    finish(path, message, false);
  }

  finish(path, message, true);
}

export async function restoreProfileAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const path = returnPath(formData, "/admin");

  try {
    await restoreProfile(
      admin,
      String(formData.get("profileId") ?? ""),
      String(formData.get("reason") ?? ""),
    );
    revalidatePath("/admin");
    revalidatePath("/admin/reports");
    revalidatePath("/explore");
  } catch (error) {
    finish(path, error instanceof AppError ? error.message : "Could not restore the profile.", false);
  }

  finish(path, "Profile restored.", true);
}

export async function removeContentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const path = returnPath(formData, "/admin");

  try {
    await removeProfileContent(
      admin,
      String(formData.get("profileId") ?? ""),
      String(formData.get("reason") ?? ""),
    );
    revalidatePath("/admin");
    revalidatePath("/admin/reports");
    revalidatePath("/explore");
  } catch (error) {
    finish(path, error instanceof AppError ? error.message : "Could not remove the content.", false);
  }

  finish(path, "Profile content removed and recorded.", true);
}

export async function resolveReportAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const path = returnPath(formData, "/admin/reports");
  const status = formData.get("status") === "dismissed" ? "dismissed" : "resolved";

  try {
    await resolveReport(
      admin,
      String(formData.get("reportId") ?? ""),
      status,
      String(formData.get("note") ?? ""),
    );
    revalidatePath("/admin/reports");
    revalidatePath("/admin");
  } catch (error) {
    finish(path, error instanceof AppError ? error.message : "Could not update the report.", false);
  }

  finish(path, status === "resolved" ? "Report resolved." : "Report dismissed.", true);
}

export async function updateFeedbackStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const status =
    formData.get("status") === "reviewing"
      ? "reviewing"
      : formData.get("status") === "resolved"
        ? "resolved"
        : "new";

  try {
    await setFeedbackStatus(String(formData.get("feedbackId") ?? ""), status);
    await logAdminEvent(admin, `feedback.${status}`, "beta feedback");
    revalidatePath("/admin/feedback");
  } catch (error) {
    finish(
      "/admin/feedback",
      error instanceof AppError ? error.message : "Could not update the feedback.",
      false,
    );
  }

  finish("/admin/feedback", `Feedback marked ${status}.`, true);
}

export async function addReservedNameAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  try {
    await addReservedName(admin, String(formData.get("name") ?? ""));
    revalidatePath("/admin/reserved");
  } catch (error) {
    finish("/admin/reserved", error instanceof AppError ? error.message : "Could not reserve the name.", false);
  }

  finish("/admin/reserved", "Name reserved.", true);
}

export async function removeReservedNameAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  try {
    await removeReservedName(admin, String(formData.get("name") ?? ""));
    revalidatePath("/admin/reserved");
  } catch (error) {
    finish("/admin/reserved", error instanceof AppError ? error.message : "Could not release the name.", false);
  }

  finish("/admin/reserved", "Name released.", true);
}
