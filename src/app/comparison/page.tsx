import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COMPARISON_DATA = [
  {
    platform: "Instagram",
    monthlyActiveUsers: 2000000000,
    bestFor: "Visual content, brand building",
    score: 9.5,
  },
  {
    platform: "TikTok",
    monthlyActiveUsers: 1600000000,
    bestFor: "Viral content, discoverability",
    score: 9.2,
  },
  {
    platform: "YouTube",
    monthlyActiveUsers: 2500000000,
    bestFor: "Long-form, monetization",
    score: 8.8,
  },
  {
    platform: "X",
    monthlyActiveUsers: 600000000,
    bestFor: "Real-time, conversation",
    score: 8.5,
  },
  {
    platform: "GitHub",
    monthlyActiveUsers: 100000000,
    bestFor: "Developer, portfolios",
    score: 9.0,
  },
  {
    platform: "LinkedIn",
    monthlyActiveUsers: 310000000,
    bestFor: "Professional, B2B",
    score: 8.2,
  },
  {
    platform: "Twitch",
    monthlyActiveUsers: 140000000,
    bestFor: "Live streaming, gaming",
    score: 7.8,
  },
  {
    platform: "Spotify",
    monthlyActiveUsers: 600000000,
    bestFor: "Music, audio",
    score: 8.0,
  },
] as const;

export const metadata: Metadata = publicPageMetadata({
  title: "Comparison",
  description:
    "Compare profile platforms and link in bio tools. See how AuraBio stacks up against Linktree, Later and other services.",
  alternates: { canonical: "/comparison" },
});

export default function ComparisonPage() {
  return (
    <section
      id="comparison"
      aria-labelledby="comparison-heading"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_-10%,oklch(1_0_0_/_0.55),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />

      <Container className="relative py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h1
              id="comparison-heading"
              className="text-balance font-sans text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.02em] mb-4"
            >
              Platform comparison
            </h1>
            <p
              className="text-lg text-body-lg leading-relaxed text-muted-foreground mb-8 max-w-2xl mx-auto"
            >
              See how AuraBio compares to other profile and link in bio platforms.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {COMPARISON_DATA.map((item) => {
              const scoreClass =
                item.score >= 9
                  ? "text-primary"
                  : item.score >= 8
                    ? "text-muted-foreground"
                    : "text-destructive";

              return (
                <div
                  key={item.platform}
                  className={cn(
                    "rounded-2xl border border-border bg-background p-5 sm:p-6 lg:p-8 hover:bg-surface-raised transition-colors",
                    "flex flex-col h-full",
                  )}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={cn(
                        "size-10 rounded-full bg-primary/10 text-primary/70 flex items-center justify-center",
                        "flex-shrink-0",
                      )}
                    >
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </div>
                    <span
                      className="text-sm font-medium text-primary"
                    >
                      {item.platform}
                    </span>
                  </div>

                  <p className="text-sm text-body-sm leading-relaxed text-muted-foreground mb-4 line-clamp-2">
                    {item.bestFor}
                  </p>

                  <div className="mb-4">
                    <p className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground mb-1">
                      Monthly active users
                    </p>
                    <p className="text-2xl font-semibold">
                      {item.monthlyActiveUsers.toLocaleString()}
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground mb-1">
                      Score
                    </p>
                    <p className={cn("text-3xl font-bold", scoreClass)}>
                      {item.score}
                    </p>
                  </div>

                  <Link
                    href={`/create?from=comparison-${item.platform.toLowerCase()}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "mt-auto w-full",
                    )}
                  >
                    Start with AuraBio
                    <ArrowUpRight aria-hidden="true" className="size-3.5 ml-2" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
