import Link from "next/link";
import { ArrowRight, ChartBar, Lightning, LinkSimple, MusicNotes, Palette, Stack } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

const features = [
  { icon: LinkSimple, title: "A domain you own", detail: `Use ${profileAddress("yourname")} or point a domain you already own at the page. Certificates and redirects are handled.` },
  { icon: Palette, title: "A theme with rules", detail: "Palette, type, spacing and shape are tokens. Change the accent once and every section follows." },
  { icon: MusicNotes, title: "Sound on the page", detail: "Pin a track, release or live stream. Visitors choose when it plays; nothing autoplays." },
  { icon: Stack, title: "Links with context", detail: "Group work, writing, shop and socials into sections so the page reads like you arranged it." },
  { icon: ChartBar, title: "Numbers that make sense", detail: "See which links get opened and where people leave. No third-party ad pixels or cookie wall." },
  { icon: Lightning, title: "Fast on a bad connection", detail: "Server-rendered pages, small client bundles, keyboard-first controls and reduced-motion support." },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="features-section">
      <Container>
        <header className="features-section__heading">
          <h2 id="features-heading">The parts that matter.</h2>
          <p>Six pieces that make the page useful, not just good-looking.</p>
        </header>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, detail }) => (
            <article key={title} className="features-card">
              <span className="features-card__icon"><Icon size={25} aria-hidden="true" /></span>
              <div className="features-card__content">
                <h3>{title}</h3>
                <p>{detail}</p>
                <Link href="/create" aria-label={`Try it: ${title}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "features-button--light features-card__action")}>
                  Try it <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
