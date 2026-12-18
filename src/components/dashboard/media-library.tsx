"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Copy, FileAudio as FileAudio2, Image as ImageIcon, Video } from "@phosphor-icons/react/ssr";

import { AssetUpload } from "@/components/dashboard/asset-upload";
import { MEDIA_UPLOAD_META, MEDIA_UPLOAD_KINDS, type MediaUploadKind } from "@/lib/media-validation";
import type { MediaAsset } from "@/lib/services/media-service";

const LABELS: Record<MediaUploadKind, string> = {
  avatar: "Avatar",
  banner: "Banner",
  cover: "Cover art",
  "background-image": "Background image",
  "background-video": "Background video",
  audio: "Audio track",
};

export function MediaLibrary({ assets }: { assets: MediaAsset[] }) {
  const router = useRouter();
  const [kind, setKind] = useState<MediaUploadKind>("background-image");
  const [latest, setLatest] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(new URL(url, window.location.origin).toString());
      setCopied(url);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">Your assets</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">Media library</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52604e]">
          Upload images, audio, and background video. Copy a file URL or choose it in the editor.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <h2 className="text-sm font-medium text-[#141710]">Add a file</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
          <label className="space-y-2 text-xs text-[#52604e]">
            <span>File purpose</span>
            <select
              value={kind}
              onChange={(event) => { setKind(event.target.value as MediaUploadKind); setLatest(""); }}
              className="h-10 w-full rounded-lg border border-[#dce5d1] bg-[#fffef6] px-3 text-sm text-[#141710] outline-none focus:border-[#26743a]/35"
            >
              {MEDIA_UPLOAD_KINDS.map((value) => <option key={value} value={value}>{LABELS[value]}</option>)}
            </select>
          </label>
          <AssetUpload
            key={kind}
            kind={kind}
            label={LABELS[kind]}
            value={latest}
            onChange={(url) => { setLatest(url); if (url) router.refresh(); }}
          />
        </div>
        <p className="mt-3 text-xs text-[#52604e]">{MEDIA_UPLOAD_META[kind].hint}</p>
      </section>

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-[#141710]">Recent uploads</h2>
          <span className="font-mono text-[11px] text-[#52604e]">{assets.length} shown</span>
        </div>
        {assets.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-8 text-sm text-[#52604e]">
            No uploads yet. Add one above, then place it in your <Link href="/dashboard/editor" className="underline underline-offset-4">profile editor</Link>.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => {
              const url = `/api/media/${asset.storage_key}`;
              const category = asset.mime_type?.startsWith("audio/") ? "audio" : asset.mime_type?.startsWith("video/") ? "video" : "image";
              return (
                <article key={asset.id} className="overflow-hidden rounded-2xl border border-[#dce5d1] bg-[#fffef6]">
                  <div className="grid h-36 place-items-center bg-[#e9f2df] text-[#52604e]">
                    {category === "image" ? (
                      // Uploaded files use the authenticated media proxy and need no remote loader.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt="" loading="lazy" className="size-full object-cover" />
                    ) : category === "video" ? (
                      <Video className="size-7" aria-hidden="true" />
                    ) : (
                      <FileAudio2 className="size-7" aria-hidden="true" />
                    )}
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-[#354b34]">
                        {category === "image" ? <ImageIcon className="size-3.5" aria-hidden="true" /> : null}
                        {LABELS[asset.kind] ?? asset.kind}
                      </span>
                      <span className="font-mono text-[10px] text-[#62705e]">
                        {asset.byte_size ? `${(Number(asset.byte_size) / 1024 / 1024).toFixed(1)} MB` : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copy(url)}
                      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#dce5d1] text-xs text-[#354b34] hover:bg-[#e9f2df]"
                    >
                      {copied === url ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                      {copied === url ? "Copied URL" : "Copy URL"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
