"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Check,
  Copy,
  Download,
  ShareNetwork as Share2,
} from "@phosphor-icons/react/ssr";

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
    <section className="rounded-xl border border-[var(--workspace-border)] bg-white p-4 sm:p-5">
      <h2 className="text-base font-semibold text-[var(--workspace-ink)]">
        Share your page
      </h2>
      <p className="mt-1 text-xs text-[var(--workspace-muted)]">
        {published
          ? "Your page is public, so links and the code point at the live address."
          : "Publish and show your page before sharing it."}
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
              toast.error(
                "Could not copy the link. Select the address above to copy it.",
              );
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

        <NativeShare title={text} url={url} published={published} />
      </div>
    </section>
  );
}

function NativeShare({
  title,
  url,
  published,
}: {
  title: string;
  url: string;
  published: boolean;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!published}
      onClick={async () => {
        if (typeof navigator.share !== "function") {
          toast.info("Use Copy link to share your page.");
          return;
        }
        try {
          await navigator.share({ title, url });
        } catch (error) {
          if (!(error instanceof DOMException && error.name === "AbortError"))
            toast.error("Could not open the share menu.");
        }
      }}
    >
      <Share2 aria-hidden="true" className="size-3.5" /> Share
    </Button>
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
