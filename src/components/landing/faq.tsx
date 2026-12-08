"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";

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
      "A REST API, webhooks and embeds are planned. The code sample on this page shows the intended shape of the endpoints, not a working service.",
  },
] as const;

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-b border-border py-(--spacing-section)"
    >
      <Container className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div id="faq-heading" className="lg:sticky lg:top-24">
            <SectionHeading
              index="09"
              label="FAQ"
              title={
                <>
                  Asked
                  <br />
                  and answered.
                </>
              }
              description="Short answers about what exists today and what comes next."
            />
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              const panelId = `faq-panel-${index}`;
              const triggerId = `faq-trigger-${index}`;

              return (
                <div key={faq.question} className="rounded-2xl bg-surface-raised px-6">
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-5 py-5 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <span className="min-w-0 font-medium text-foreground">
                        <span className="font-display text-[clamp(1.15rem,2vw,1.45rem)] leading-snug tracking-[-0.015em]">
                          {faq.question}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className="relative mt-2 size-4 shrink-0"
                      >
                        <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-foreground" />
                        <motion.span
                          animate={{ rotate: isOpen ? 90 : 0 }}
                          transition={{ duration: reduced ? 0 : 0.2 }}
                          className="absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-foreground"
                        />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="panel"
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          reduced ? { opacity: 0 } : { height: 0, opacity: 0 }
                        }
                        transition={{
                          duration: reduced ? 0 : 0.24,
                          ease: "easeOut",
                        }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 pl-9 text-body-sm leading-6 text-muted-foreground">
                          {faq.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
