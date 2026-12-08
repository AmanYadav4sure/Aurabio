"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Three.js is only downloaded when a WebGL context exists, after first paint.
const HeroCanvas = dynamic(() => import("@/components/landing/hero-canvas"), {
  ssr: false,
});

/**
 * Progressive enhancement for the hero. Without WebGL — or before the lazy
 * chunk arrives — this draws nothing and the CSS profile-card fan remains the
 * fallback, so the page never depends on 3D to look complete.
 */
export function HeroScene() {
  const [ready, setReady] = useState(false);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setAnimate(!motionQuery.matches);
    syncMotion();
    motionQuery.addEventListener?.("change", syncMotion);

    let hasWebgl = false;
    try {
      const canvas = document.createElement("canvas");
      hasWebgl = Boolean(
        canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
      );
    } catch {
      hasWebgl = false;
    }

    const timer = hasWebgl ? window.setTimeout(() => setReady(true), 150) : 0;

    return () => {
      window.clearTimeout(timer);
      motionQuery.removeEventListener?.("change", syncMotion);
    };
  }, []);

  if (!ready) return null;

  return (
    <div className="h-full w-full" aria-hidden="true">
      <HeroCanvas animate={animate} />
    </div>
  );
}
