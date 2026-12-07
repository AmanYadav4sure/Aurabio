import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function FinalCta() {
  return (
    <section
      id="create"
      aria-labelledby="final-cta-heading"
      className="relative isolate scroll-mt-20 overflow-hidden border-b border-border bg-paper text-paper-foreground"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />

      <Container className="relative py-12 md:py-16">
        <h2
          id="final-cta-heading"
          className="font-sans text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.03em]"
        >
          Put your
          <br />
          presence online.
        </h2>

        <div className="mt-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <p className="max-w-sm text-body-lg leading-7 text-paper-foreground/70">
            One address for the work, the sound and the person behind it.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/create"
              className={cn(
                buttonVariants({ size: "xl" }),
                "rounded-full bg-paper-foreground px-7 text-paper hover:bg-paper-foreground/90",
              )}
            >
              Claim your handle
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="/templates"
              className="text-sm font-medium text-paper-foreground/75 transition-colors hover:text-paper-foreground"
            >
              Browse templates
            </Link>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-end">
          <p
            aria-hidden="true"
            className="font-display text-[clamp(4rem,15vw,13rem)] leading-[0.65] tracking-[-0.04em] text-paper-foreground/10 select-none"
          >
            {siteConfig.name}
          </p>
        </div>
      </Container>
    </section>
  );
}
