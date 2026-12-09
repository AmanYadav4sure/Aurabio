"use client";

import { ArrowSquareOut, Check, Cursor, LinkSimple, LockKey, Palette, Rows, TextAlignLeft } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type AnimationEvent } from "react";

import { profileAddress, profileHost } from "@/lib/urls";

const handle = "yourname";
const steps = [
  { title: "Claim it", description: "Get your unique AuraBio link in seconds.", animation: "how-type" },
  { title: "Tune it", description: "Customize your page, layout and content your way.", animation: "how-editor-cursor" },
  { title: "Send it", description: "Share it anywhere and let people find everything you do.", animation: "how-share-cursor" },
] as const;

function ClaimDemo() {
  return (
    <div className="how-browser">
      <div className="how-browser__toolbar"><i /><i /><i /></div>
      <div className="how-browser__address">
        <LockKey size={14} weight="bold" />
        <span>{profileHost}/</span>
        <span className="how-browser__handle">{handle}</span>
        <i className="how-browser__caret" />
      </div>
    </div>
  );
}

function TuneDemo() {
  return (
    <div className="how-editor">
      <div className="how-editor__menu">
        <span className="how-editor__option"><Palette size={14} />Appearance</span>
        <span className="how-editor__option"><Rows size={14} />Layout</span>
        <span className="how-editor__option"><TextAlignLeft size={14} />Content</span>
        <Cursor className="how-editor__cursor" size={21} weight="fill" />
      </div>
      <div className="how-editor__preview">
        <div className="how-editor__identity">
          <span className="how-editor__avatar">Y</span>
          <span>Your name</span>
        </div>
        <span className="how-editor__profile-link"><LinkSimple size={10} />Portfolio</span>
      </div>
    </div>
  );
}

function SendDemo() {
  return (
    <div className="how-share">
      <div className="how-share__address"><LinkSimple size={15} /><span>{profileAddress(handle)}</span></div>
      <div className="how-share__action">
        <span className="how-share__ready"><ArrowSquareOut size={15} />Share</span>
        <span className="how-share__copied"><Check size={15} weight="bold" />Link copied</span>
        <Cursor className="how-share__cursor" size={23} weight="fill" />
      </div>
    </div>
  );
}

const demos = [ClaimDemo, TuneDemo, SendDemo];

export function HowItWorksDemos() {
  const root = useRef<HTMLOListElement>(null);
  const [stage, setStage] = useState(0);
  const [visible, setVisible] = useState<number[]>([]);
  const [motion, setMotion] = useState(false);
  const [foreground, setForeground] = useState(true);

  useEffect(() => {
    const list = root.current;
    if (!list) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setMotion(!preference.matches);
    const syncVisibility = () => setForeground(!document.hidden);
    syncMotion();
    syncVisibility();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);

    const observer = new IntersectionObserver((entries) => {
      setVisible((current) => {
        const next = new Set(current);
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.demo);
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) next.add(index);
          else next.delete(index);
        }
        return Array.from(next);
      });
    }, { threshold: 0.5 });

    list.querySelectorAll("[data-demo]").forEach((panel) => observer.observe(panel));
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  function advance(event: AnimationEvent<HTMLDivElement>, index: number) {
    if (index === stage && event.animationName === steps[index].animation) {
      setStage((current) => (current + 1) % steps.length);
    }
  }

  return (
    <ol className="how-steps__list" ref={root}>
      {steps.map((step, index) => {
        const Demo = demos[index];
        return (
          <li key={step.title}>
            <div
              className="how-demo"
              aria-hidden="true"
              data-demo={index}
              data-active={motion && stage === index}
              data-playing={foreground && visible.includes(index)}
              onAnimationEnd={(event) => advance(event, index)}
            >
              <Demo />
            </div>
            <h3><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        );
      })}
    </ol>
  );
}
