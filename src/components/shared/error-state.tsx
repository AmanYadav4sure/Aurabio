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
        "flex min-h-[58svh] items-center justify-center bg-[#fbf9fd] py-14 sm:py-20",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 text-center">
        <p className="text-sm font-medium text-[#5d496f]">{code}</p>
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
