"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const socials = ["Dribbble", "GitHub", "Instagram"] as const;

export function HeroProfileCard({ className }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      data-hero-intro="card"
      whileHover={reduced ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-lift backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
          {siteConfig.profileDomain}/luna
        </span>
        <span className="font-mono text-[8px] tracking-[0.18em] text-muted-foreground uppercase">
          Example
        </span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-foreground/[0.04]">
        <Image
          src="/profiles/luna-reyes.jpg"
          alt="Portrait of Luna Reyes"
          fill
          priority
          sizes="(max-width: 768px) 92vw, 352px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="font-heading text-[1.1rem] font-medium tracking-tight text-foreground">
              Luna Reyes
            </p>
            <p className="font-mono text-[8px] tracking-[0.14em] text-muted-foreground uppercase">
              Designer &amp; developer · Lisbon
            </p>
          </div>
          <span className="font-mono text-[8px] tracking-[0.18em] text-muted-foreground uppercase">
            Portfolio
          </span>
        </div>
      </div>

      <div className="p-4">
        <p className="text-[12px] leading-5 text-muted-foreground">
          I design quiet interfaces and build the systems behind them.
        </p>

        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[8px] tracking-[0.14em] text-muted-foreground uppercase">
          {socials.map((social) => (
            <span key={social}>{social}</span>
          ))}
        </div>

        <div className="mt-4 border-t border-border pt-3">
          <p className="font-mono text-[8px] tracking-[0.18em] text-muted-foreground uppercase">
            Featured project
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <p className="text-[13px] font-medium">Field Notes</p>
            <span className="font-mono text-[8px] text-muted-foreground">
              2026
            </span>
          </div>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            A quiet writing space for small teams.
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-border bg-foreground/[0.03] p-2.5">
            <div className="flex h-12 items-end rounded-lg bg-paper p-2">
              <span className="font-display text-xl leading-none text-paper-foreground">
                N
              </span>
            </div>
            <p className="mt-2 text-[10px] font-medium">Northstar</p>
            <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground uppercase">
              Brand system
            </p>
          </div>

          <div className="rounded-xl border border-border bg-foreground/[0.06] p-2.5">
            <div className="flex h-12 items-end rounded-lg bg-foreground/[0.14] p-2">
              <span className="font-display text-xl leading-none text-foreground">
                T
              </span>
            </div>
            <p className="mt-2 text-[10px] font-medium">Tempo</p>
            <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground uppercase">
              Product design
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
