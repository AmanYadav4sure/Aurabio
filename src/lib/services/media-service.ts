import "server-only";

import { getSql } from "@/lib/db";
import { AppError } from "@/lib/server/errors";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export type UploadKind = "avatar" | "banner";

/** Validates an incoming file before anything touches object storage. */
export function validateImageFile(file: File): {
  mimeType: string;
  extension: string;
} {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new AppError(
      415,
      "Upload a PNG, JPEG, WebP or GIF image.",
      "unsupported_type",
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new AppError(413, "Keep the image under 4 MB.", "too_large");
  }

  return { mimeType: file.type, extension: EXTENSIONS[file.type] };
}

export function buildStorageKey(
  clerkUserId: string,
  kind: UploadKind,
  extension: string,
): string {
  const safeUser = clerkUserId.replace(/[^a-zA-Z0-9_-]/g, "");
  return `profiles/${safeUser}/${kind}-${crypto.randomUUID()}.${extension}`;
}

/** Records the asset so account deletion and cleanup can find it later. */
export async function recordMediaAsset(
  profileId: string,
  asset: {
    storageKey: string;
    mimeType: string;
    byteSize: number;
    kind: UploadKind;
  },
): Promise<void> {
  await getSql()`
    insert into media_assets (profile_id, storage_key, kind, mime_type, byte_size)
    values (
      ${profileId},
      ${asset.storageKey},
      ${asset.kind},
      ${asset.mimeType},
      ${asset.byteSize}
    )
    on conflict (storage_key) do nothing
  `;
}
