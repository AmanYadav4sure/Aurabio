"use client";

import Image from "next/image";
import { ArrowRight, Check, LinkSimple, Palette, Rows, TextAlignLeft } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/shared/logo";
import { profileHost, profileUrl } from "@/lib/urls";

const exampleHandle = "yourname";
const themes = [
  { name: "Forest", color: "#287e20" },
  { name: "Lime", color: "#b5d566" },
  { name: "Sage", color: "#9caf81" },
];

function ClaimDemo({ started }: { started: boolean }) {
  return <div className="how-browser" aria-label={`Illustrative address: ${profileHost}/${exampleHandle}`}>
    <div className="how-browser__toolbar"><span /><span /><span /></div>
    <div className="how-browser__address"><Logo showWordmark={false} /><strong>{profileHost}/</strong><span className={started ? "how-browser__handle is-typing" : "how-browser__handle"}>{exampleHandle}</span><Check className="how-browser__check" size={18} weight="bold" aria-hidden="true" /></div>
  </div>;
}

function TuneDemo({ started }: { started: boolean }) {
  const [theme, setTheme] = useState(0);
  const [showBlock, setShowBlock] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    if (!started || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timers.current = [
      window.setTimeout(() => setTheme(1), 1800),
      window.setTimeout(() => setShowBlock(true), 2500),
    ];
    return () => timers.current.forEach(window.clearTimeout);
  }, [started]);

  function selectTheme(index: number) {
    timers.current.forEach(window.clearTimeout);
    setTheme(index);
    setShowBlock(true);
  }
  return <div className="how-editor" aria-label="Miniature AuraBio editor preview">
    <div className="how-editor__tools" aria-hidden="true"><span><Palette size={17} /></span><span><Rows size={17} /></span><span><TextAlignLeft size={17} /></span></div>
    <div className="how-editor__preview" style={{ "--preview-green": themes[theme].color } as React.CSSProperties}>
      <div className="how-editor__banner"><Image src="/hero/landscape.webp" alt="" fill sizes="220px" loading="lazy" /></div>
      <div className="how-editor__avatar" aria-hidden="true">Y</div>
      <span className="how-editor__name">Your name</span>
      <span className="how-editor__content">Portfolio</span>
      <span className={`how-editor__content how-editor__content--new${showBlock ? " is-shown" : ""}`}>Latest work</span>
    </div>
    <div className="how-editor__swatches" aria-label="Try a profile color">
      {themes.map((option, index) => <button key={option.name} type="button" aria-label={`Use ${option.name} color`} aria-pressed={theme === index} onClick={() => selectTheme(index)} style={{ "--swatch-color": option.color } as React.CSSProperties} />)}
    </div>
  </div>;
}

function ShareDemo({ started }: { started: boolean }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(profileUrl("luna"));
      setStatus("Example link copied");
    } catch {
      setStatus("Copy unavailable");
    }
  }
  return <div className="how-share">
    <button type="button" className={started ? "how-share__action is-ready" : "how-share__action"} onClick={copy}><LinkSimple size={25} weight="bold" aria-hidden="true" />Share your link</button>
    <span className="how-share__hint">{profileHost}/luna</span>
    <span className="how-share__status" aria-live="polite">{status || (started ? "Ready to share" : "")}</span>
  </div>;
}

export function HowItWorksDemos() {
  const root = useRef<HTMLOListElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setStarted(true);
      observer.disconnect();
    }, { threshold: .25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <ol className="how-steps__list" ref={root} data-started={started}>
    <li className="how-step"><div className="how-step__heading"><span className="how-step__number">1</span><h3>Claim it</h3></div><ClaimDemo started={started} /><p>Get your unique AuraBio link in seconds.</p></li>
    <li className="how-step"><div className="how-step__heading"><span className="how-step__number">2</span><h3>Tune it</h3></div><TuneDemo started={started} /><p>Customize your page, layout and content your way.</p></li>
    <li className="how-step"><div className="how-step__heading"><span className="how-step__number">3</span><h3>Share it</h3></div><ShareDemo started={started} /><p>Use it everywhere and let people find everything you do.</p></li>
    <ArrowRight className="how-steps__arrow how-steps__arrow--one" aria-hidden="true" />
    <ArrowRight className="how-steps__arrow how-steps__arrow--two" aria-hidden="true" />
  </ol>;
}
