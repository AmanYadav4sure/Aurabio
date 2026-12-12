"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarBlank, GithubLogo, LinkSimple, MusicNotes, SpotifyLogo, YoutubeLogo } from "@phosphor-icons/react/ssr";
import { useRef, useState, type PointerEvent } from "react";

import { exampleProfiles, type ExampleProfile } from "@/config/profiles";

const profiles = [exampleProfiles[1], exampleProfiles[0], exampleProfiles[2], exampleProfiles[3], exampleProfiles[4]];
const artwork: Record<string, { banner: string; avatar: string; theme: string; role: string }> = {
  kai: { banner: "/hero/mountain.webp", avatar: "/hero/showcase-kai.webp", theme: "forest", role: "Travel & Photography" },
  luna: { banner: "/hero/showcase-sunset.webp", avatar: "/hero/showcase-luna.webp", theme: "cream", role: "Music Producer" },
  imani: { banner: "/hero/landscape.webp", avatar: "/hero/creator.webp", theme: "forest", role: "Developer Advocate" },
  sofia: { banner: "/hero/canyon.webp", avatar: "/hero/photographer.webp", theme: "cream", role: "Stylist & Creative Director" },
  theo: { banner: "/hero/mountain.webp", avatar: "/hero/developer.webp", theme: "forest", role: "Streamer & Game Designer" },
};

function ShowcaseCard({ profile }: { profile: ExampleProfile }) {
  const art = artwork[profile.handle];
  return <article className={`showcase-card showcase-card--${art.theme}`}>
    <div className="showcase-card__banner"><Image src={art.banner} alt="" fill sizes="(max-width: 640px) 250px, 340px" loading="lazy" /></div>
    <div className="showcase-card__body">
      <div className="showcase-card__avatar"><Image src={art.avatar} alt="" fill sizes="90px" loading="lazy" /></div>
      <h3>{profile.name}</h3><p className="showcase-card__handle">@{profile.handle}</p><p className="showcase-card__role">{art.role}</p>
      {profile.handle === "luna" ? <div className="showcase-card__social" aria-hidden="true"><span><GithubLogo weight="fill" /></span><span className="showcase-card__x">𝕏</span><span><YoutubeLogo weight="fill" /></span><span><SpotifyLogo weight="fill" /></span></div> : null}
      <div className="showcase-card__links">
        {profile.links.map((link, index) => <div className="showcase-card__link" key={link.label}><span>{profile.handle === "luna" && index === 0 ? <MusicNotes /> : profile.handle === "luna" && index === 1 ? <CalendarBlank /> : <LinkSimple />}{link.label}</span><ArrowUpRight aria-hidden="true" /></div>)}
      </div>
    </div>
    {art.theme === "cream" ? <svg className="showcase-card__hills" viewBox="0 0 340 55" preserveAspectRatio="none" aria-hidden="true"><path fill="#bddb82" d="M0 44 44 29 80 48 127 22 164 39 215 30 267 12 340 39V55H0Z" /><path fill="#5aa32e" d="M0 55 69 45 112 51 169 36 221 47 276 27 340 40V55Z" /></svg> : null}
  </article>;
}

export function ProfileRail() {
  const [active, setActive] = useState(1);
  const startX = useRef<number | null>(null);
  const count = profiles.length;
  const goTo = (index: number) => setActive((index + count) % count);
  function swipeEnd(event: PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    const distance = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 40) setActive((current) => (current + (distance < 0 ? 1 : count - 1)) % count);
  }

  return <div className="showcase-carousel" role="region" aria-roledescription="carousel" aria-label="Illustrative creator profiles">
    <div id="showcase-profiles" className="showcase-carousel__stage" tabIndex={0} aria-label="Use left and right arrow keys to browse profiles"
      onKeyDown={(event) => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); goTo(active + (event.key === "ArrowRight" ? 1 : -1)); } }}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        startX.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={swipeEnd} onPointerCancel={() => { startX.current = null; }}>
      {profiles.map((profile, index) => {
        const difference = (index - active + count) % count;
        const position = difference === 0 ? "center" : difference === count - 1 ? "left" : difference === 1 ? "right" : "hidden";
        return <div key={profile.handle} className="showcase-carousel__item" data-position={position} aria-hidden={position === "hidden" || undefined} inert={position === "hidden" || undefined}><ShowcaseCard profile={profile} /></div>;
      })}
    </div>
    <div className="showcase-carousel__controls">
      <button type="button" aria-label="Previous profile" aria-controls="showcase-profiles" onClick={() => goTo(active - 1)}><ArrowLeft aria-hidden="true" /></button>
      <div className="showcase-carousel__dots">{profiles.map((profile, index) => <button type="button" key={profile.handle} className={index === active ? "is-active" : ""} aria-label={`Show ${profile.name}`} aria-current={index === active ? "true" : undefined} onClick={() => goTo(index)} />)}</div>
      <button type="button" aria-label="Next profile" aria-controls="showcase-profiles" onClick={() => goTo(active + 1)}><ArrowRight aria-hidden="true" /></button>
    </div>
    <p className="sr-only" aria-live="polite">{profiles[active].name}, {active + 1} of {count}</p>
  </div>;
}
