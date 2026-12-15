import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Camera, Code, GameController, GraduationCap, PaintBrush, PlayCircle, SquaresFour } from "@phosphor-icons/react/ssr";

import { ExploreResultsView } from "@/components/explore/explore-results-view";
import { ExploreSearch } from "@/components/explore/explore-search";
import { Container } from "@/components/layout/container";
import { publicPageMetadata } from "@/lib/page-metadata";
import { PROFILE_CATEGORIES, categoryLabel } from "@/lib/profile-document";
import { listPublicProfiles } from "@/lib/services/profile-service";

import "./explore.css";

export const instant = false;

export const metadata: Metadata = publicPageMetadata({
  title: "Explore profiles",
  description: "Browse published AuraBio profiles: search by name or handle, filter by category, and open a real page.",
  alternates: { canonical: "/explore" },
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Filters = { q: string; category: string; sort: "popular" | "recent" };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function exploreHref(filters: Filters, page = 1) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.sort === "popular") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/explore?${params}` : "/explore";
}

const categoryIcons = {
  developer: Code,
  designer: PaintBrush,
  "content-creator": PlayCircle,
  gamer: GameController,
  student: GraduationCap,
  photographer: Camera,
  other: SquaresFour,
};

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedCategory = first(params.category);
  const filters: Filters = {
    q: (first(params.q) ?? "").trim().replace(/^@/, "").slice(0, 60),
    category: PROFILE_CATEGORIES.find((category) => category === requestedCategory) ?? "",
    sort: first(params.sort) === "popular" ? "popular" : "recent",
  };
  const page = Math.max(1, Number.parseInt(first(params.page) ?? "1", 10) || 1);
  const resultsKey = exploreHref(filters, page);

  return (
    <section className="explore-page" aria-labelledby="explore-heading">
      <div className="explore-hero">
        <Container className="explore-hero__inner" style={{ maxWidth: "none" }}>
          <header className="explore-intro">
            <h1 id="explore-heading">Find a page<br />that looks like <em>you.</em></h1>
            <p>Discover published profiles, explore different styles, and find inspiration for your own page.</p>
          </header>
        </Container>
      </div>
      <Container className="explore-main" style={{ maxWidth: "none" }}>
        <div className="explore-toolbar">
          <ExploreSearch
            key={resultsKey}
            query={filters.q}
            category={filters.category}
            sort={filters.sort}
            clearHref={exploreHref({ ...filters, q: "" })}
          />
          <nav className="explore-categories" aria-label="Filter by category">
            <Link href={exploreHref({ ...filters, category: "" })} aria-current={!filters.category ? "true" : undefined}>All</Link>
            {PROFILE_CATEGORIES.map((category) => {
              const Icon = categoryIcons[category];
              return (
              <Link key={category} href={exploreHref({ ...filters, category })} aria-current={filters.category === category ? "true" : undefined}>
                <Icon size={15} aria-hidden="true" /> {categoryLabel(category)}
              </Link>
            ); })}
          </nav>
          <nav className="explore-sort" aria-label="Sort profiles" data-sort={filters.sort}>
            <Link href={exploreHref({ ...filters, sort: "recent" })} aria-current={filters.sort === "recent" ? "true" : undefined}>Recently published</Link>
            <Link href={exploreHref({ ...filters, sort: "popular" })} aria-current={filters.sort === "popular" ? "true" : undefined}>Most viewed</Link>
          </nav>
        </div>

        <Suspense key={resultsKey} fallback={<ResultsSkeleton />}>
          <ExploreResults filters={filters} page={page} />
        </Suspense>
      </Container>
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div className="explore-results" role="status" aria-busy="true">
        <p className="explore-results__meta">Loading profiles…</p>
      <ul className="explore-grid" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <li className="explore-card explore-card--skeleton" key={index}>
            <div className="explore-skeleton-banner" /><div className="explore-skeleton">
              <span /><div><span /><span /></div>
            </div>
            <span className="explore-skeleton__bio" />
            <span className="explore-skeleton__footer" />
          </li>
        ))}
      </ul>
    </div>
  );
}

async function ExploreResults({ filters, page }: { filters: Filters; page: number }) {
  const result = await listPublicProfiles({ query: filters.q, category: filters.category, sort: filters.sort, page });
  const filtered = Boolean(filters.q || filters.category);

  return (
    <section className="explore-results" aria-label="Profile results">
      {result.items.length ? (
        <ExploreResultsView items={result.items} total={result.total} />
      ) : (
        <div className="explore-empty">
          <h2>{filtered ? "No profiles found." : "Something great starts here."}</h2>
          <p>{filtered ? "Try a different search or category." : "Published profiles appear here when their owners enable discovery."}</p>
          <div className="explore-empty__actions">
            {filtered && <Link className="explore-action" href="/explore">Clear filters</Link>}
            <Link className="explore-action" href="/create">Create your page</Link>
          </div>
        </div>
      )}

      {result.pages > 1 && (
        <nav className="explore-pagination" aria-label="Pagination">
          {result.page > 1 ? <Link className="explore-action" href={exploreHref(filters, result.page - 1)} rel="prev">Previous</Link> : <span />}
          <div className="explore-pagination__pages">
            {Array.from({ length: Math.min(5, result.pages) }, (_, index) => {
              const start = Math.max(1, Math.min(result.page - 2, result.pages - 4));
              const number = start + index;
              return <Link key={number} href={exploreHref(filters, number)} aria-label={`Page ${number}`} aria-current={number === result.page ? "page" : undefined}>{number}</Link>;
            })}
          </div>
          {result.page < result.pages ? <Link className="explore-action" href={exploreHref(filters, result.page + 1)} rel="next">Next</Link> : <span />}
        </nav>
      )}
    </section>
  );
}
