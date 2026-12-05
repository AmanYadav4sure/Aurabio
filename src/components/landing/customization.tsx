import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const specs = [
  { label: "Type", value: "Instrument Serif / Geist / Geist Mono" },
  { label: "Finish", value: "Chrome, bone, graphite and ink" },
  { label: "Shape", value: "1px rules, 14px base radius" },
  { label: "Space", value: "8px rhythm, fluid section spacing" },
] as const;

const themes = [
  {
    name: "Chrome",
    code: "chrome",
    swatch:
      "bg-[linear-gradient(135deg,#f8f8f4_0%,#c3c3be_32%,#4a4a47_64%,#e8e8e3_100%)]",
  },
  {
    name: "Bone",
    code: "bone",
    swatch: "bg-paper",
  },
  {
    name: "Graphite",
    code: "graphite",
    swatch: "bg-[linear-gradient(135deg,#6b6b67_0%,#262625_100%)]",
  },
  {
    name: "Ink",
    code: "ink",
    swatch: "bg-[linear-gradient(135deg,#2a2a28_0%,#080808_100%)]",
  },
] as const;

const swatches = [
  "bg-paper",
  "bg-[#d6d6d1]",
  "bg-[#9a9a95]",
  "bg-[#565653]",
  "bg-[#181817]",
] as const;

export function Customization() {
  return (
    <section
      id="templates"
      aria-labelledby="customization-heading"
      className="scroll-mt-20 border-b border-border bg-surface/30 py-12 md:py-16"
    >
      <Container>
        <div id="customization-heading" className="mx-auto max-w-2xl text-center">
          <SectionHeading
            index="04"
            label="Finishes"
            title="Make it look like you."
            description="Finish, type, spacing and shape come from one token system, so every page holds together."
          />
        </div>

        <div
          data-reveal
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-border bg-surface-raised px-6 py-10 text-center sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,oklch(1_0_0_/_0.04),transparent_65%)]"
            />
            <div className="relative">
              <h3 className="font-display text-[clamp(1.75rem,2.8vw,2.4rem)] leading-[1.06] tracking-[-0.015em]">
                Instrument Serif
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-body-sm text-muted-foreground">
                Editorial display type paired with Geist Sans and Mono.
              </p>
              <Link
                href="/design"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-6 rounded-full px-5",
                )}
              >
                View tokens
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            <div className="relative mt-8 flex flex-col items-center">
              <p className="font-display text-[clamp(6.5rem,14vw,10rem)] leading-[0.72] tracking-[-0.03em]">
                Aa
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {swatches.map((swatch) => (
                  <span
                    key={swatch}
                    className={cn("h-2 w-8 rounded-full", swatch)}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between rounded-2xl border border-border bg-surface px-6 py-10 text-center sm:px-10 sm:py-12">
            <div>
              <h3 className="font-display text-[clamp(1.75rem,2.8vw,2.4rem)] leading-[1.06] tracking-[-0.015em]">
                Chrome, Bone, Graphite, Ink
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-body-sm text-muted-foreground">
                Switch the finish once and every surface, rule, and accent updates.
              </p>
              <Link
                href="/create"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "mt-6 rounded-full bg-foreground px-5 text-background hover:bg-foreground/90",
                )}
              >
                Pick a finish
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 w-full space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {themes.map((theme) => (
                  <div
                    key={theme.name}
                    className={cn("h-12 rounded-lg border border-white/[0.06]", theme.swatch)}
                    title={theme.name}
                  />
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-3 text-left">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-border-subtle bg-card/60 p-3.5"
                  >
                    <dt className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-foreground/90">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
