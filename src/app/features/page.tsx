import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LinkSimple } from "@phosphor-icons/react/ssr";

import { Features } from "@/components/landing/features";
import { HeroScene } from "@/components/landing/hero-scene";
import { HomeFinalCta } from "@/components/landing/home-final-cta";
import { InteractivePreview } from "@/components/landing/interactive-preview";
import { MusicSocial } from "@/components/landing/music-social";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { publicPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

import "./features.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Features",
  description: "Explore AuraBio’s domains, themes, music player, links, analytics and accessible profile layouts. Try the live preview.",
  alternates: { canonical: "/features" },
});

export default function FeaturesPage() {
  return (
    <div className="features-page">
      <section aria-labelledby="features-intro-heading">
        <Container className="features-intro">
          <div className="features-intro__copy">
            <h1 id="features-intro-heading">Everything a page<br />can <em>hold.</em></h1>
            <p>Six capabilities, one address. Try the live preview and hear the player.</p>
            <div className="features-intro__actions">
              <Link href="/create" className={cn(buttonVariants({ size: "xl" }), "features-button--dark")}>
                Create your AuraBio page <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/templates" className={cn(buttonVariants({ variant: "outline", size: "xl" }), "features-button--light")}>
                Browse templates
              </Link>
            </div>
          </div>
          <div className="features-intro__art" aria-hidden="true">
            <HeroScene variant="cta">
              <div className="home-cta__tile-float features-tile features-tile--back"><div className="home-cta__tile" /></div>
              <div className="home-cta__tile-float features-tile features-tile--front"><div className="home-cta__tile"><LinkSimple weight="bold" /></div></div>
            </HeroScene>
          </div>
        </Container>
      </section>

      <Features />
      <InteractivePreview />
      <MusicSocial />
      <HomeFinalCta />
    </div>
  );
}
