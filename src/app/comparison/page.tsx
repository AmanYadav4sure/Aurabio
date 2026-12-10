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
    bestFor: "Visual content, brand building",
  },
  {
    platform: "TikTok",
    bestFor: "Viral content, discoverability",
  },
  {
    platform: "YouTube",
    bestFor: "Long-form, monetization",
  },
  {
    platform: "X",
    bestFor: "Real-time, conversation",
  },
  {
    platform: "GitHub",
    bestFor: "Developer, portfolios",
  },
  {
    platform: "LinkedIn",
    bestFor: "Professional, B2B",
  },
  {
    platform: "Twitch",
    bestFor: "Live streaming, gaming",
  },
  {
    platform: "Spotify",
    bestFor: "Music, audio",
  },
] as const;

export const metadata: Metadata = publicPageMetadata({
  title: "Comparison",
  description:
    "Compare where to share your work, from music and video to open-source projects.",
  alternates: { canonical: "/comparison" },
});

export default function ComparisonPage() {
  return (
    <section id="comparison" aria-labelledby="comparison-heading" className="comparison-page">
      <header className="comparison-hero">
        <Container>
          <h1 id="comparison-heading">Platforms,<br /><em>side by side.</em></h1>
          <p>Compare where to share your work, from music and video to open-source projects.</p>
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
                    <div>
                      <dt>Best for</dt>
                      <dd>{item.bestFor}</dd>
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
