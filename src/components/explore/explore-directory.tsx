"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/landing/profile-card";
import { exampleProfiles } from "@/config/profiles";
import { cn } from "@/lib/utils";

const categories = [
  "All",
  ...Array.from(new Set(exampleProfiles.map((profile) => profile.category))),
];

export function ExploreDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return exampleProfiles.filter((profile) => {
      const matchesQuery =
        !needle ||
        profile.name.toLowerCase().includes(needle) ||
        profile.handle.toLowerCase().includes(needle) ||
        profile.role.toLowerCase().includes(needle) ||
        profile.category.toLowerCase().includes(needle);

      const matchesCategory =
        category === "All" || profile.category === category;

      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  const reset = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <section className="border-b border-border py-10 md:py-14">
      <Container>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex w-full items-center lg:max-w-sm">
            <span className="sr-only">Search profiles</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, handle or role"
              className="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-10 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </label>

          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((option) => {
              const active = category === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(option)}
                  className={cn(
                    "min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          <p>
            {results.length} {results.length === 1 ? "profile" : "profiles"}
          </p>
          <p className="hidden sm:block">Sample pages, not live accounts</p>
        </div>

        {results.length > 0 ? (
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((profile, index) => (
              <li key={profile.handle}>
                <ProfileCard profile={profile} index={index} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-16 text-center">
            <p className="font-display text-2xl leading-tight tracking-[-0.015em]">
              No profile matches that.
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Try a shorter search, or clear the filters to see all five
              specimen pages.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 min-h-10 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Clear filters
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}
