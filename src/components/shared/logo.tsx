import Image from "next/image";

import { cn } from "@/lib/utils";

import "./logo.css";

export function Logo({
  className,
  showWordmark = true,
  tone = "dark",
}: {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("brand-logo", tone === "light" && "brand-logo--light", className)}>
      <Image src="/brand/aura-mark.svg" alt="" aria-hidden="true" width={24} height={24} unoptimized className="brand-logo__mark size-6 shrink-0" />
      {showWordmark ? <span className="brand-logo__wordmark"><span>Aura</span><span>Bio</span></span> : null}
    </span>
  );
}
