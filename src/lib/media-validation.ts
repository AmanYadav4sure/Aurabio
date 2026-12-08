/**
 * Audio and video upload rules, plus the shared upload-kind catalogue.
 *
 * Import-free so `node:test` can load it directly and so no server-only module
 * ends up in the editor bundle. Image signature checks live in
 * `image-validation.ts`; this module covers the media types added for the
 * music player and the background system.
 */

export type MediaCategory = "image" | "audio" | "video";

export type MediaUploadKind =
  | "avatar"
  | "banner"
  | "cover"
  | "background-image"
  | "background-video"
  | "audio";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 16 * 1024 * 1024;

type UploadMeta = {
  category: MediaCategory;
  mimeTypes: string[];
  accept: string;
  maxBytes: number;
  hint: string;
};

/** One source of truth for the upload API, the editor pickers and copy. */
export const MEDIA_UPLOAD_META: Record<MediaUploadKind, UploadMeta> = {
  avatar: {
    category: "image",
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    accept: "image/png,image/jpeg,image/webp,image/gif",
    maxBytes: MAX_IMAGE_BYTES,
    hint: "PNG, JPEG, WebP or GIF under 4 MB.",
  },
  banner: {
    category: "image",
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    accept: "image/png,image/jpeg,image/webp,image/gif",
    maxBytes: MAX_IMAGE_BYTES,
    hint: "PNG, JPEG, WebP or GIF under 4 MB.",
  },
  cover: {
    category: "image",
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    accept: "image/png,image/jpeg,image/webp,image/gif",
    maxBytes: MAX_IMAGE_BYTES,
    hint: "Square artwork works best. PNG, JPEG, WebP or GIF under 4 MB.",
  },
  "background-image": {
    category: "image",
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    accept: "image/png,image/jpeg,image/webp,image/gif",
    maxBytes: MAX_IMAGE_BYTES,
    hint: "PNG, JPEG, WebP or GIF under 4 MB. It is shown behind your cards, so a dark image works best.",
  },
  audio: {
    category: "audio",
    mimeTypes: [
      "audio/mpeg",
      "audio/ogg",
      "audio/wav",
      "audio/x-wav",
      "audio/mp4",
      "audio/x-m4a",
      "audio/webm",
    ],
    accept: "audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/x-m4a,audio/webm",
    maxBytes: MAX_AUDIO_BYTES,
    hint: "MP3, OGG, WAV, M4A or WebM under 8 MB. Nothing autoplays.",
  },
  "background-video": {
    category: "video",
    mimeTypes: ["video/mp4", "video/webm"],
    accept: "video/mp4,video/webm",
    maxBytes: MAX_VIDEO_BYTES,
    hint: "MP4 or WebM under 16 MB. Keep loops short: visitors on mobile pay for the download.",
  },
};

export const MEDIA_UPLOAD_KINDS = Object.keys(
  MEDIA_UPLOAD_META,
) as MediaUploadKind[];

export function isMediaUploadKind(value: string): value is MediaUploadKind {
  return (MEDIA_UPLOAD_KINDS as string[]).includes(value);
}

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/webm": "weba",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export type UploadCheck =
  | {
      ok: true;
      mimeType: string;
      extension: string;
      category: MediaCategory;
      maxBytes: number;
    }
  | { ok: false; status: number; code: string; message: string };

/**
 * Validates declared type and size before anything is uploaded. The magic-byte
 * check in `hasValidMediaSignature` runs afterwards on the real bytes.
 */
export function checkMediaUpload(
  file: { type: string; size: number },
  kind: string,
): UploadCheck {
  if (!isMediaUploadKind(kind)) {
    return {
      ok: false,
      status: 400,
      code: "invalid_kind",
      message: "Unknown upload target.",
    };
  }

  const meta = MEDIA_UPLOAD_META[kind];

  if (file.size <= 0) {
    return {
      ok: false,
      status: 400,
      code: "empty_file",
      message: "That file is empty.",
    };
  }

  if (file.size > meta.maxBytes) {
    return {
      ok: false,
      status: 413,
      code: "too_large",
      message: `Keep the ${meta.category} under ${Math.round(
        meta.maxBytes / (1024 * 1024),
      )} MB.`,
    };
  }

  if (!meta.mimeTypes.includes(file.type)) {
    const expected =
      meta.category === "audio"
        ? "an MP3, OGG, WAV, M4A or WebM audio file"
        : meta.category === "video"
          ? "an MP4 or WebM video"
          : "a PNG, JPEG, WebP or GIF image";
    return {
      ok: false,
      status: 415,
      code: "unsupported_type",
      message: `Upload ${expected}.`,
    };
  }

  return {
    ok: true,
    mimeType: file.type,
    extension: EXTENSIONS[file.type] ?? "bin",
    category: meta.category,
    maxBytes: meta.maxBytes,
  };
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  if (bytes.length < start + length) return "";
  return String.fromCharCode(...bytes.slice(start, start + length));
}

/**
 * Magic-byte checks for audio and video. A browser-declared MIME type is never
 * trusted on its own, and storage must never hold a mislabelled executable.
 */
export function hasValidMediaSignature(
  bytes: Uint8Array,
  mimeType: string,
): boolean {
  switch (mimeType) {
    case "audio/mpeg":
      // ID3v2 tag or an MPEG audio frame sync.
      return (
        ascii(bytes, 0, 3) === "ID3" ||
        (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
      );
    case "audio/ogg":
      return ascii(bytes, 0, 4) === "OggS";
    case "audio/wav":
    case "audio/x-wav":
      return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WAVE";
    case "audio/mp4":
    case "audio/x-m4a":
    case "video/mp4":
      // ISO base media files put their brand at byte 4: ftyp.
      return ascii(bytes, 4, 4) === "ftyp";
    case "audio/webm":
    case "video/webm":
      // EBML header used by WebM/Matroska.
      return startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3]);
    default:
      return false;
  }
}
