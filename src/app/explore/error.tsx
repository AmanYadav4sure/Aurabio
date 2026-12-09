"use client";

import { Container } from "@/components/layout/container";
import "./explore.css";

export default function ExploreError({ retry }: { retry: () => void }) {
  return (
    <section className="explore-page" aria-labelledby="explore-error-heading">
      <Container>
        <div className="explore-empty" role="alert">
          <h1 id="explore-error-heading">Couldn’t load profiles.</h1>
          <p>Try loading the directory again.</p>
          <button type="button" className="explore-action" onClick={retry}>Try again</button>
        </div>
      </Container>
    </section>
  );
}
