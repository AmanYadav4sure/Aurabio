"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/landing/profile-card";
import { SectionHeading } from "@/components/landing/section-heading";
import { exampleProfiles } from "@/config/profiles";
import { cn } from "@/lib/utils";

export function ProfileExamples() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const profile = exampleProfiles[active];

  return (
    <section
      id="examples"
      aria-labelledby="examples-heading"
      className="scroll-mt-20 py-12 md:py-16"
    >
      <Container>
        <div id="examples-heading" className="flex flex-col items-center">
          <SectionHeading
            title={
              <>
                Browse the
                <br />
                frequencies.
              </>
            }
            description="Five fictional profiles. Hover or focus a name to see the page behind it."
          />
          <Link
            href="/explore"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
          >
            Open directory
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="rounded-2xl bg-surface-raised p-3 lg:col-span-7">
            <div className="space-y-1.5">
              {exampleProfiles.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.handle}
                    type="button"
                    aria-pressed={selected}
                    onMouseEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    onClick={() => setActive(index)}
                    className={cn(
                      "flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-5 py-3.5 text-left transition-all duration-200",
                      selected
                        ? "bg-background text-foreground shadow-sm ring-1 ring-foreground/10"
                        : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                    )}
                  >
                    <span className="font-sans text-xl font-semibold tracking-tight sm:text-2xl">
                      {item.name}
                    </span>
                    <span className="rounded-md bg-surface-raised px-3 py-1 text-xs font-medium text-muted-foreground">
                      {item.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={profile.handle}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ProfileCard profile={profile} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
