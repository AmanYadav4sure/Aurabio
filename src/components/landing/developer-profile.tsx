import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowRight, Code, DiscordLogo, FileText, GithubLogo, YoutubeLogo } from "@phosphor-icons/react/ssr";

import "./developer-profile.css";

export function ProfileLink({ icon, label, dark = false }: { icon: ReactNode; label: string; dark?: boolean }) {
  return <div className={`hero-profile__link${dark ? " hero-profile__link--dark" : ""}`}><span>{icon}{label}</span><ArrowRight size={17} aria-hidden="true" /></div>;
}

export function DeveloperProfile({ showBio = true, children }: { showBio?: boolean; children?: ReactNode }) {
  return (
    <>
      <div className="hero-profile__banner hero-profile__banner--mountain"><Image src="/hero/mountain.webp" alt="" fill sizes="330px" /></div>
      <div className="hero-profile__body"><div className="hero-profile__avatar"><Image src="/hero/developer.webp" alt="" fill sizes="92px" /></div>
        <strong>@zyrox</strong>{showBio && <p>Developer · Creator · Tech</p>}
        <div className="hero-profile__social"><span><GithubLogo weight="fill" /></span><span className="hero-profile__x">𝕏</span><span><YoutubeLogo weight="fill" /></span><span><DiscordLogo weight="fill" /></span></div>
        <div className="hero-profile__links"><ProfileLink icon={<Code size={18} />} label="My Projects" /><ProfileLink icon={<YoutubeLogo size={18} weight="fill" />} label="YouTube" /><ProfileLink icon={<FileText size={18} />} label="Blog" /></div>
        {children}
      </div>
      <svg className="hero-profile__hills" viewBox="0 0 320 78" preserveAspectRatio="none" aria-hidden="true"><path fill="#b5d834" d="M0 76 35 52 67 64 117 41 165 31 188 46 235 22 320 54V78H0Z"/><path fill="#398a29" d="M0 78 48 63 105 72 150 51 193 23 230 40 280 35 320 49V78Z"/></svg>
    </>
  );
}
