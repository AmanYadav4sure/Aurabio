"use client";

import { useRef, useState, type KeyboardEvent } from "react";

import { Container } from "@/components/layout/container";

import "./faq.css";

const faqs = [
  {
    question: "When can I claim a handle?",
    answer:
      "Create an account, then choose an available handle during setup. Your handle becomes your profile address.",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "You can add a domain in the dashboard and verify ownership with a DNS record. Your hosting provider must also configure the domain and its TLS certificate before it will serve your page.",
  },
  {
    question: "What can I put on the profile?",
    answer:
      "Links, sections, music, images, video and writing. Sign in to edit your page; the profiles shown here are examples.",
  },
  {
    question: "Will it be fast on a phone?",
    answer:
      "Pages are server-rendered, images are sized before they arrive, and the layout works without JavaScript. Animations stop when the visitor asks for reduced motion."
  },
  {
    question: "Which platforms will connect?",
    answer:
      "You can show public GitHub repositories by connecting a GitHub username. Other provider connections are listed in the dashboard with their current availability.",
  },
  {
    question: "Is there an API?",
    answer:
      "A public REST API, webhooks and embeds are planned.",
  },
] as const;

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = (index + 1) % faqs.length;
        break;
      case "ArrowUp":
        next = (index - 1 + faqs.length) % faqs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = faqs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    triggers.current[next]?.focus();
  }

  return (
    <section id="faq" aria-labelledby="faq-heading" className="landing-faq">
      <Container className="landing-faq__layout">
        <header className="landing-faq__heading">
          <h2 id="faq-heading">
            <span>Frequently</span>
            <span>asked <em>questions.</em></span>
          </h2>
          <p>Everything you need to know about AuraBio, all in one place.</p>
        </header>

        <div className="landing-faq__list">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            const panelId = `faq-panel-${index}`;
            const triggerId = `faq-trigger-${index}`;

            return (
              <div key={faq.question} className="landing-faq__item" data-open={isOpen}>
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
                    <span aria-hidden="true" className="landing-faq__icon" />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className="landing-faq__panel"
                >
                  <div className="landing-faq__panel-inner">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
