import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";

import { HeroVisual } from "@/components/landing/hero-visual";
import { profileAddress } from "@/lib/urls";

import "./hero.css";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="home-hero__layout">
        <div className="home-hero__content">
          <h1><span>Everything you make,</span><br />on <em>one page.</em></h1>
          <p>Links, portfolio, shop and latest track behind one address you can put in any bio.</p>
          <div className="home-hero__actions">
            <Link href="/create" prefetch={false}>{profileAddress("yourname")} <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link href="/templates" prefetch={false}>See templates</Link>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
