import Link from "next/link";
import { ArrowRight, LinkSimple } from "@phosphor-icons/react/ssr";

import { HeroScene } from "@/components/landing/hero-scene";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import "./home-final-cta.css";

export function HomeFinalCta() {
  return (
    <section id="create" aria-labelledby="final-cta-heading" className="home-cta">
      <Container>
        <div className="home-cta__panel">
          <div className="home-cta__copy">
            <h2 id="final-cta-heading">Put your presence online.</h2>
            <p>One link for everything you create, share and build.</p>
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
            <HeroScene variant="cta">
              <div className="home-cta__tile-float">
                <div className="home-cta__tile">
                  <LinkSimple weight="bold" />
                </div>
              </div>
            </HeroScene>
          </div>
        </div>
      </Container>
    </section>
  );
}
