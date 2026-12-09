"use client";

import { useEffect, useRef } from "react";
import type { ThemeEffects } from "@/lib/profile-document";

export function CursorFollower({ style, accent }: { style: ThemeEffects["cursorStyle"]; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (style === "none" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!ref.current) return;
        ref.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
        ref.current.style.opacity = "1";
      });
    };
    const hide = () => { if (ref.current) ref.current.style.opacity = "0"; };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => { window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", hide); cancelAnimationFrame(frame); };
  }, [style]);

  if (style === "none") return null;
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[70] opacity-0 transition-opacity duration-200">
      {style === "dot" ? <div className="size-5 rounded-full border-2 border-white shadow-[0_0_22px_currentColor]" style={{ backgroundColor: accent, color: accent }} /> : null}
      {style === "snowball" ? <div className="size-8 rounded-full border border-white bg-[radial-gradient(circle_at_30%_25%,white_0%,#d7ecff_45%,#81b7dc_100%)] shadow-[0_0_22px_#d7ecff]" /> : null}
      {style === "pixel" ? <div className="grid size-9 grid-cols-4 grid-rows-4 border-2 border-[#272019] bg-[#b58b5f] shadow-[4px_4px_0_#392b22]"><i className="col-start-2 row-start-2 bg-[#28211e]" /><i className="col-start-4 row-start-2 bg-[#28211e]" /><i className="col-span-2 col-start-2 row-start-4 bg-[#4b2b23]" /></div> : null}
    </div>
  );
}
