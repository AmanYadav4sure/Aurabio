import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import "./comparison.css";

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
    "Compare eight platforms by audience size, best use and score, and get started with AuraBio.",
  alternates: { canonical: "/comparison" },
});

export default function ComparisonPage() {
  return (
    <section id="comparison" aria-labelledby="comparison-heading" className="comparison-page">
      <header className="comparison-hero">
        <Container>
          <h1 id="comparison-heading">Platforms,<br /><em>side by side.</em></h1>
          <p>Compare eight platforms by audience size, what they’re best for, and score.</p>
        </Container>
      </header>

      <Container>
        <ul className="comparison-grid" aria-label="Platform comparison">
          {COMPARISON_DATA.map((item) => {
            const platform = item.platform.toLowerCase() as Lowercase<typeof item.platform>;
            return (
              <li key={platform}>
                <article className="comparison-card" aria-labelledby={`comparison-${platform}`}>
                  <header className="comparison-card__heading">
                    <span className="comparison-card__icon"><SocialPlatformIcon platform={platform} /></span>
                    <h2 id={`comparison-${platform}`}>{item.platform}</h2>
                  </header>
                  <dl className="comparison-card__details">
                    <div className="comparison-card__use">
                      <dt>Best for</dt>
                      <dd>{item.bestFor}</dd>
                    </div>
                    <div className="comparison-card__audience">
                      <dt>Monthly active users</dt>
                      <dd>{item.monthlyActiveUsers.toLocaleString("en-US")}</dd>
                    </div>
                    <div className="comparison-card__score">
                      <dt>Score</dt>
                      <dd>{item.score}</dd>
                    </div>
                  </dl>
                  <Link
                    href={`/create?from=comparison-${platform}`}
                    prefetch={false}
                    aria-label={`Start with AuraBio from ${item.platform}`}
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "comparison-card__action")}
                  >
                    Start with AuraBio <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
