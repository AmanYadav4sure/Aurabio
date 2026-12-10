import { ChartBar, Keyboard, LinkSimple, MusicNotes, Palette, Stack } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { profileAddress } from "@/lib/urls";

const features = [
  { icon: LinkSimple, title: "Your own address", detail: `Use ${profileAddress("yourname")} or connect a domain you own from your dashboard.` },
  { icon: Palette, title: "Customize your theme", detail: "Choose a theme and adjust fonts, colors, backgrounds and spacing." },
  { icon: MusicNotes, title: "Sound on the page", detail: "Add a track and let visitors play it from your page." },
  { icon: Stack, title: "Links with context", detail: "Add labels to your links and share your social accounts alongside them." },
  { icon: ChartBar, title: "Profile analytics", detail: "See profile views and link clicks in your dashboard." },
  { icon: Keyboard, title: "Reduced motion", detail: "AuraBio follows your system’s reduced-motion setting for interface animations." },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="features-section">
      <Container>
        <header className="features-section__heading">
          <h2 id="features-heading">What you can add and change</h2>
        </header>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, detail }) => (
            <article key={title} className="features-card">
              <span className="features-card__icon"><Icon size={25} aria-hidden="true" /></span>
              <div className="features-card__content">
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
