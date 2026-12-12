import { CalendarBlank, ImageSquare, LinkSimple, PencilSimple, PlayCircle, Storefront } from "@phosphor-icons/react/ssr";
import { ProfileRail } from "@/components/landing/profile-rail";
import { ShowcaseReveal } from "@/components/landing/showcase-reveal";

import "./profile-showcase.css";

export function ProfileShowcase() {
  return (
    <section id="showcase" aria-labelledby="showcase-heading" className="profile-showcase">
      <ShowcaseReveal />
      <header className="profile-showcase__heading">
        <h2 id="showcase-heading">What a link can <em>hold.</em></h2>
        <p>Turn a single link into a complete hub for your work, content, and identity — everything in one place.</p>
      </header>
      <div className="profile-showcase__composition">
        <div className="profile-showcase__features profile-showcase__features--left">
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><LinkSimple /></span><div><h3>All your links</h3><p>Add socials, websites, tools, and anything you use.</p></div></div>
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><ImageSquare /></span><div><h3>Showcase your work</h3><p>Share portfolios, projects, and creative collections.</p></div></div>
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><PlayCircle /></span><div><h3>Share your media</h3><p>Add music, videos, podcasts, and more — beautifully.</p></div></div>
        </div>
        <ProfileRail />
        <div className="profile-showcase__features profile-showcase__features--right">
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><Storefront /></span><div><h3>Sell something</h3><p>Link to your print shop, merch, services, or products.</p></div></div>
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><CalendarBlank /></span><div><h3>Stay in sync</h3><p>Link to events, booking tools, and availability.</p></div></div>
          <div className="profile-showcase__feature"><span className="profile-showcase__icon"><PencilSimple /></span><div><h3>Make it yours</h3><p>Customize colors, layout, and sections to match your style.</p></div></div>
        </div>
      </div>
    </section>
  );
}
