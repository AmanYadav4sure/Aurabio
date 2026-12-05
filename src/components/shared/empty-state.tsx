import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "relative isolate flex flex-col items-center overflow-hidden rounded-2xl border border-dashed border-border-strong bg-foreground/[0.02] px-6 py-14 text-center",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-aurora opacity-70"
      />
      <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-brand-soft text-brand-bright [&_svg]:size-5">
        {icon}
      </div>
      <h3 className="mt-5 text-heading-3">{title}</h3>
      <p className="mt-2 max-w-sm text-body-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
