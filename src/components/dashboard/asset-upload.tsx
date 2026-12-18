"use client";

import { useRef, useState } from "react";
import { ImageSquare as ImagePlus, CircleNotch as Loader2, MusicNotes as Music4, Video, X } from "@phosphor-icons/react/ssr";

import { DarkButton } from "@/components/dashboard/form-controls";
import {
  MEDIA_UPLOAD_META,
  type MediaUploadKind,
} from "@/lib/media-validation";
import { cn } from "@/lib/utils";

/**
 * Upload picker for the media that is not an avatar or banner: audio tracks,
 * cover art, and background images or videos. The file goes through
 * `/api/uploads`, which validates type, size and magic bytes server-side.
 */
export function AssetUpload({
  kind,
  value,
  onChange,
  label,
  className,
}: {
  kind: MediaUploadKind;
  value: string;
  onChange: (url: string) => void;
  label: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meta = MEDIA_UPLOAD_META[kind];

  async function upload(file: File) {
    setBusy(true);
    setError(null);

    try {
      const body = new FormData();
      body.set("file", file);
      body.set("kind", kind);

      const response = await fetch("/api/uploads", { method: "POST", body });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "The upload failed. Try again.");
      }

      onChange(payload.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "The upload failed.",
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const Icon =
    meta.category === "audio" ? Music4 : meta.category === "video" ? Video : ImagePlus;

  return (
    <div data-dashboard-control className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium tracking-[0.08em] text-white/55 uppercase">
          {label}
        </p>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] text-white/40 hover:text-white"
          >
            <X className="size-3" aria-hidden="true" />
            Remove
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-white/[0.03] text-white/25",
            meta.category === "image" ? "h-14 w-24 rounded-lg" : "h-12 w-20 rounded-lg",
          )}
        >
          {value && meta.category === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" loading="lazy" />
          ) : (
            <Icon className="size-4" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <DarkButton
            variant="secondary"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Icon className="size-3.5" aria-hidden="true" />
            )}
            {busy ? "Uploading" : `Upload ${meta.category}`}
          </DarkButton>
          <p className="mt-1 text-[10px] leading-relaxed text-white/32">{meta.hint}</p>
        </div>
      </div>

      {value && meta.category === "audio" ? (
        <audio
          controls
          preload="metadata"
          src={value}
          aria-label={`Preview ${label}`}
          className="h-9 w-full"
        />
      ) : null}

      {value && meta.category === "video" ? (
        <video
          src={value}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`Preview ${label}`}
          className="max-h-28 w-full rounded-lg border border-white/10 object-cover"
        />
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept={meta.accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />

      {error ? (
        <p className="text-[11px] text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
