import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "A domain you own",
    detail:
      "Use aurabio.app/yourname or point a domain you already own at the page. Certificates and redirects are handled.",
  },
  {
    title: "A theme with rules",
    detail:
      "Palette, type, spacing and shape are tokens. Change the accent once and every section follows.",
  },
  {
    title: "Sound on the page",
    detail:
      "Pin a track, release or live stream. Visitors choose when it plays; nothing autoplays.",
  },
  {
    title: "Links with context",
    detail:
      "Group work, writing, shop and socials into sections so the page reads like you arranged it.",
  },
  {
    title: "Numbers that make sense",
    detail:
      "See which links get opened and where people leave. No third-party ad pixels or cookie wall.",
  },
  {
    title: "Fast on a bad connection",
    detail:
      "Server-rendered pages, small client bundles, keyboard-first controls and reduced-motion support.",
  },
] as const;

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-20 border-b border-border py-12 md:py-16"
    >
      <Container>
        <div id="features-heading" className="mx-auto max-w-2xl text-center">
          <SectionHeading
            index="03"
            label="Capabilities"
            title="The parts that matter."
            description="Six pieces that make the page useful, not just good-looking."
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              data-reveal
              className={cn(
                "flex flex-col items-center justify-between rounded-2xl border border-border px-6 py-10 text-center sm:px-10 sm:py-12",
                index % 2 === 0 ? "bg-surface" : "bg-surface-raised",
              )}
            >
              <div>
                <h3 className="font-display text-[clamp(1.75rem,2.8vw,2.4rem)] leading-[1.06] tracking-[-0.015em]">
                  {feature.title}
                </h3>
                <p className="mx-auto mt-3 max-w-sm text-body-sm leading-relaxed text-muted-foreground">
                  {feature.detail}
                </p>
              </div>
              <Link
                href="/create"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-7 rounded-full px-5",
                )}
              >
                Try it
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
