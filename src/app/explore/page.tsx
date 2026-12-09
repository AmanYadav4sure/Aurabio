import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { MagnifyingGlass as Search } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/landing/page-intro";
import { ProfileResultCard } from "@/components/explore/profile-result-card";
import { PROFILE_CATEGORIES, categoryLabel } from "@/lib/profile-document";
import { listPublicProfiles } from "@/lib/services/profile-service";
import { cn } from "@/lib/utils";

/** Search params and the directory query are request-time work. */
export const instant = false;

export const metadata: Metadata = publicPageMetadata({
  title: "Explore profiles",
  description:
    "Browse published AuraBio profiles: search by name or handle, filter by category, and open a real page.",
  alternates: { canonical: "/explore" },
});

type SearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
}>;

function buildHref(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/explore?${query}` : "/explore";
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60);
  const category = (PROFILE_CATEGORIES as readonly string[]).includes(
    params.category ?? "",
  )
    ? (params.category ?? "")
    : "";
  const sort = params.sort === "popular" ? "popular" : "recent";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const result = await listPublicProfiles({ query, category, sort, page });
  const hasFilters = Boolean(query || category || sort === "popular");

  return (
    <>
      <PageIntro
        eyebrow="Explore"
        title={
          <>
            Find a page
            <br />
            that looks like you.
          </>
        }
        description="Real, published profiles. Search by name or handle, filter by category, then open the page itself."
      />

      <section className="border-b border-border py-10 md:py-14">
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <form
              action="/explore"
              method="get"
              role="search"
              className="relative flex w-full items-center lg:max-w-sm"
            >
              <label htmlFor="explore-q" className="sr-only">
                Search profiles
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
              />
              <input
                id="explore-q"
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search name or handle"
                className="h-11 w-full rounded-lg border border-border bg-surface pr-3 pl-10 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
              />
              {category ? <input type="hidden" name="category" value={category} /> : null}
              {sort === "popular" ? <input type="hidden" name="sort" value="popular" /> : null}
            </form>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { value: "recent", label: "Recently published" },
                { value: "popular", label: "Most viewed" },
              ].map((option) => (
                <Link
                  key={option.value}
                  href={buildHref({
                    q: query || undefined,
                    category: category || undefined,
                    sort: option.value === "popular" ? "popular" : undefined,
                  })}
                  aria-current={sort === option.value ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-lg border px-3 text-xs font-medium transition-colors",
                    sort === option.value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by category"
            className="mt-4 flex flex-wrap gap-2"
          >
            <Link
              href={buildHref({
                q: query || undefined,
                sort: sort === "popular" ? "popular" : undefined,
              })}
              aria-current={!category ? "true" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center rounded-lg border px-3 text-xs font-medium transition-colors",
                !category
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              All
            </Link>
            {PROFILE_CATEGORIES.map((option) => (
              <Link
                key={option}
                href={buildHref({
                  q: query || undefined,
                  category: option,
                  sort: sort === "popular" ? "popular" : undefined,
                })}
                aria-current={category === option ? "true" : undefined}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-lg border px-3 text-xs font-medium transition-colors",
                  category === option
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                {categoryLabel(option)}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <p>
              {result.total} {result.total === 1 ? "profile" : "profiles"}
            </p>
            <p className="hidden sm:block">
              Page {result.page} of {result.pages}
            </p>
          </div>

          {result.items.length > 0 ? (
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((profile) => (
                <li key={profile.username}>
                  <ProfileResultCard profile={profile} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-16 text-center">
              <p className="font-display text-2xl leading-tight tracking-[-0.015em]">
                {hasFilters ? "No profile matches that." : "No public profiles yet."}
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {hasFilters
                  ? "Try a shorter search or clear the filters to see every published page."
                  : "Profiles appear here after they are published and discovery is enabled. Publish yours to be first."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {hasFilters ? (
                  <Link
                    href="/explore"
                    className="inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
                  >
                    Clear filters
                  </Link>
                ) : null}
                <Link
                  href="/create"
                  className="inline-flex min-h-10 items-center rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
                >
                  Create your page
                </Link>
              </div>
            </div>
          )}

          {result.pages > 1 ? (
            <nav
              aria-label="Pagination"
              className="mt-8 flex flex-wrap items-center justify-between gap-3"
            >
              {result.page > 1 ? (
                <Link
                  href={buildHref({
                    q: query || undefined,
                    category: category || undefined,
                    sort: sort === "popular" ? "popular" : undefined,
                    page: String(result.page - 1),
                  })}
                  className="inline-flex min-h-10 items-center rounded-lg border border-border px-4 text-sm text-foreground hover:bg-surface-raised"
                  rel="prev"
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}

              <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                {result.page} / {result.pages}
              </span>

              {result.page < result.pages ? (
                <Link
                  href={buildHref({
                    q: query || undefined,
                    category: category || undefined,
                    sort: sort === "popular" ? "popular" : undefined,
                    page: String(result.page + 1),
                  })}
                  className="inline-flex min-h-10 items-center rounded-lg border border-border px-4 text-sm text-foreground hover:bg-surface-raised"
                  rel="next"
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </Container>
      </section>
    </>
  );
}
