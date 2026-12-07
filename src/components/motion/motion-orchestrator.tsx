"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One short entrance for the home hero.
 *
 * Scrolling belongs to the browser: there is no smooth-scroll hijack and no
 * scroll-triggered movement, so nothing shifts or fades under the reader as
 * they move down the page. The timeline is skipped entirely when reduced
 * motion is requested, and content is never left hidden if it is interrupted.
 */
export function MotionOrchestrator() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    void (async () => {
      const { gsap } = await import("gsap");
      if (disposed) return;

      const context = gsap.context(() => {
        const nav = document.querySelector<HTMLElement>(
          "[data-hero-intro='nav']",
        );
        const lines = document.querySelectorAll<HTMLElement>(
          "[data-hero-intro='line']",
        );
        const copy = document.querySelector<HTMLElement>(
          "[data-hero-intro='copy']",
        );
        const cta = document.querySelector<HTMLElement>(
          "[data-hero-intro='cta']",
        );
        const visual = document.querySelector<HTMLElement>(
          "[data-hero-intro='visual']",
        );

        const intro = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        if (nav) {
          intro.from(nav, { y: -14, opacity: 0, duration: 0.5 }, 0);
        }
        if (lines.length) {
          intro.from(
            lines,
            { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 },
            0.15,
          );
        }
        if (copy) {
          intro.from(copy, { y: 12, opacity: 0, duration: 0.6 }, 0.45);
        }
        if (cta) {
          intro.from(cta, { y: 10, opacity: 0, duration: 0.5 }, 0.55);
        }
        if (visual) {
          intro.from(visual, { opacity: 0, y: 14, duration: 0.8 }, 0.4);
        }
      });

      teardown = () => context.revert();
    })();

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [pathname]);

  return null;
}
