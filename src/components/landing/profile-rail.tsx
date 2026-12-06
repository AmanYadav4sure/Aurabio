"use client";

import { useEffect, useRef } from "react";

import { ProfileCard } from "@/components/landing/profile-card";
import { exampleProfiles } from "@/config/profiles";

/** How long each card rests before the rail advances to the next one. */
const ADVANCE_MS = 3200;

/**
 * Auto-advancing specimen rail.
 *
 * One card at a time on phones with the next peeking, snapping card by card.
 * The list renders twice so the loop has no visible seam: once the rail passes
 * the first copy it jumps back by exactly half its scroll width, which lands on
 * an identical card. Advancing pauses while the visitor hovers, focuses or
 * touches the rail, and never runs when reduced motion is requested.
 */
export function ProfileRail() {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let paused = false;

    const advance = () => {
      if (paused || document.hidden) return;

      const cards = rail.children;
      const first = cards[0] as HTMLElement | undefined;
      const second = cards[1] as HTMLElement | undefined;
      const repeat = cards[cards.length / 2] as HTMLElement | undefined;
      if (!first || !second || !repeat) return;

      // Width of one full set of cards, measured card to card so the loop
      // jump lands exactly on a copy of the first card.
      const loopWidth = repeat.offsetLeft - first.offsetLeft;
      const stride = second.offsetLeft - first.offsetLeft;
      if (loopWidth <= 0 || stride <= 0) return;

      if (rail.scrollLeft >= loopWidth - 1) {
        rail.scrollLeft -= loopWidth;
      }

      rail.scrollTo({ left: rail.scrollLeft + stride, behavior: "smooth" });
    };

    const timer = window.setInterval(advance, ADVANCE_MS);

    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
    };

    rail.addEventListener("pointerenter", pause);
    rail.addEventListener("pointerleave", resume);
    rail.addEventListener("focusin", pause);
    rail.addEventListener("focusout", resume);
    rail.addEventListener("touchstart", pause, { passive: true });
    rail.addEventListener("touchend", resume);

    return () => {
      window.clearInterval(timer);
      rail.removeEventListener("pointerenter", pause);
      rail.removeEventListener("pointerleave", resume);
      rail.removeEventListener("focusin", pause);
      rail.removeEventListener("focusout", resume);
      rail.removeEventListener("touchstart", pause);
      rail.removeEventListener("touchend", resume);
    };
  }, []);

  return (
    <div
      ref={railRef}
      role="region"
      aria-label="Example profiles"
      tabIndex={0}
      className="-mx-5 mt-10 flex snap-x snap-mandatory items-stretch gap-4 scroll-pl-5 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:px-8 md:gap-5 lg:-mx-12 lg:scroll-pl-12 lg:px-12 [&::-webkit-scrollbar]:hidden"
    >
      {[...exampleProfiles, ...exampleProfiles].map((profile, index) => (
        <div
          key={`${profile.handle}-${index}`}
          aria-hidden={index >= exampleProfiles.length ? true : undefined}
          className="w-[82vw] max-w-[20rem] shrink-0 snap-start sm:max-w-[22rem]"
        >
          <ProfileCard profile={profile} index={index} className="h-full" />
        </div>
      ))}
    </div>
  );
}
