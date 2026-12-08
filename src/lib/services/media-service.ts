import "server-only";

import { getSql } from "@/lib/db";
import {
  checkMediaUpload,
  type MediaCategory,
  type MediaUploadKind,
} from "@/lib/media-validation";
import { AppError } from "@/lib/server/errors";

export type UploadKind = MediaUploadKind;

export type MediaAsset = {
  id: string;
  storage_key: string;
  kind: UploadKind;
  mime_type: string | null;
  byte_size: number | null;
  created_at: string;
};

export async function listMediaAssets(profileId: string): Promise<MediaAsset[]> {
  return (await getSql()`
    select id, storage_key, kind, mime_type, byte_size, created_at
    from media_assets
    where profile_id = ${profileId}
    order by created_at desc
    limit 60
  `) as unknown as MediaAsset[];
}

/**
 * Validates an incoming file before anything touches object storage. Declared
 * type and size are checked here; the route also verifies magic bytes.
 */
export function validateUploadFile(
  file: File,
  kind: string,
): {
  mimeType: string;
  extension: string;
  category: MediaCategory;
  maxBytes: number;
} {
  const check = checkMediaUpload(file, kind);

  if (!check.ok) {
    throw new AppError(check.status, check.message, check.code);
  }

  return {
    mimeType: check.mimeType,
    extension: check.extension,
    category: check.category,
    maxBytes: check.maxBytes,
  };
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
