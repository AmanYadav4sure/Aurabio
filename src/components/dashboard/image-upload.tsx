"use client";

import { useRef, useState } from "react";
import { ImageSquare as ImagePlus, CircleNotch as Loader2, X } from "@phosphor-icons/react/ssr";

import { DarkButton } from "@/components/dashboard/form-controls";
import { cn } from "@/lib/utils";

export function ImageUpload({
  kind,
  value,
  onChange,
  label,
  className,
}: {
  kind: "avatar" | "banner";
  value: string;
  onChange: (url: string) => void;
  label: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            "shrink-0 overflow-hidden border border-white/10 bg-white/[0.03]",
            kind === "avatar"
              ? "size-14 rounded-full"
              : "h-14 w-24 rounded-lg",
          )}
        >
          {value ? (
            <img
              src={value}
              alt=""
              className="size-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-white/20">
              <ImagePlus className="size-4" aria-hidden="true" />
            </span>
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
              <ImagePlus className="size-3.5" aria-hidden="true" />
            )}
            {busy ? "Uploading" : "Upload image"}
          </DarkButton>
          <p className="mt-1 text-[10px] text-white/32">
            PNG, JPEG, WebP or GIF under 4 MB.
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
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
