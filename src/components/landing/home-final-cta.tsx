import Link from "next/link";
import { ArrowRight, LinkSimple } from "@phosphor-icons/react/ssr";

import { HeroScene } from "@/components/landing/hero-scene";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import "./home-final-cta.css";

export function HomeFinalCta({
  heading = "Put your presence online.",
  description = "One link for everything you create, share and build.",
  staticArtwork = false,
}: {
  heading?: string;
  description?: string;
  staticArtwork?: boolean;
}) {
  const tile = (
    <div className="home-cta__tile-float">
      <div className="home-cta__tile">
        <LinkSimple weight="bold" />
      </div>
    </div>
  );

  return (
    <section id="create" aria-labelledby="final-cta-heading" className="home-cta">
      <Container>
        <div className="home-cta__panel">
          <div className="home-cta__copy">
            <h2 id="final-cta-heading">{heading}</h2>
            <p>{description}</p>
            <div className="home-cta__actions">
              <Link href="/create" className={cn(buttonVariants({ variant: "secondary", size: "xl" }), "home-cta__primary")}>
                Claim your handle <ArrowRight aria-hidden="true" className="size-[18px]" />
              </Link>
              <Link href="/templates" className={cn(buttonVariants({ variant: "outline", size: "xl" }), "home-cta__secondary")}>
                Browse templates
              </Link>
            </div>
          </div>
          <div className="home-cta__art" aria-hidden="true">
            {staticArtwork ? (
              <div className="home-cta__stage">
                <div className="home-cta__ribbon" />
                {tile}
              </div>
            ) : <HeroScene variant="cta">{tile}</HeroScene>}
          </div>
        </div>
      </Container>
    </section>
  );
}
