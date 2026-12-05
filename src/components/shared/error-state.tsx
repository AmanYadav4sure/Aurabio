import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ErrorStateProps = {
  code: string;
  title: string;
  description: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Shared presentation for the 404, route error and global error pages.
 * Actions are passed as children so this stays a Server Component.
 */
export function ErrorState({
  code,
  title,
  description,
  children,
  className,
}: ErrorStateProps) {
  return (
    <section
      className={cn(
        "relative isolate flex min-h-[70svh] items-center justify-center overflow-hidden py-20 sm:py-28",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute top-1/2 left-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/15 blur-[110px]" />
        <div className="absolute top-1/3 left-2/3 size-[18rem] rounded-full bg-info/10 blur-[90px]" />
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 text-center">
        <p className="text-eyebrow text-brand-bright uppercase">{code}</p>
        <h1 className="mt-5 text-balance text-heading-1">{title}</h1>
        <p className="mt-4 max-w-md text-pretty text-body-lg text-muted-foreground">
          {description}
        </p>
        {children ? (
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
