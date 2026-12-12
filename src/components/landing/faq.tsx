"use client";

import { CaretDown } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { Container } from "@/components/layout/container";
import "./faq.css";

const faqs = [
  { question: "What can I use AuraBio for?", answer: "You can create a link-in-bio, portfolio, personal hub, or a complete creator page — all in one place." },
  { question: "Is AuraBio free to get started?", answer: "Yes. You can create an account, claim an available handle, and publish a profile without a credit card. Paid subscriptions are not available yet." },
  { question: "Can I use my own domain?", answer: "You can add a domain you own in the dashboard and verify it with a DNS record. Your hosting provider also needs to configure the domain and its TLS certificate before it serves your page." },
  { question: "How much can I customize my page?", answer: "Choose a template, adjust colors and backgrounds, arrange your sections, and add your own links, images, music, and writing." },
  { question: "Do you have ready-made templates?", answer: "Yes. Start with a template, then edit its layout and content to make the page yours." },
  { question: "Can I track my page views?", answer: "Yes. Your dashboard shows real profile views, including totals and recent traffic. A new page starts at zero until people visit it." },
  { question: "Will my page work on mobile?", answer: "Yes. Published profiles adapt to phone screens, and their core content works without JavaScript." },
  { question: "Can I add music, videos, and social links?", answer: "Yes. Add social links, a music player, and video or media blocks alongside your other content." },
] as const;

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const [entered, setEntered] = useState(false);
  const section = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.18 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowDown": next = (index + 1) % faqs.length; break;
      case "ArrowUp": next = (index - 1 + faqs.length) % faqs.length; break;
      case "Home": next = 0; break;
      case "End": next = faqs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    triggers.current[next]?.focus();
  }

  return (
    <section id="faq" aria-labelledby="faq-heading" className="landing-faq" ref={section} data-entered={entered}>
      <Container className="landing-faq__layout">
        <header className="landing-faq__heading">
          <h2 id="faq-heading">
            <span>Frequently</span>
            <span>asked</span>
            <span><em>questions.<svg viewBox="0 0 280 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 13C84-2 189-1 276 12" /></svg></em></span>
          </h2>
          <p>Everything you need to know about AuraBio, in one place.</p>
        </header>

        <div className="landing-faq__list">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            const panelId = `faq-panel-${index}`;
            const triggerId = `faq-trigger-${index}`;
            return (
              <div key={faq.question} className="landing-faq__item" data-open={isOpen} style={{ "--faq-index": index } as CSSProperties}>
                <h3>
                  <button
                    ref={(element) => { triggers.current[index] = element; }}
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen((current) => current === index ? null : index)}
                    onKeyDown={(event) => navigate(event, index)}
                  >
                    <span>{faq.question}</span>
                    <CaretDown className="landing-faq__icon" size={24} weight="bold" aria-hidden="true" />
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={triggerId} aria-hidden={!isOpen} inert={!isOpen} className="landing-faq__panel">
                  <div className="landing-faq__panel-inner"><p>{faq.answer}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
