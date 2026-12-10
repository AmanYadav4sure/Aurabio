"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const HeroCanvas = dynamic(() => import("./hero-canvas"), { ssr: false });

class GlassFallback extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroScene({ children, variant = "hero" }: { children: ReactNode; variant?: "hero" | "cta" }) {
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const query = window.matchMedia("(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => {
      const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      setEnabled(query.matches && (device.hardwareConcurrency ?? 4) >= 4 && (device.deviceMemory ?? 4) >= 4 && !device.connection?.saveData);
      setReady(0);
    };
    let intersects = false;
    const syncVisibility = () => {
      const active = intersects && !document.hidden;
      setVisible(active);
      if (!active) setReady(0);
    };
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(element);
    sync();
    query.addEventListener("change", sync);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.current.y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    const tiltScale = variant === "cta" ? 0.55 : 1;
    event.currentTarget.style.setProperty("--tilt-x", `${-pointer.current.y * 4 * tiltScale}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${pointer.current.x * 6 * tiltScale}deg`);
  }

  function reset() {
    pointer.current = { x: 0, y: 0 };
    stage.current?.style.removeProperty("--tilt-x");
    stage.current?.style.removeProperty("--tilt-y");
  }

  const showGlass = enabled && visible && !failed;
  const layers = variant === "cta" ? 1 : 2;
  return (
    <div ref={stage} className={variant === "cta" ? "home-cta__stage" : "hero-art__stage"} data-glass={showGlass && ready === layers} data-visible={visible} onPointerMove={move} onPointerLeave={reset}>
      <div className={variant === "cta" ? "home-cta__ribbon" : "hero-art__fallback"} aria-hidden="true" />
      {showGlass ? (
        <GlassFallback onFailure={() => setFailed(true)}>
          <HeroCanvas variant={variant} pointer={pointer} onReady={() => setReady((count) => Math.min(layers, count + 1))} onFailure={() => setFailed(true)} />
        </GlassFallback>
      ) : null}
      {children}
    </div>
  );
}
