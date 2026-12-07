import { ensureProfile } from "@/lib/identity";
import {
  buildStorageKey,
  recordMediaAsset,
  validateImageFile,
  type UploadKind,
} from "@/lib/services/media-service";
import { requireUserId } from "@/lib/server/auth";
import { AppError } from "@/lib/server/errors";
import { errorResponse, logEvent } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { uploadObject } from "@/lib/storage";

const KINDS: UploadKind[] = ["avatar", "banner"];

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await requireUserId();
    enforceRateLimit(`upload:${userId}`, 10, 60_000);

    const form = await request.formData();
    const file = form.get("file");
    const rawKind = String(form.get("kind") ?? "avatar");

    if (!(file instanceof File)) {
      throw new AppError(400, "Choose an image to upload.", "missing_file");
    }

    const kind = KINDS.find((entry) => entry === rawKind);
    if (!kind) {
      throw new AppError(400, "Unknown upload target.", "invalid_kind");
    }

    const { mimeType, extension } = validateImageFile(file);
    const profile = await ensureProfile(userId);
    const storageKey = buildStorageKey(userId, kind, extension);

    await uploadObject({
      key: storageKey,
      body: new Uint8Array(await file.arrayBuffer()),
      contentType: mimeType,
    });

    await recordMediaAsset(profile.id, {
      storageKey,
      mimeType,
      byteSize: file.size,
      kind,
    });

    logEvent("info", "media.uploaded", { userId, kind, bytes: file.size });

    return Response.json({ url: `/api/media/${storageKey}` }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "media.upload.failed");
  }
}
