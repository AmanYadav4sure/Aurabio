"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CaretRight, Check, LinkSimple, SealCheck } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { MusicPlayer } from "@/components/profile/music-player";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import { Button } from "@/components/ui/button";
import { profileAddress } from "@/lib/urls";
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
  const [verified, setVerified] = useState(true);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  const finish = finishes[index];
  const address = profileAddress(profile.handle);

  useEffect(() => () => {
    if (timeout.current) clearTimeout(timeout.current);
  }, []);

  async function copyLink() {
    if (timeout.current) clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(address);
      setCopyState("copied");
      timeout.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <section id="preview" aria-labelledby="preview-heading" className="features-section">
      <Container>
        <header className="features-section__heading">
          <h2 id="preview-heading">Tune the signal.</h2>
          <p>Change the finish, add the player, copy the address. The preview updates in your browser; nothing is saved.</p>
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
            <button type="button" className="features-switch" role="switch" aria-checked={verified} aria-label="Verified badge" onClick={() => setVerified((value) => !value)}>
              <span><strong>Verified badge</strong><small>Show check beside your name.</small></span>
              <span className="features-switch__thumb" aria-hidden="true" />
            </button>

            <Button type="button" onClick={copyLink} className="features-button--dark features-preview__copy">
              {copyState === "copied" ? <Check aria-hidden="true" /> : <LinkSimple aria-hidden="true" />}
              {copyState === "copied" ? "Link copied" : "Copy profile link"}
            </Button>
            <p className="features-preview__status" role="status">
              {copyState === "error" ? <>Copy this address manually: <strong>{address}</strong></> : copyState === "copied" ? <span className="sr-only">Link copied.</span> : null}
            </p>
          </div>

          <div className="features-preview__stage" data-finish={finish.name} style={{ "--demo-accent": finish.accent, "--demo-surface": finish.surface } as CSSProperties}>
            <article className="features-preview__profile" aria-label="Luna Reyes demo profile">
              <span className="features-preview__avatar" aria-hidden="true">{profile.initials}</span>
              <h3>{profile.name}{verified && <SealCheck aria-label="Verified in demo" weight="fill" />}</h3>
              <p className="features-preview__handle">@{profile.handle}</p>
              <p className="features-preview__bio">{profile.bio}</p>
              <div className="features-preview__socials" aria-hidden="true">
                {featureDemoSocials.map(({ platform }) => <span key={platform}><SocialPlatformIcon platform={platform} className="size-3.5" /></span>)}
              </div>
              <ul className="features-preview__links">
                {profile.links.map((link) => <li key={link.label}>{link.label}<CaretRight size={13} aria-hidden="true" /></li>)}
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
