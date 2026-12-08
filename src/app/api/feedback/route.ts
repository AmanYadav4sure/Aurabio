import { auth } from "@clerk/nextjs/server";

import { validateFeedback } from "@/lib/feedback";
import { getProfileByClerkId } from "@/lib/identity";
import { createFeedback } from "@/lib/services/feedback-service";
import { AppError } from "@/lib/server/errors";
import {
  assertSameOrigin,
  errorResponse,
  readJson,
} from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

/**
 * Closed-beta feedback. Authentication is optional so a tester can report a
 * sign-in bug, but a signed-in report is linked to the Clerk account and
 * profile. Only the message, category and current path are stored — no email,
 * IP or user agent.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    const { userId } = await auth();

    const forwarded = request.headers.get("x-forwarded-for") ?? "local";
    const client = forwarded.split(",")[0]?.trim() || "local";
    enforceRateLimit(`feedback:${userId ?? client}`, 5, 60 * 60_000);

    const parsed = validateFeedback(
      (await readJson(request)) as Record<string, unknown>,
    );

    if (!parsed.ok) {
      if (parsed.honeypot) {
        return Response.json({ ok: true }, { status: 201 });
      }
      throw new AppError(400, parsed.error, "invalid_feedback");
    }

    const profile = userId ? await getProfileByClerkId(userId) : null;

    await createFeedback({
      ...parsed.value,
      clerkUserId: userId,
      profileId: profile?.id ?? null,
    });

    return Response.json(
      { ok: true, message: "Thanks — the team reviews every report." },
      { status: 201, headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return errorResponse(error, "feedback.submit.failed");
  }
}
