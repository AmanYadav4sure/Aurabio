import { normalizeProfileDocument } from "@/lib/profile-document";
import { saveProfileDocument } from "@/lib/services/profile-service";
import { requireUserId } from "@/lib/server/auth";
import { AppError, fieldErrors } from "@/lib/server/errors";
import {
  assertSameOrigin,
  errorResponse,
  logEvent,
  readJson,
} from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { profileDocumentSchema } from "@/lib/validation/profile";

/**
 * Editor autosave. Only the signed-in person's own profile is written, and the
 * body is validated and re-normalized before it reaches the database.
 */
export async function PUT(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    const userId = await requireUserId();
    enforceRateLimit(`document:${userId}`, 90, 60_000);

    const parsed = profileDocumentSchema.safeParse(await readJson(request));

    if (!parsed.success) {
      throw new AppError(
        400,
        "Check the highlighted fields.",
        "invalid_document",
        fieldErrors(parsed.error.issues),
      );
    }

    const doc = normalizeProfileDocument(parsed.data);
    const { savedAt } = await saveProfileDocument(userId, doc);

    logEvent("info", "profile.document.saved", {
      userId,
      socials: doc.socials.length,
      sections: doc.sections.length,
      widgets: doc.widgets.length,
    });

    return Response.json({ savedAt });
  } catch (error) {
    return errorResponse(error, "profile.document.failed");
  }
}
