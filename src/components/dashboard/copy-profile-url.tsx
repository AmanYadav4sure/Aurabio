"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";

export function CopyProfileUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard access can be blocked; the URL stays visible next to it.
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
  );
}
