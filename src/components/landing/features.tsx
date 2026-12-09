import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { SpotlightCard } from "@/components/bits/spotlight-card";
import { buttonVariants } from "@/components/ui/button";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "A domain you own",
    detail:
      `Use ${profileAddress("yourname")} or point a domain you already own at the page. Certificates and redirects are handled.`,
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
        <div id="features-heading">
          <SectionHeading
            title="The parts that matter."
            description="Six pieces that make the page useful, not just good-looking."
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {features.map((feature) => (
            <SpotlightCard
              key={feature.title}
              theme="light"
              spotlightColor="#18181b"
              intensity={0.11}
              spotlightSize={320}
              softness={0.82}
              borderGlow={0.55}
              proximity={90}
              smoothing={0.34}
              grain={0.1}
              style={{ borderRadius: 20 }}
              className="flex flex-col justify-between p-8 sm:p-10"
            >
              <div>
                <h3 className="font-display text-[clamp(1.75rem,2.8vw,2.4rem)] leading-[1.06] tracking-[-0.015em]">
                  {feature.title}
                </h3>
                <p className="mt-3 max-w-sm text-body-sm leading-relaxed text-muted-foreground">
                  {feature.detail}
                </p>
              </div>
              <Link
                href="/create"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-7 self-start rounded-lg px-5",
                )}
              >
                Try it
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </SpotlightCard>
          ))}
        </div>
      </Container>
    </section>
  );
}
