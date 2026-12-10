"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { Container } from "@/components/layout/container";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { exampleProfiles } from "@/config/profiles";
import { featureDemoTrack } from "./features-demo-data";
import { templateDemo } from "./template-demo";

import "./profile-examples.css";

const examples = exampleProfiles.map((_, index) => templateDemo(index, undefined, 2));

export function ProfileExamples() {
  const [selected, setActive] = useState<number | null>(null);
  const active = selected ?? 0;
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const reduce = useReducedMotion();
  const profile = exampleProfiles[active];

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = exampleProfiles.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight": next = index === last ? 0 : index + 1; break;
      case "ArrowUp":
      case "ArrowLeft": next = index === 0 ? last : index - 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <section id="examples" aria-labelledby="examples-heading" className="templates-section frequencies">
      <Container>
        <header className="frequencies__heading">
          <h2 id="examples-heading">Browse the<br /> frequencies.</h2>
          <p>Find a template that matches your style, your work and your audience.</p>
          <Link href="#gallery" className="templates-button frequencies__browse">
            Browse all templates <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <div className="frequencies__showcase">
          <div className="frequencies__chooser">
            <div className="frequencies__list" role="tablist" aria-label="Example profiles">
              {exampleProfiles.map((example, index) => (
                <button
                  key={example.handle}
                  type="button"
                  id={`frequencies-tab-${example.handle}`}
                  role="tab"
                  aria-selected={index === active}
                  tabIndex={index === active ? 0 : -1}
                  aria-controls="frequencies-preview"
                  ref={(element) => { buttons.current[index] = element; }}
                  onKeyDown={(event) => navigate(event, index)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setActive(index);
                  }}
                  onFocus={() => setActive(index)}
                  onClick={() => setActive(index)}
                >
                  <span className="frequencies__initials" aria-hidden="true">{example.initials}</span>
                  <span><strong>{example.name}</strong><span>{example.category}</span></span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
            <Link href="/explore" className="frequencies__directory">Open directory <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div id="frequencies-preview" className="frequencies__stage" role="tabpanel" aria-labelledby={`frequencies-tab-${profile.handle}`}>
            <motion.div className="frequencies__preview" key={profile.handle} initial={reduce || selected === null ? false : { opacity: 0.75 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.2 }}>
              <ProfileRenderer document={examples[active]} trackInteractions={false} previewTrackSource={active === 0 ? featureDemoTrack.url : undefined} compact />
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
