import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function DesignSection({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(
        "scroll-mt-28 border-t border-border-subtle py-16 sm:py-20",
        className,
      )}
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-eyebrow text-foreground uppercase">{eyebrow}</p>
          <h2 id={`${id}-heading`} className="mt-3 font-display text-[clamp(1.85rem,2.8vw,2.35rem)] leading-[1.05]">
            {title}
          </h2>
          <p className="mt-3 text-body-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="min-w-0 space-y-12">{children}</div>
      </div>
    </section>
  );
}

export function DesignBlock({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-heading-4 text-foreground">{title}</h3>
        {hint ? (
          <span className="font-mono text-[11px] text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}
