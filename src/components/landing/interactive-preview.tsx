"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { MusicPlayer } from "@/components/profile/music-player";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DeveloperProfile } from "./developer-profile";
import { featureDemoTrack } from "./features-demo-data";

const finishes = [
  { name: "Bone", accent: "#f8f8df", surface: "#f8f8df", ink: "#141710" },
  { name: "Silver", accent: "#d5dce4", surface: "#e1e7ed", ink: "#172130" },
  { name: "Graphite", accent: "#acb4b1", surface: "#18211f", ink: "#f8faf6" },
  { name: "Ash", accent: "#a5a0ad", surface: "#48454f", ink: "#fffaf5" },
] as const;

export function InteractivePreview() {
  const [index, setIndex] = useState(0);
  const [showMusic, setShowMusic] = useState(true);
  const [showBio, setShowBio] = useState(true);
  const reduced = useReducedMotion();
  const finish = finishes[index];

  return (
    <section id="preview" aria-labelledby="preview-heading" className="features-section">
      <Container>
        <header className="features-section__heading">
          <h2 id="preview-heading">Try the editor preview.</h2>
          <p>Change the finish, toggle the player or hide the bio on this fictional profile.</p>
        </header>

        <div className="features-preview">
          <div className="features-preview__controls">
            <fieldset>
              <legend>Finish</legend>
              <div className="features-finishes">
                {finishes.map((option, i) => (
                  <button type="button" key={option.name} aria-pressed={i === index} onClick={() => setIndex(i)}>
                    <span aria-hidden="true" style={{ backgroundColor: option.accent }} />{option.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <button type="button" className="features-switch" role="switch" aria-checked={showMusic} aria-label="Music player" onClick={() => setShowMusic((value) => !value)}>
              <span><strong>Music player</strong><small>Show the current track.</small></span>
              <span className="features-switch__thumb" aria-hidden="true" />
            </button>
            <button type="button" className="features-switch" role="switch" aria-checked={showBio} aria-label="Biography" onClick={() => setShowBio((value) => !value)}>
              <span><strong>Biography</strong><small>Show the bio below the handle.</small></span>
              <span className="features-switch__thumb" aria-hidden="true" />
            </button>

            <Link href="/create" className={cn(buttonVariants(), "features-button--dark features-preview__copy")}>
              Create your page <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="features-preview__stage" data-finish={finish.name} style={{ "--demo-ink": finish.ink, "--demo-surface": finish.surface } as CSSProperties}>
            <article className="features-preview__profile" aria-label="@zyrox demo profile">
              <DeveloperProfile showBio={showBio}>
                <AnimatePresence initial={false}>
                  {showMusic && (
                    <motion.div key="music" className="features-preview__music" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
                      <MusicPlayer config={featureDemoTrack} accent={finish.accent} demo="preview" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </DeveloperProfile>
            </article>
          </div>
        </div>
      </Container>
    </section>
  );
}
