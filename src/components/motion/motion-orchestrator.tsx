"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Lenis smooth scrolling + GSAP scroll-triggered reveals.
 *
 * Everything heavy (gsap, ScrollTrigger, lenis) is imported after mount, and
 * the whole layer is skipped when the visitor prefers reduced motion. The
 * effect is keyed by pathname so client-side navigations rebuild triggers.
 */
export function MotionOrchestrator() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let disposed = false;
    let teardown: (() => void) | undefined;

    void (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("lenis"),
        ]);

      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      });

      lenis.on("scroll", ScrollTrigger.update);

      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const handleAnchorClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;

        const anchor = (event.target as Element | null)?.closest?.(
          'a[href^="#"]',
        );
        const href = anchor?.getAttribute("href");
        if (!href || href === "#") return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: -80, duration: 1.1 });
      };

      document.addEventListener("click", handleAnchorClick);

      // Defer one frame so hydration has settled before GSAP touches the DOM.
      // immediateRender stays off so content is never hidden before its trigger
      // and remains visible if the animation is interrupted.
      let context: ReturnType<typeof gsap.context> | undefined;
      const frame = window.requestAnimationFrame(() => {
        context = gsap.context(() => {
          gsap.utils
            .toArray<HTMLElement>("[data-reveal]")
            .forEach((element) => {
              gsap.fromTo(
                element,
                { y: 26, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.85,
                  ease: "power3.out",
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: element,
                    start: "top 92%",
                    once: true,
                  },
                },
              );
            });

          if (pathname === "/") {
            const nav = document.querySelector<HTMLElement>(
              "[data-hero-intro='nav']",
            );
            const eyebrow = document.querySelector<HTMLElement>(
              "[data-hero-intro='eyebrow']",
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
            const note = document.querySelector<HTMLElement>(
              "[data-hero-intro='note']",
            );
            const visual = document.querySelector<HTMLElement>(
              "[data-hero-intro='visual']",
            );
            const card = document.querySelector<HTMLElement>(
              "[data-hero-intro='card']",
            );

            const intro = gsap.timeline({
              defaults: { ease: "power3.out" },
            });

            if (nav) {
              intro.from(
                nav,
                { y: -14, opacity: 0, duration: 0.55 },
                0,
              );
            }
            if (eyebrow) {
              intro.from(
                eyebrow,
                { y: 12, opacity: 0, duration: 0.5 },
                0.18,
              );
            }
            if (lines.length) {
              intro.from(
                lines,
                {
                  yPercent: 110,
                  opacity: 0,
                  duration: 0.9,
                  stagger: 0.08,
                },
                0.3,
              );
            }
            if (copy) {
              intro.from(
                copy,
                { y: 14, opacity: 0, duration: 0.7 },
                0.62,
              );
            }
            if (cta) {
              intro.from(
                cta,
                { y: 12, opacity: 0, duration: 0.6 },
                0.76,
              );
            }
            if (note) {
              intro.from(note, { opacity: 0, duration: 0.5 }, 0.86);
            }
            if (visual) {
              intro.from(
                visual,
                { opacity: 0, scale: 0.97, y: 18, duration: 1 },
                0.5,
              );
            }
            if (card) {
              intro.from(card, { opacity: 0, duration: 0.9 }, 0.95);
            }
          }
        });

        void document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      teardown = () => {
        window.cancelAnimationFrame(frame);
        document.removeEventListener("click", handleAnchorClick);
        context?.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [pathname]);

  return null;
}
