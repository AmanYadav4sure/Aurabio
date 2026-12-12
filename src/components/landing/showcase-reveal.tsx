"use client";

import { useEffect } from "react";

export function ShowcaseReveal() {
  useEffect(() => {
    const section = document.getElementById("showcase");
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    section.dataset.revealReady = "true";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.revealed = "true";
      observer.disconnect();
    }, { threshold: .12 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  return null;
}
