import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";
import {
  assertSameOrigin,
  errorResponse,
  readJson,
} from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const REPORT_REASONS = ["spam", "impersonation", "harassment", "adult", "other"] as const;

const reportSchema = z.object({
  username: z.string().trim().min(3).max(30),
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(500).optional().default(""),
});

/**
 * Stores an abuse report from a signed-in visitor. One report per person per
 * profile per day; self-reports are rejected so a profile cannot be flagged by
 * its own owner. Reports are reviewed in the admin surface, not here.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new AppError(401, "Sign in to report a profile.", "unauthenticated");
    }

    assertSameOrigin(request);

    enforceRateLimit(`report:${userId}`, 5, 60 * 60_000);

    const parsed = reportSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      throw new AppError(400, "Choose a reason for the report.", "invalid_body");
    }

    const rows = (await getSql()`
      select id, clerk_user_id from profiles
      where lower(username) = ${parsed.data.username.toLowerCase()}
        and is_published and is_visible
      limit 1
    `) as unknown as Array<{ id: string; clerk_user_id: string }>;

    const profile = rows[0];
    if (!profile) {
      throw new AppError(404, "That profile could not be found.", "profile_not_found");
    }
    if (profile.clerk_user_id === userId) {
      throw new AppError(400, "You cannot report your own profile.", "self_report");
    }

    const recent = (await getSql()`
      select 1 from profile_reports
      where profile_id = ${profile.id}
        and reporter_clerk_id = ${userId}
        and created_at > now() - interval '24 hours'
      limit 1
    `) as unknown as unknown[];

    if (recent.length > 0) {
      throw new AppError(
        409,
        "You already reported this profile today.",
        "duplicate_report",
      );
    }

    await getSql()`
      insert into profile_reports (profile_id, reporter_clerk_id, reason, details)
      values (${profile.id}, ${userId}, ${parsed.data.reason}, ${parsed.data.details || null})
    `;

    return Response.json(
      { ok: true, message: "Thanks — a moderator will review this report." },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return errorResponse(error, "profile.report.failed");
  }
}
