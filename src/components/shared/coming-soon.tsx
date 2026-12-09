import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border py-(--spacing-section)">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-30"
      />

      <Container className="max-w-3xl">
        <p className="font-mono text-[10px] tracking-[0.22em] text-brand-bright uppercase">
          Placeholder / not implemented
        </p>

        <h1 className="mt-6 text-[clamp(3rem,8vw,6rem)] leading-[0.85] font-semibold tracking-[-0.055em] uppercase">
          {title}
        </h1>

        <p className="mt-5 max-w-xl text-pretty text-body-lg text-muted-foreground">
          {description}
        </p>

        <div className="mt-10 border border-border bg-surface/40 p-5">
          <p className="font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
            Status
          </p>
          <p className="mt-2 text-body-sm leading-6 text-muted-foreground">
            This route exists so every button has somewhere honest to go.
            Authentication, profile creation and the public directory arrive in a
            later milestone. Nothing here is stored.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full rounded-none sm:w-auto",
            )}
          >
            <ArrowLeft aria-hidden="true" />
            Back to home
          </Link>
          <Link
            href="/design"
            className="inline-flex h-11 items-center justify-center px-5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            View the design system
          </Link>
        </div>
      </Container>
    </section>
  );
}
