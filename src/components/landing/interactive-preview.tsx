"use client";

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, SealCheck as BadgeCheck, Check, Copy, Globe, MusicNotes as Music2, Play, Sparkle as Sparkles } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { Button } from "@/components/ui/button";
import { exampleProfiles } from "@/config/profiles";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const profile = exampleProfiles[0];

const accents = [
  { name: "Silver", value: "#e5e5ea", glow: "from-white/20 via-white/5 to-transparent" },
  { name: "Bone", value: "#f5f0e6", glow: "from-amber-100/20 via-white/5 to-transparent" },
  { name: "Graphite", value: "#6e6e73", glow: "from-zinc-400/20 via-white/5 to-transparent" },
  { name: "Ash", value: "#a1a1aa", glow: "from-neutral-300/20 via-white/5 to-transparent" },
] as const;

export function InteractivePreview() {
  const [accentIndex, setAccentIndex] = useState(0);
  const [showMusic, setShowMusic] = useState(true);
  const [verified, setVerified] = useState(true);
  const reduced = useReducedMotion();
  const accent = accents[accentIndex];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        `${siteConfig.profileDomain}/${profile.handle}`,
      );
      toast.success("Profile link copied", {
        description: `${siteConfig.profileDomain}/${profile.handle}`,
      });
    } catch {
      toast.error("Could not copy the link", {
        description: "Your browser blocked clipboard access.",
      });
    }
  }

  return (
    <section
      id="preview"
      aria-labelledby="preview-heading"
      className="scroll-mt-20 py-12 md:py-16"
    >
      <Container>
        <div id="preview-heading">
          <SectionHeading
            title={
              <>
                Tune the
                <br />
                signal.
              </>
            }
            description="Change the finish, add the player, copy the address. The preview updates in your browser; nothing is saved."
          />
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-5">
            <div className="rounded-2xl bg-surface-raised p-5">
              <p className="text-sm font-semibold text-foreground">Finish</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {accents.map((option, index) => {
                  const active = index === accentIndex;
                  return (
                    <button
                      key={option.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAccentIndex(index)}
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all",
                        active
                          ? "bg-background text-foreground shadow-sm ring-1 ring-foreground/15"
                          : "bg-background/50 text-muted-foreground hover:bg-background/80 hover:text-foreground",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="size-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: option.value }}
                      />
                      <span>{option.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl bg-surface-raised p-5">
              <button
                type="button"
                role="switch"
                aria-checked={showMusic}
                onClick={() => setShowMusic((prev) => !prev)}
                className="flex min-h-11 w-full items-center justify-between rounded-xl bg-background px-4 py-3 text-left transition-colors hover:bg-background/80"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">Music player</p>
                  <p className="text-xs text-muted-foreground">Show the current track</p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full transition-colors",
                    showMusic ? "bg-foreground text-background" : "bg-surface-raised text-transparent",
                  )}
                >
                  <Check className="size-3.5" />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={verified}
                onClick={() => setVerified((prev) => !prev)}
                className="flex min-h-11 w-full items-center justify-between rounded-xl bg-background px-4 py-3 text-left transition-colors hover:bg-background/80"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">Verified badge</p>
                  <p className="text-xs text-muted-foreground">Show check beside name</p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full transition-colors",
                    verified ? "bg-foreground text-background" : "bg-surface-raised text-transparent",
                  )}
                >
                  <Check className="size-3.5" />
                </span>
              </button>
            </div>

            <Button
              type="button"
              onClick={copyLink}
              className="min-h-11 w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Copy className="size-4" />
              Copy profile link
            </Button>
          </div>

          <div
            className="order-1 lg:order-2 lg:col-span-7"
            style={{ "--preview-accent": accent.value } as CSSProperties}
          >
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-(--surface-dark) p-6 text-white shadow-2xl sm:p-10">
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-b opacity-60 transition-all duration-500",
                  accent.glow,
                )}
              />

              <div className="relative mx-auto max-w-md rounded-2xl border border-white/15 bg-white/[0.06] p-6 text-center backdrop-blur-md">
                <div
                  aria-hidden="true"
                  className="mx-auto flex size-16 items-center justify-center rounded-xl border border-white/25 bg-white/[0.06] font-mono text-lg font-semibold tracking-[0.06em]"
                  style={{ boxShadow: `0 0 28px -6px ${accent.value}` }}
                >
                  {profile.initials}
                </div>

                <div className="mt-4 flex items-center justify-center gap-1.5">
                  <p className="font-sans text-xl font-semibold tracking-tight">
                    {profile.name}
                  </p>
                  {verified ? (
                    <BadgeCheck
                      aria-label="Verified"
                      className="size-4 shrink-0"
                      style={{ color: accent.value }}
                    />
                  ) : null}
                </div>

                <p className="mt-0.5 font-mono text-xs text-white/55">
                  {siteConfig.profileDomain}/{profile.handle}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-white/75">
                  {profile.bio}
                </p>

                <div className="mt-4 flex items-center justify-center gap-2 text-white/75">
                  <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
                    <Globe aria-hidden="true" className="size-3.5" />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
                    <Music2 aria-hidden="true" className="size-3.5" />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
                    <Sparkles aria-hidden="true" className="size-3.5" />
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {profile.links.slice(0, 3).map((link) => (
                    <div
                      key={link.label}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
                    >
                      <span className="truncate">{link.label}</span>
                      <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-white/60" />
                    </div>
                  ))}
                </div>

                <AnimatePresence initial={false}>
                  {showMusic ? (
                    <motion.div
                      initial={reduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-left"
                    >
                      <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-black"
                        style={{ backgroundColor: accent.value }}
                      >
                        <Play aria-hidden="true" className="size-3.5 fill-current" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-white">
                          Midnight Protocol
                        </p>
                        <p className="truncate text-[11px] text-white/55">
                          {profile.name}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-white/50">02:41</span>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
