import Image from "next/image";
import { Lightning, SquaresFour, UsersThree } from "@phosphor-icons/react/ssr";
import { HeroClaim } from "./hero-claim";
import { HeroVisual } from "./hero-visual";
import "./hero.css";

export function Hero() {
  return <section className="home-hero" aria-labelledby="home-hero-title">
    <div className="home-hero__layout"><div className="home-hero__content">
      <h1 id="home-hero-title"><span className="home-hero__line">One link.</span><span className="home-hero__line">Your whole <span className="home-hero__world">world.</span></span></h1>
      <p>Build a customizable link-in-bio, portfolio, or personal page that actually feels like you.</p>
      <HeroClaim />
      <div className="home-hero__features"><span><Lightning size={23} />Set up in minutes</span><span><SquaresFour size={23} />Fully customizable</span><span><UsersThree size={23} />Built for creators</span></div>
      <div className="home-hero__community"><div className="home-hero__avatars" aria-label="Illustrative creator portraits">{["developer", "photographer", "creator", "musician"].map((name) => <Image key={name} src={`/hero/${name}.webp`} alt="" width={50} height={50} />)}</div><p>Find your people.<br />Create your AuraBio.</p></div>
    </div><HeroVisual /></div>
  </section>;
}
