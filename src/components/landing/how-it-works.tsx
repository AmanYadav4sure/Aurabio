import { Container } from "@/components/layout/container";
import { HowItWorksDemos } from "@/components/landing/how-it-works-demos";

import "./how-it-works.css";

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="how-steps">
      <Container className="how-steps__container">
        <header className="how-steps__heading">
          <h2 id="how-it-works-heading">
            Claim it. Tune it. <em>Make it yours.</em>
          </h2>
          <p>Three simple steps to turn your work into a single link.</p>
        </header>
        <HowItWorksDemos />
      </Container>
    </section>
  );
}
