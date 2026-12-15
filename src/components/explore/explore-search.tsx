"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function ExploreSearch({
  query, category, sort, clearHref,
}: {
  query: string;
  category: string;
  sort: "popular" | "recent";
  clearHref: string;
}) {
  const [text, setText] = useState(query);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const next = text.trim().replace(/^@/, "");
    if (next === query) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (next) params.set("q", next);
      if (category) params.set("category", category);
      if (sort === "popular") params.set("sort", sort);
      router.replace(params.size ? `/explore?${params}` : "/explore", { scroll: false });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text, query, category, sort, router]);

  return (
    <form action="/explore" method="get" role="search" className="explore-search">
      <button type="submit" aria-label="Search profiles"><MagnifyingGlass size={19} aria-hidden="true" /></button>
      <label className="sr-only" htmlFor="explore-q">Search by name or handle</label>
      <input
        id="explore-q"
        ref={input}
        type="search"
        name="q"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={60}
        placeholder="Search name or handle..."
      />
      {text && (
        <button type="button" aria-label="Clear search" onClick={() => {
          setText("");
          input.current?.focus();
          if (query) router.push(clearHref);
        }}><X size={17} aria-hidden="true" /></button>
      )}
      {category && <input type="hidden" name="category" value={category} />}
      {sort === "popular" && <input type="hidden" name="sort" value={sort} />}
    </form>
  );
}
