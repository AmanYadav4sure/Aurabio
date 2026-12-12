"use client";

import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Container } from "@/components/layout/container";
import "./home-final-cta.css";

export function HomeFinalCta({
  heading = "Put your presence online.",
  description = "Everything you create deserves a place of its own. Build a page that's truly yours.",
}: {
  heading?: string;
  description?: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const [entered, setEntered] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="create" aria-labelledby="final-cta-heading" className="home-cta" ref={section} data-entered={entered}>
      <Container className="home-cta__container">
        <div className="home-cta__panel">
          <div className="home-cta__image" aria-hidden="true">
            <Image src="/hero/final-cta-sunset.webp" alt="" fill sizes="(max-width: 1440px) 100vw, 1440px" loading="lazy" className="home-cta__landscape" />
          </div>
          <div className="home-cta__copy">
            <h2 id="final-cta-heading">{heading}</h2>
            <p>{description}</p>
            <div className="home-cta__actions">
              <Link href={isLoaded && isSignedIn ? "/dashboard" : "/create"} className="home-cta__primary">
                Get started <ArrowRight size={21} aria-hidden="true" />
              </Link>
              <Link href="/templates" className="home-cta__secondary">View templates</Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
