"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import type { animate } from "motion";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

import { ProfileCard } from "@/components/landing/profile-card";
import { exampleProfiles } from "@/config/profiles";

const profiles = [exampleProfiles[3], exampleProfiles[1], exampleProfiles[0], exampleProfiles[2], exampleProfiles[4]];
const count = profiles.length;
const first = count + 2;
const items = [...profiles, ...profiles, ...profiles];

function snapPosition(rail: HTMLDivElement, index: number) {
  const card = rail.children[index] as HTMLElement;
  const paired = getComputedStyle(rail).getPropertyValue("--showcase-pair").trim() === "1";
  const stride = (rail.children[1] as HTMLElement).offsetLeft - (rail.children[0] as HTMLElement).offsetLeft;
  const padding = (rail.clientWidth - card.offsetWidth - (paired ? stride : 0)) / 2;
  return card.offsetLeft - padding;
}

function nearestIndex(rail: HTMLDivElement) {
  const stride = (rail.children[1] as HTMLElement).offsetLeft - (rail.children[0] as HTMLElement).offsetLeft;
  if (!stride) return first;
  return Math.max(0, Math.min(items.length - 1, Math.round((rail.scrollLeft - snapPosition(rail, 0)) / stride)));
}

export function ProfileRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const controls = useRef<ReturnType<typeof animate> | null>(null);
  const animationRequest = useRef(0);
  const target = useRef<number | null>(null);
  const drag = useRef<{ id: number; x: number; start: number; index: number; moved: boolean } | null>(null);
  const [active, setActive] = useState(first);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    function restore() {
      if (!rail) return;
      const index = Number(rail.dataset.active ?? first);
      rail.scrollLeft = snapPosition(rail, index);
    }

    function settle() {
      if (!rail || drag.current?.moved || target.current !== null) return;
      const current = nearestIndex(rail);
      const equivalent = count + current % count;
      if (current !== equivalent) rail.scrollLeft = snapPosition(rail, equivalent);
      setActive(equivalent);
    }

    restore();
    const resize = new ResizeObserver(restore);
    resize.observe(rail);
    rail.addEventListener("scrollend", settle);
    return () => {
      resize.disconnect();
      rail.removeEventListener("scrollend", settle);
      animationRequest.current += 1;
      controls.current?.stop();
    };
  }, []);

  async function goTo(index: number) {
    const rail = railRef.current;
    if (!rail) return;
    controls.current?.stop();
    const request = ++animationRequest.current;
    const next = Math.max(1, Math.min(items.length - 2, index));
    target.current = next;
    rail.dataset.sliding = "true";
    const end = snapPosition(rail, next);

    function finish() {
      if (!rail) return;
      const equivalent = count + next % count;
      rail.scrollLeft = snapPosition(rail, equivalent);
      delete rail.dataset.sliding;
      target.current = null;
      setActive(equivalent);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const library = await import("motion").catch(() => null);
    if (request !== animationRequest.current) return;
    if (!library) {
      finish();
      return;
    }
    controls.current = library.animate(rail.scrollLeft, end, {
      type: "spring",
      stiffness: 230,
      damping: 29,
      restDelta: 0.7,
      onUpdate: (position) => { rail.scrollLeft = position; },
      onComplete: finish,
    });
  }

  function moveBy(offset: number) {
    const rail = railRef.current;
    if (!rail) return;
    goTo((target.current ?? nearestIndex(rail)) + offset);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    animationRequest.current += 1;
    controls.current?.stop();
    target.current = null;
    delete rail.dataset.sliding;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, start: rail.scrollLeft, index: nearestIndex(rail), moved: false };
    rail.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    const distance = event.clientX - state.x;
    if (!state.moved && Math.abs(distance) < 6) return;
    state.moved = true;
    event.currentTarget.dataset.sliding = "true";
    event.currentTarget.scrollLeft = state.start - distance;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    drag.current = null;
    const rail = event.currentTarget;
    if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    if (!state.moved) return;
    const offset = state.x - event.clientX;
    const closest = nearestIndex(rail);
    goTo(closest === state.index && Math.abs(offset) > 28 ? state.index + Math.sign(offset) : closest);
  }

  return (
    <div className="showcase-carousel" role="region" aria-roledescription="carousel" aria-label="Example profiles">
      <div
        ref={railRef}
        id="showcase-profiles"
        className="showcase-carousel__rail"
        data-active={active}
        tabIndex={0}
        aria-label="Profiles. Use the left and right arrow keys to browse."
        onScroll={(event) => setActive(nearestIndex(event.currentTarget))}
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveBy(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {items.map((profile, index) => {
          const copy = index < count || index >= count * 2;
          return (
            <div
              className="showcase-carousel__item"
              key={`${profile.handle}-${index}`}
              data-theme={profile.handle}
              data-current={index === active}
              aria-hidden={copy || undefined}
              inert={copy || undefined}
            >
              <ProfileCard
                profile={profile}
                index={exampleProfiles.indexOf(profile)}
                className="showcase-carousel__card"
              />
            </div>
          );
        })}
      </div>
      <div className="showcase-carousel__controls">
        <button type="button" aria-label="Previous profile" aria-controls="showcase-profiles" onClick={() => moveBy(-1)}>
          <CaretLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next profile" aria-controls="showcase-profiles" onClick={() => moveBy(1)}>
          <CaretRight size={18} aria-hidden="true" />
        </button>
        <span className="sr-only" aria-live="polite">{profiles[active % count].name}, {active % count + 1} of {count}</span>
      </div>
    </div>
  );
}
