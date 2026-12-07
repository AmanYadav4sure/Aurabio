import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-30"
      />

      <Container className="py-14 sm:py-20">
        <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
          {eyebrow}
        </p>

        <h1 className="mt-5 max-w-4xl text-balance font-sans text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.03em]">
          {title}
        </h1>

        {description ? (
          <p className="mt-5 max-w-xl text-pretty text-body-lg leading-[1.47] font-medium text-muted-foreground">
            {description}
          </p>
        ) : null}

        {actions ? (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {actions}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
