import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { FeedbackForm } from "./feedback-form";

export const metadata: Metadata = {
  title: "Beta feedback",
  description: "Report a bug or send feedback during the AuraBio closed beta.",
  robots: { index: false, follow: false },
};

export default function FeedbackPage() {
  return (
    <section className="border-b border-border py-14 md:py-20">
      <Container className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          Closed beta
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-[-0.02em] md:text-5xl">
          Tell us what broke.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Bug reports and ideas go straight to the admin feedback queue. Be
          specific about what you expected and what happened; screenshots can be
          added to a follow-up message.
        </p>
        <div className="mt-6">
          <FeedbackForm />
        </div>
      </Container>
    </section>
  );
}
