import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        className="size-6 shrink-0"
      >
        <circle
          cx="12"
          cy="12"
          r="9.25"
          className="fill-none stroke-foreground/25"
          strokeWidth="1.1"
        />
        <circle
          cx="12"
          cy="12"
          r="5.4"
          className="fill-none stroke-foreground/65"
          strokeWidth="1.3"
        />
        <circle cx="12" cy="12" r="2.15" className="fill-foreground" />
      </svg>
      {showWordmark ? (
        <span className="font-sans text-[1.25rem] leading-none font-bold tracking-[-0.03em]">
          {siteConfig.name}
        </span>
      ) : null}
    </span>
  );
}
