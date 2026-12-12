"use client";

import Image from "next/image";
import { ArrowRight, AppleLogo, Code, DiscordLogo, FileText, GithubLogo, InstagramLogo, Play, SpotifyLogo, YoutubeLogo } from "@phosphor-icons/react/ssr";
import { useRef, type PointerEvent, type ReactNode } from "react";

function ProfileLink({ icon, label, dark = false }: { icon: ReactNode; label: string; dark?: boolean }) {
  return <div className={`hero-profile__link${dark ? " hero-profile__link--dark" : ""}`}><span>{icon}{label}</span><ArrowRight size={17} aria-hidden="true" /></div>;
}

export function HeroVisual() {
  const frame = useRef(0);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const root = event.currentTarget;
    const bounds = root.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      root.querySelectorAll<HTMLElement>(".hero-profile").forEach((card, index) => {
        const amount = index === 1 ? 10 : 6;
        card.style.translate = `${(x * amount).toFixed(1)}px ${(y * amount).toFixed(1)}px`;
      });
    });
  }
  function reset(event: PointerEvent<HTMLDivElement>) {
    cancelAnimationFrame(frame.current);
    event.currentTarget.querySelectorAll<HTMLElement>(".hero-profile").forEach((card) => { card.style.translate = "0 0"; });
  }
  return <div className="hero-art" aria-label="Illustrative examples of customizable AuraBio profiles" onPointerMove={move} onPointerLeave={reset}>
    <div className="hero-profile hero-profile--music" aria-hidden="true">
      <div className="hero-profile__music-cover"><Image src="/hero/musician.webp" alt="" fill sizes="260px" /></div>
      <div className="hero-profile__music-body"><strong>@noxvale</strong><p>Musician</p>
        <div className="hero-profile__links"><ProfileLink dark icon={<Play size={17} weight="fill" />} label="Latest Release" /><ProfileLink dark icon={<SpotifyLogo size={17} weight="fill" />} label="Spotify" /><ProfileLink dark icon={<AppleLogo size={17} weight="fill" />} label="Apple Music" /></div>
        <div className="hero-profile__track"><Image src="/hero/musician.webp" alt="" width={76} height={76} /><span aria-hidden="true" className="hero-profile__wave">▂▅▃▆▂▄▇▃▅▂▆▄▃▇▂▅</span></div>
      </div>
    </div>
    <div className="hero-profile hero-profile--developer" aria-hidden="true">
      <div className="hero-profile__banner hero-profile__banner--mountain"><Image src="/hero/mountain.webp" alt="" fill sizes="330px" /></div>
      <div className="hero-profile__body"><div className="hero-profile__avatar"><Image src="/hero/developer.webp" alt="" fill sizes="92px" /></div>
        <strong>@zyrox</strong><p>Developer · Creator · Tech</p>
        <div className="hero-profile__social"><span><GithubLogo weight="fill" /></span><span className="hero-profile__x">𝕏</span><span><YoutubeLogo weight="fill" /></span><span><DiscordLogo weight="fill" /></span></div>
        <div className="hero-profile__links"><ProfileLink icon={<Code size={18} />} label="My Projects" /><ProfileLink icon={<YoutubeLogo size={18} weight="fill" />} label="YouTube" /><ProfileLink icon={<FileText size={18} />} label="Blog" /></div>
      </div><svg className="hero-profile__hills" viewBox="0 0 320 78" preserveAspectRatio="none" aria-hidden="true"><path fill="#b5d834" d="M0 76 35 52 67 64 117 41 165 31 188 46 235 22 320 54V78H0Z"/><path fill="#398a29" d="M0 78 48 63 105 72 150 51 193 23 230 40 280 35 320 49V78Z"/></svg>
    </div>
    <div className="hero-profile hero-profile--photo" aria-hidden="true">
      <div className="hero-profile__banner hero-profile__banner--canyon"><Image src="/hero/canyon.webp" alt="" fill sizes="260px" /></div>
      <div className="hero-profile__body"><div className="hero-profile__avatar"><Image src="/hero/photographer.webp" alt="" fill sizes="82px" /></div><strong>@elara</strong><p>Photographer</p>
        <div className="hero-profile__links"><ProfileLink icon={<span className="hero-profile__tiny-icon">▧</span>} label="Portfolio" /><ProfileLink icon={<InstagramLogo size={18} />} label="Instagram" /><ProfileLink icon={<span className="hero-profile__tiny-icon">▣</span>} label="Prints" /></div>
        <div className="hero-profile__photo-grid"><Image src="/hero/canyon.webp" alt="" width={96} height={83} /><Image src="/hero/photographer.webp" alt="" width={96} height={83} /></div>
      </div>
    </div>
    <svg className="hero-art__sparks" viewBox="0 0 70 70" aria-hidden="true"><path d="M12 6 8 33M40 9 27 35M64 29 39 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
  </div>;
}
