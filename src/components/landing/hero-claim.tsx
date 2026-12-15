"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { useAuth } from "@clerk/nextjs";

import { USERNAME_MAX_LENGTH, normalizeUsername, validateUsername } from "@/lib/username";

export function HeroClaim() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const usernameInput = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = normalizeUsername(username);
    const problem = validateUsername(next);
    if (problem) {
      setError(problem);
      usernameInput.current?.focus();
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      // Storage is optional: visitors can enter their handle during onboarding.
      try {
        sessionStorage.setItem("aurabio:requested-handle", next);
      } catch {
        // Some visitors block storage in their browser.
      }
      router.push(isSignedIn ? "/onboarding" : "/sign-up");
    } catch {
      setSubmitting(false);
      setError("Could not start signup. Please try again.");
    }
  }

  return <form className="home-hero__claim" onSubmit={submit} noValidate>
    <label htmlFor="hero-username">Choose your link</label>
    <div className="home-hero__claim-row">
      <div className="home-hero__input-wrap"><span aria-hidden="true">aurabio.app/</span><input ref={usernameInput} id="hero-username" name="username" value={username} onChange={(event) => { setUsername(event.target.value.toLowerCase()); setError(""); }} placeholder="yourname" maxLength={USERNAME_MAX_LENGTH} autoComplete="username" autoCapitalize="none" spellCheck={false} aria-describedby={error ? "hero-username-error" : undefined} aria-invalid={Boolean(error)} /></div>
      <button type="submit" disabled={submitting}>{submitting ? "Opening…" : "Claim your link"}<ArrowRight size={17} aria-hidden="true" /></button>
    </div>
    {error && <p id="hero-username-error" className="home-hero__error" role="alert">{error}</p>}
  </form>;
}
