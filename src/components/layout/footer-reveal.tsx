"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function FooterReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={root} data-footer-entered={entered}>{children}</div>;
}
