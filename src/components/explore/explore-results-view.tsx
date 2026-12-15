"use client";

import { SquaresFour, List } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { ProfileResultCard } from "@/components/explore/profile-result-card";
import type { PublicProfileListItem } from "@/lib/services/profile-service";

export function ExploreResultsView({ items, total }: { items: PublicProfileListItem[]; total: number }) {
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (localStorage.getItem("aurabio:explore-view") === "list") setView("list");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function changeView(next: "grid" | "list") {
    setView(next);
    localStorage.setItem("aurabio:explore-view", next);
  }

  return <>
    <div className="explore-results__meta" aria-live="polite">
      <p>{total.toLocaleString("en-US")} {total === 1 ? "profile" : "profiles"} found</p>
      <div className="explore-view-toggle" role="group" aria-label="Results layout">
        <button type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")}><SquaresFour size={19} aria-hidden="true" /></button>
        <button type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")}><List size={19} aria-hidden="true" /></button>
      </div>
    </div>
    <ul className={`explore-grid${view === "list" ? " explore-grid--list" : ""}`}>
      {items.map((profile) => <li key={profile.username}><ProfileResultCard profile={profile} /></li>)}
    </ul>
  </>;
}
