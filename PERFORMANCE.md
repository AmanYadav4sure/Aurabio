# Performance notes — prompt 40

Date: 2026-12-08

## Measured in this environment

- Production build: `npm run build` succeeds; compile ~7s, TypeScript ~20s,
  43 static pages generated in ~3s (Next.js 16.5, Turbopack, warm cache).
- Client JS under `.next/static/chunks`: **1.9 MB total**, largest single chunk
  ~208 KB. These are on-disk chunk sizes, not per-route first-load values;
  Turbopack's build output did not print a route-by-route First Load JS table.
- The app does not import `three`, `@react-three/fiber` or the canvas/3D scene
  in any profile or dashboard route (verified by search). Those packages remain
  in `package.json` but are not in the rendered route graph, so there is no 3D
  payload to lazy-load today.
- Lighthouse was **not run**: this environment has no Lighthouse CLI or
  standalone Chrome installation available without adding tooling. No Lighthouse
  score is claimed.

## Changes made

1. **Public profile caching** — published profiles are rendered from the
   `profile_publications` snapshot behind `use cache` + `cacheLife("minutes")`
   with a per-handle cache tag. Publish/unpublish, visibility changes, renames,
   discovery toggles and moderation actions invalidate the tag.
2. **View count caching** — `getTotalProfileViews` now participates in the cache
   (`profile-views:<id>`, minutes) instead of querying on every page request.
3. **Explore caching** — the directory query is cached under a shared tag with
   a short lifetime; publishing, hiding, discovery changes and moderation bump
   it. Search/filter results are keyed by their arguments.
4. **Leaderboard caching** — already used `use cache`; its queries are now
   parameterized and filter suspended profiles.
5. **Analytics writes are off the critical path** — the public page sends one
   delayed `keepalive` beacon per browser session, and daily aggregates are
   updated with single upserts rather than per-view rows.
6. **GitHub feed** — responses cached for 5 minutes (client) / 10 minutes
   (server), with a rate limit so a profile cannot exhaust the API quota.
7. **Images** — uploads are proxied with immutable caching; avatar/banner URLs
   remain plain `<img>` because users may supply arbitrary external hosts, so
   `next/image` remote allowlisting would break real profiles.
8. **No N+1 in the new list query** — total views are computed with a correlated
   aggregate subquery in the same directory query.

## Known gaps and recommendations

- Add a route-level First Load JS report (Vercel Analytics or a bundle analyzer)
  before optimizing further; no per-route numbers were available here.
- Lighthouse/CI budgets should run where Chrome is installed.
- The editor autosave replaces child rows wholesale; fine at the current limits
  (12 sections, 12 socials, 8 widgets) but worth batching into a transaction if
  limits grow.
- In-memory rate limiting is not shared across instances; use a shared store for
  horizontal scaling.
- Consider `next/image` with a configured wildcard image proxy if arbitrary
  remote avatars become a bandwidth issue.
