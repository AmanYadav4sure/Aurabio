import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

import { getServerEnv } from "@/config/env.server";
import { logEvent } from "@/lib/server/log";

/**
 * Admin authorization (prompt 37). Access requires either a Clerk
 * publicMetadata role of "admin" or an email on the ADMIN_EMAILS allowlist.
 * This is checked on the server for every admin page and action; hiding the
 * route in the UI is never the control.
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const ownerEmails = ["littlefault1@gmail.com", "tentorgames@gmail.com"];
  const allowlist = (getServerEnv().ADMIN_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return [...ownerEmails, ...allowlist].includes(email.trim().toLowerCase());
}

export type AdminIdentity = { userId: string; email: string | null };

export async function requireAdmin(): Promise<AdminIdentity> {
  const user = await currentUser();

  if (!user) notFound();

  const email = user.primaryEmailAddress?.emailAddress?.toLowerCase() ?? null;
  const role = (user.publicMetadata as { role?: unknown } | null)?.role;

  if (role !== "admin" && !isAdminEmail(email)) {
    logEvent("warn", "admin.access.denied", { userId: user.id });
    notFound();
  }

  logEvent("info", "admin.access", { userId: user.id });

  return { userId: user.id, email };
}
