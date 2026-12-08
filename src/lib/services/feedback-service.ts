import "server-only";

import type { FeedbackCategory, FeedbackStatus } from "@/lib/feedback";
import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";

function isMissingRelation(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = (error as { code?: string }).code;
  return code === "42P01" || code === "42703";
}

async function safe<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (isMissingRelation(error)) return fallback;
    throw error;
  }
}

export async function createFeedback(input: {
  category: FeedbackCategory;
  message: string;
  pagePath: string;
  clerkUserId: string | null;
  profileId: string | null;
}): Promise<void> {
  try {
    await getSql()`
      insert into beta_feedback (profile_id, clerk_user_id, category, message, page_path)
      values (
        ${input.profileId},
        ${input.clerkUserId},
        ${input.category},
        ${input.message},
        ${input.pagePath || null}
      )
    `;
  } catch (error) {
    if (isMissingRelation(error)) {
      throw new AppError(
        503,
        "Feedback is not available on this deployment yet.",
        "feedback_unavailable",
      );
    }
    throw error;
  }

  await recordProductEvent("feedback_submitted", {
    profileId: input.profileId,
    clerkUserId: input.clerkUserId,
  });
}

export type FeedbackRow = {
  id: string;
  category: FeedbackCategory;
  message: string;
  page_path: string | null;
  status: FeedbackStatus;
  created_at: string;
  username: string | null;
  display_name: string | null;
};

export async function listFeedback(
  status: FeedbackStatus | "all" = "new",
): Promise<FeedbackRow[]> {
  return safe(
    async () =>
      (await getSql().query(
        `select f.id, f.category, f.message, f.page_path, f.status, f.created_at,
                p.username, p.display_name
           from beta_feedback f
           left join profiles p on p.id = f.profile_id
          where ($1 = 'all' or f.status = $1)
          order by f.created_at desc
          limit 200`,
        [status],
      )) as unknown as FeedbackRow[],
    [],
  );
}

export async function setFeedbackStatus(
  id: string,
  status: FeedbackStatus,
): Promise<void> {
  const rows = (await getSql()`
    update beta_feedback
    set status = ${status}, updated_at = now()
    where id = ${id}
    returning id
  `) as unknown as Array<{ id: string }>;

  if (!rows[0]) {
    throw new AppError(404, "Feedback not found.", "feedback_not_found");
  }
}

export type FeedbackStats = {
  newCount: number;
  total: number;
  onboardingCompleted: number;
  profilesPublished: number;
};

export async function getFeedbackStats(): Promise<FeedbackStats> {
  return safe(
    async () => {
      const rows = (await getSql()`
        select
          (select count(*) from beta_feedback where status = 'new')::int as new_count,
          (select count(*) from beta_feedback)::int as total,
          (select count(*) from product_events where event = 'onboarding_completed')::int as onboarding_completed,
          (select count(*) from product_events where event = 'profile_published')::int as profiles_published
      `) as unknown as Array<{
        new_count: number;
        total: number;
        onboarding_completed: number;
        profiles_published: number;
      }>;

      const row = rows[0];
      return {
        newCount: row?.new_count ?? 0,
        total: row?.total ?? 0,
        onboardingCompleted: row?.onboarding_completed ?? 0,
        profilesPublished: row?.profiles_published ?? 0,
      };
    },
    { newCount: 0, total: 0, onboardingCompleted: 0, profilesPublished: 0 },
  );
}

/** Best-effort beta analytics; never blocks the product action it records. */
export async function recordProductEvent(
  event: "onboarding_completed" | "profile_published" | "profile_shared" | "feedback_submitted",
  input: {
    profileId?: string | null;
    clerkUserId?: string | null;
    metadata?: Record<string, string | number | boolean>;
  } = {},
): Promise<void> {
  try {
    await getSql()`
      insert into product_events (event, profile_id, clerk_user_id, metadata)
      values (
        ${event},
        ${input.profileId ?? null},
        ${input.clerkUserId ?? null},
        ${JSON.stringify(input.metadata ?? {})}::jsonb
      )
    `;
  } catch {
    // Beta analytics is best-effort: a missing table, constraint or transient
    // database error must never block onboarding or publishing.
  }
}
