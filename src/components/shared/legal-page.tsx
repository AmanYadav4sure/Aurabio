import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-30"
        />

        <Container className="max-w-3xl py-14 sm:py-20">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
            Legal
          </p>
          <h1 className="mt-4 max-w-3xl font-sans text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
            {intro}
          </p>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            Last updated {updated}
          </p>
        </Container>
      </section>

      <Container className="max-w-3xl py-12 md:py-16">
        <div className="space-y-10">{children}</div>
      </Container>
    </>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border pt-7">
      <h2 className="font-sans text-xl font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}
