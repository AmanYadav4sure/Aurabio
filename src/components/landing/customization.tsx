"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "@phosphor-icons/react/ssr";
import { Container } from "@/components/layout/container";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { APPEARANCE_LAYOUTS, FONT_CHOICES, type AppearanceLayout, type FontChoice, type TemplatePreset } from "@/lib/profile-document";
import { featureDemoTrack } from "./features-demo-data";
import { templateDemo } from "./template-demo";

import "./customization.css";

const fonts: Record<FontChoice, string> = { sans: "Geist", serif: "Instrument Serif", mono: "Geist Mono" };
const finishes = [
  { id: "chrome-orbit", label: "Chrome" },
  { id: "creative-designer", label: "Bone" },
  { id: "glass-profile", label: "Graphite" },
  { id: "minimal-dark", label: "Ink" },
] as const satisfies readonly { id: TemplatePreset; label: string }[];

const layouts: Record<AppearanceLayout, string> = { vertical: "List", grid: "Grid", masonry: "Masonry" };
const demos = new Map(finishes.map(({ id }) => [id, templateDemo(0, id)]));
type Finish = (typeof finishes)[number]["id"];

export function Customization() {
  const [font, setFont] = useState<FontChoice>("serif");
  const [finish, setFinish] = useState<Finish>("glass-profile");
  const [layout, setLayout] = useState<AppearanceLayout>("vertical");
  const preview = useRef<HTMLDivElement>(null);
  const priorLinks = useRef<DOMRect[]>([]);
  const movement = useRef<Animation[]>([]);
  const demo = demos.get(finish)!;
  const palette = demo.theme;

  function selectLayout(next: AppearanceLayout) {
    if (next === layout) return;
    priorLinks.current = Array.from(
      preview.current?.querySelectorAll(".profile-template-section") ?? [],
      (section) => section.getBoundingClientRect(),
    );
    setLayout(next);
  }

  useLayoutEffect(() => {
    const sections = preview.current?.querySelectorAll(".profile-template-section");
    const previous = priorLinks.current;
    priorLinks.current = [];
    movement.current.forEach((animation) => animation.cancel());
    movement.current = [];
    if (!sections || !previous.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    sections.forEach((section, index) => {
      const before = previous[index];
      if (!before) return;
      const after = section.getBoundingClientRect();
      movement.current.push(section.animate([
        { transform: `translate(${before.x - after.x}px, ${before.y - after.y}px)` },
        { transform: "translate(0, 0)" },
      ], { duration: 240, easing: "cubic-bezier(.2,.65,.3,1)" }));
    });
  }, [layout]);

  return (
    <section id="templates" aria-labelledby="customization-heading" className="templates-section template-studio">
      <Container>
        <header className="template-studio__heading">
          <h2 id="customization-heading">Make it look like <em>you.</em></h2>
          <p>Finish, type, spacing and shape come from one design system, so every page holds together.</p>
        </header>
        <div className="template-studio__grid">
          <div className="template-studio__panel template-studio__type">
            <label className="template-studio__label" htmlFor="templates-font">Font</label>
            <select id="templates-font" data-font={font} value={font} onChange={(event) => setFont(event.target.value as FontChoice)}>
              {FONT_CHOICES.map((value) => <option key={value} value={value}>{fonts[value]}</option>)}
            </select>
            <div key={font} className="template-studio__specimen" data-font={font}>
              <div className="template-studio__letters" aria-hidden="true">Aa</div>
              <p>The quick brown fox jumps over the lazy dog.</p>
              <p className="template-studio__alphabet" aria-hidden="true">
                Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz
              </p>
            </div>
            <Link className="template-studio__tokens" href="/design">View tokens <ArrowUpRight size={13} aria-hidden="true" /></Link>
          </div>
          <div className="template-studio__panel template-studio__appearance">
            <fieldset>
              <legend className="template-studio__label">Finish</legend>
              <div className="template-studio__finishes">
                {finishes.map(({ id, label }) => (
                  <button type="button" key={id} aria-pressed={id === finish} onClick={() => setFinish(id)}>
                    <span aria-hidden="true" className="template-studio__swatch" data-material={id}><Check size={13} weight="bold" /></span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="template-studio__label">Layout</legend>
              <div className="template-studio__layouts">
                {APPEARANCE_LAYOUTS.map((value) => (
                  <button type="button" key={value} aria-pressed={value === layout} onClick={() => selectLayout(value)}>
                    <span aria-hidden="true" className="template-studio__diagram" data-diagram={value}>
                      <span><i /><i /><i /><i /></span>
                      <Check size={13} weight="bold" />
                    </span>
                    <span>{layouts[value]}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <div
            ref={preview}
            role="region"
            aria-label="Live Luna Reyes profile preview"
            className="template-studio__preview"
            data-font={font}
            data-layout={layout}
            data-finish={finish}
            style={{
              "--studio-finish-from": palette.backgroundKind === "solid" ? palette.backgroundColor : palette.gradientFrom,
              "--studio-finish-to": palette.backgroundKind === "solid" ? palette.backgroundColor : palette.gradientTo,
              color: palette.textColor,
            } as React.CSSProperties}
          >
            <ProfileRenderer
              document={{ ...demo, theme: { ...palette, font, layout } }}
              className="template-studio__profile"
              trackInteractions={false}
              previewTrackSource={featureDemoTrack.url}
              compact
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
