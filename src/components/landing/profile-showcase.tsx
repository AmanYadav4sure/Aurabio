import { ProfileRail } from "@/components/landing/profile-rail";

import "./profile-showcase.css";

export function ProfileShowcase() {
  return (
    <section id="showcase" aria-labelledby="showcase-heading" className="profile-showcase">
      <header className="profile-showcase__heading">
        <h2 id="showcase-heading">What a link can <em>hold.</em></h2>
        <p>Five fictional profiles built from the same parts. Each one is a single page you can tune.</p>
      </header>
      <ProfileRail />
    </section>
  );
}
