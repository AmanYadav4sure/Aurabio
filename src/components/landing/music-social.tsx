"use client";

import { useState } from "react";
import { Pause, Play } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { exampleProfiles } from "@/config/profiles";
import { cn } from "@/lib/utils";

const destinations = [
  { name: "Instagram", handle: "@lunareyes" },
  { name: "Spotify", handle: "Luna Reyes" },
  { name: "YouTube", handle: "Luna Reyes" },
  { name: "X", handle: "@luna" },
] as const;

const bars = Array.from({ length: 40 }, (_, index) => 24 + ((index * 37) % 72));

export function MusicSocial() {
  const [playing, setPlaying] = useState(false);
  const profile = exampleProfiles[0];

  return (
    <section
      id="integrations"
      aria-labelledby="integrations-heading"
      className="scroll-mt-20 py-12 md:py-16"
    >
      <Container>
        <div id="integrations-heading">
          <SectionHeading
            title="Press play on the page."
            description="Pin a track and the handles people need. The player waits for a click; the handles stay one tap away."
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl bg-(--surface-dark) p-6 text-white sm:p-8 lg:col-span-7">
            <div className="flex items-start gap-4 sm:gap-6">
              <button
                type="button"
                aria-label={playing ? "Pause demo track" : "Play demo track"}
                aria-pressed={playing}
                onClick={() => setPlaying((value) => !value)}
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none sm:size-16"
              >
                {playing ? (
                  <Pause aria-hidden="true" className="size-5 fill-current" />
                ) : (
                  <Play aria-hidden="true" className="size-5 fill-current" />
                )}
              </button>

              <div className="min-w-0">
                <p className="font-sans text-2xl font-semibold tracking-tight sm:text-4xl">
                  {profile.track.title}
                </p>
                <p className="mt-1.5 text-sm text-white/60">
                  {profile.track.artist} · 02:41
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className={cn(
                "mt-8 flex h-20 items-end gap-[3px] transition-opacity duration-300",
                playing ? "opacity-100" : "opacity-35",
              )}
            >
              {bars.map((height, index) => (
                <span
                  key={index}
                  className={cn(
                    "w-full rounded-t-sm bg-white/80",
                    playing && "animate-equalizer",
                  )}
                  style={{
                    height: `${height}%`,
                    animationDelay: `${(index % 8) * 90}ms`,
                    animationDuration: `${900 + (index % 5) * 120}ms`,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface-raised p-6 lg:col-span-5">
            <div className="space-y-2.5">
              {destinations.map((dest) => (
                <div
                  key={dest.name}
                  className="flex items-center justify-between rounded-xl bg-background px-4 py-3 text-sm"
                >
                  <span className="font-medium text-foreground">
                    {dest.name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {dest.handle}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
