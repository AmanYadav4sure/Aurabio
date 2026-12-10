"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { MusicPlayer } from "@/components/profile/music-player";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { featureDemoProfile as profile, featureDemoSocials, featureDemoTrack } from "./features-demo-data";

const finishes = [
  { name: "Silver", accent: "#e5e5ea", surface: "#23222c" },
  { name: "Bone", accent: "#f5f0e6", surface: "#312938" },
  { name: "Graphite", accent: "#a9a1ba", surface: "#16151c" },
  { name: "Ash", accent: "#b7adca", surface: "#363045" },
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

          <div className="features-preview__stage" data-finish={finish.name} style={{ "--demo-accent": finish.accent, "--demo-surface": finish.surface } as CSSProperties}>
            <article className="features-preview__profile" aria-label="Luna Reyes demo profile">
              <span className="features-preview__avatar" aria-hidden="true">{profile.initials}</span>
              <h3>{profile.name}</h3>
              <p className="features-preview__handle">@{profile.handle}</p>
              {showBio && <p className="features-preview__bio">{profile.bio}</p>}
              <div className="features-preview__socials" aria-hidden="true">
                {featureDemoSocials.map(({ platform }) => <span key={platform}><SocialPlatformIcon platform={platform} className="size-3.5" /></span>)}
              </div>
              <ul className="features-preview__links">
                {profile.links.map((link) => <li key={link.label}>{link.label}</li>)}
              </ul>
              <AnimatePresence initial={false}>
                {showMusic && (
                  <motion.div key="music" className="features-preview__music" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
                    <MusicPlayer config={featureDemoTrack} accent={finish.accent} demo="preview" />
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          </div>
        </div>
      </Container>
    </section>
  );
}
