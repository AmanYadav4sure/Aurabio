import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { SpecularLink } from "@/components/shared/specular-link";

export function FinalCta() {
  return (
    <section
      id="create"
      aria-labelledby="final-cta-heading"
      className="relative isolate overflow-hidden border-b border-border bg-paper text-paper-foreground"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_-10%,oklch(1_0_0_/_0.55),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />

      <Container className="relative py-10 md:py-14">
        <div className="max-w-2xl">
          <h2
            id="final-cta-heading"
            className="text-balance font-sans text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.03] font-semibold tracking-[-0.03em]"
          >
            Put your{" "}
            <span className="font-display font-normal tracking-[-0.01em]">
              presence
            </span>{" "}
            online.
          </h2>

          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-paper-foreground/70">
            One address for the work, the sound and the person behind it. Claim
            the handle, pick a finish, send it anywhere.
          </p>

          <div className="mt-6 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <SpecularLink href="/create" label="Claim your handle" />
            <Link
              href="/templates"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-1 text-sm font-medium text-paper-foreground/75 underline-offset-4 transition-colors hover:text-paper-foreground hover:underline"
            >
              Browse templates
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
