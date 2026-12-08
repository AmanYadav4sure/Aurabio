import { ensureProfile } from "@/lib/identity";
import { hasValidImageSignature } from "@/lib/image-validation";
import { hasValidMediaSignature } from "@/lib/media-validation";
import {
  buildStorageKey,
  recordMediaAsset,
  validateUploadFile,
} from "@/lib/services/media-service";
import { requireUserId } from "@/lib/server/auth";
import { AppError } from "@/lib/server/errors";
import { assertSameOrigin, errorResponse, logEvent } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { uploadObject } from "@/lib/storage";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    const userId = await requireUserId();
    enforceRateLimit(`upload:${userId}`, 10, 60_000);

    const form = await request.formData();
    const file = form.get("file");
    const rawKind = String(form.get("kind") ?? "avatar");

    if (!(file instanceof File)) {
      throw new AppError(400, "Choose a file to upload.", "missing_file");
    }

    const { mimeType, extension, category } = validateUploadFile(file, rawKind);
    const bytes = new Uint8Array(await file.arrayBuffer());

    const signatureOk =
      category === "image"
        ? hasValidImageSignature(bytes, mimeType)
        : hasValidMediaSignature(bytes, mimeType);

    if (!signatureOk) {
      throw new AppError(
        415,
        `That file does not look like a real ${category}.`,
        "invalid_media_data",
      );
    }

    const profile = await ensureProfile(userId);
    const kind = rawKind as Parameters<typeof buildStorageKey>[1];
    const storageKey = buildStorageKey(userId, kind, extension);

    await uploadObject({
      key: storageKey,
      body: bytes,
      contentType: mimeType,
    });

    await recordMediaAsset(profile.id, {
      storageKey,
      mimeType,
      byteSize: file.size,
      kind,
    });

    logEvent("info", "media.uploaded", {
      userId,
      kind,
      category,
      bytes: file.size,
    });

    return Response.json({ url: `/api/media/${storageKey}`, kind }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "media.upload.failed");
  }
}
