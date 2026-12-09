import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { HeroVisual } from "@/components/landing/hero-visual";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_18%,oklch(1_0_0_/_0.07),transparent_62%)]" />
        <div className="absolute inset-0 bg-grain opacity-[0.045] mix-blend-overlay" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <Container className="relative flex flex-col items-center pt-10 pb-14 text-center sm:pt-14 lg:pt-16 lg:pb-20">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-sans text-4xl leading-[1.05] font-semibold tracking-[-0.02em] sm:text-6xl lg:text-7xl">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-intro="line" className="block">
                Everything you make,
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-intro="line" className="block">
                on one page
                <span className="text-foreground/45">.</span>
              </span>
            </span>
          </h1>

          <p
            data-hero-intro="copy"
            className="mx-auto mt-4 max-w-xl text-lg leading-[1.47] font-medium text-muted-foreground sm:text-xl"
          >
            Links, portfolio, shop and latest track behind one address you can put in any bio.
          </p>

          <div
            data-hero-intro="cta"
            className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/create"
              className={cn(
                buttonVariants({ size: "xl" }),
                "min-h-11 rounded-lg bg-primary px-7 font-mono text-sm text-primary-foreground hover:bg-primary/90",
              )}
            >
              {profileAddress("yourname")}
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="/templates"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "min-h-11 rounded-lg border-border bg-background px-7 hover:bg-surface-raised",
              )}
            >
              See templates
            </Link>
          </div>
        </div>

        <div className="mt-10 hidden w-full max-w-5xl sm:block">
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
