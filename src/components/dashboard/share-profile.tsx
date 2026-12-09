"use client";

import { useState } from "react";
import { Check, Copy, Download, ShareNetwork as Share2 } from "@phosphor-icons/react/ssr";

import { Button, buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function ShareProfile({
  url,
  username,
  displayName,
  published,
}: {
  url: string;
  username: string;
  displayName: string;
  published: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const text = `${displayName} on ${siteConfig.name}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  if (!username) return null;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
      <h2 className="text-sm font-medium text-white">Share</h2>
      <p className="mt-1 text-xs text-white/45">
        {published
          ? "Your page is public, so links and the code point at the live address."
          : "Sharing is disabled until the page is published."}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!published}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            } catch {
              // Clipboard can be blocked; the URL is shown above.
            }
          }}
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy link"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={!published}
          onClick={() => {
            const download = document.createElement("a");
            download.href = `/api/profile/qr?username=${encodeURIComponent(username)}`;
            download.download = `${username}-qr.svg`;
            download.click();
          }}
        >
          <Download aria-hidden="true" className="size-3.5" />
          QR code
        </Button>

        <ShareLink
          href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
          label="WhatsApp"
          disabled={!published}
        />
        <ShareLink
          href={`https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}`}
          label="X"
          disabled={!published}
        />
        <ShareLink
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          label="Facebook"
          disabled={!published}
        />

        <Button
          variant="outline"
          size="sm"
          disabled={!published}
          onClick={async () => {
            if (typeof navigator.share !== "function") return;
            try {
              await navigator.share({ title: text, url });
            } catch {
              // The user dismissed the sheet; nothing to report.
            }
          }}
        >
          <Share2 aria-hidden="true" className="size-3.5" />
          Share
        </Button>
      </div>
    </div>
  );
}

function ShareLink({
  href,
  label,
  disabled,
}: {
  href: string;
  label: string;
  disabled: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      onClick={(event) => {
        if (disabled) event.preventDefault();
      }}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        disabled && "pointer-events-none opacity-50",
      )}
    >
      {label}
    </a>
  );
}
