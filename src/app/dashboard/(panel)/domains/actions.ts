"use server";

import { revalidatePath } from "next/cache";

import { AppError } from "@/lib/server/errors";
import { requireUserId } from "@/lib/server/auth";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { addDomain, removeDomain, verifyDomain } from "@/lib/services/domain-service";

export type DomainActionState = { ok: boolean; message: string };

function failure(error: unknown): DomainActionState {
  return {
    ok: false,
    message:
      error instanceof AppError
        ? error.message
        : "Something went wrong. Try again.",
  };
}

export async function addDomainAction(
  _previous: DomainActionState,
  formData: FormData,
): Promise<DomainActionState> {
  try {
    const userId = await requireUserId();
    const limit = consumeRateLimit(`domain-add:${userId}`, 10, 60 * 60_000);
    if (!limit.ok) {
      throw new AppError(429, "Too many domain changes. Try again later.", "rate_limited");
    }

    const domain = await addDomain(userId, String(formData.get("hostname") ?? ""));
    revalidatePath("/dashboard/domains");
    return {
      ok: true,
      message: `Added ${domain.hostname}. Add the DNS records below, then verify.`,
    };
  } catch (error) {
    return failure(error);
  }
}

export async function verifyDomainAction(
  _previous: DomainActionState,
  formData: FormData,
): Promise<DomainActionState> {
  try {
    const userId = await requireUserId();
    const limit = consumeRateLimit(`domain-verify:${userId}`, 20, 60 * 60_000);
    if (!limit.ok) {
      throw new AppError(429, "Too many verification attempts. Try again later.", "rate_limited");
    }

    const result = await verifyDomain(userId, String(formData.get("hostname") ?? ""));
    revalidatePath("/dashboard/domains");
    return { ok: result.verified, message: result.message };
  } catch (error) {
    return failure(error);
  }
}

export async function removeDomainAction(formData: FormData): Promise<void> {
  const userId = await requireUserId();
  await removeDomain(userId, String(formData.get("hostname") ?? ""));
  revalidatePath("/dashboard/domains");
}
