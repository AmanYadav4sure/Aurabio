import { z } from "zod";

import { setPublishing, setVisibility } from "@/lib/services/profile-service";
import { requireUserId } from "@/lib/server/auth";
import { AppError } from "@/lib/server/errors";
import {
  assertSameOrigin,
  errorResponse,
  logEvent,
  readJson,
} from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const publishSchema = z.object({
  published: z.boolean().optional(),
  visible: z.boolean().optional(),
});

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    const userId = await requireUserId();
    enforceRateLimit(`publish:${userId}`, 20, 60_000);

    const parsed = publishSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      throw new AppError(400, "Send a publish or visibility flag.", "invalid_body");
    }

    if (typeof parsed.data.published === "boolean") {
      await setPublishing(userId, parsed.data.published);
    }
    if (typeof parsed.data.visible === "boolean") {
      await setVisibility(userId, parsed.data.visible);
    }

    logEvent("info", "profile.publishing.changed", {
      userId,
      published: parsed.data.published ?? null,
      visible: parsed.data.visible ?? null,
    });

    return Response.json({
      published: parsed.data.published ?? null,
      visible: parsed.data.visible ?? null,
    });
  } catch (error) {
    return errorResponse(error, "profile.publishing.failed");
  }
}
