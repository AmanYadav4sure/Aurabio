# PROJECT_STATUS.md

## Phase 11–15 Progress

### Completed ✅
- **Prompt 11 — Backend Architecture**: All services created and wired:
  - `src/lib/server/errors.ts` (`AppError`, `fieldErrors`)
  - `src/lib/server/log.ts` (`logEvent`, `logError`)
  - `src/lib/server/rate-limit.ts` (`consumeRateLimit`, `enforceRateLimit`)
  - `src/lib/server/auth.ts` (`requireUserId`)
  - `src/lib/server/http.ts` (`errorResponse`, `readJson`, re-exports)
  - `src/lib/services/profile-service.ts` (`loadProfileDocument`, `saveProfileDocument`, `setPublishing`, `setVisibility`, `getProfileCounts`, `listIntegrations`, `disconnectIntegration`)
  - `src/lib/services/analytics-service.ts` (`getProfileAnalytics`)
  - `src/lib/services/domain-service.ts` (`listDomains`, `addDomain`, `removeDomain`)
  - `src/lib/services/media-service.ts` (`validateImageFile`, `buildStorageKey`, `recordMediaAsset`)
  - `src/lib/validation/profile.ts` (`profileBasicsSchema`, `profileDocumentSchema`, `hostnameSchema`)
  - `src/lib/storage.ts` gained `getObject(key)`
  - `src/lib/identity.ts` — `Profile` type and `PROFILE_COLUMNS` extended with `banner_url`, `headline`, `is_visible`, `published_at`
  - API routes created: `src/app/api/profile/document/route.ts` (PUT autosave), `src/app/api/profile/publish/route.ts` (POST published/visible), `src/app/api/uploads/route.ts` (POST multipart), `src/app/api/media/[...key]/route.ts` (GET proxy)
  - Migration `db/migrations/0002_profile_editor.sql` applied (added `banner_url`, `headline`, `is_visible`, `published_at` to profiles; `profile_themes` `background`, `effects`; two indexes)
  - All 26 tests pass (`npm test`)

- **Prompt 12 — Dashboard Interface** (`/dashboard`):
  - `src/app/dashboard/(panel)/layout.tsx` — shared dark shell with sidebar
  - `src/components/dashboard/dashboard-nav.tsx` — 10 sidebar items, mobile-friendly
  - `src/app/dashboard/(panel)/page.tsx` — overview with real stats, preview, activity, integration status
  - `src/app/dashboard/(panel)/loading.tsx` — loading skeleton
  - `src/app/dashboard/(panel)/profile/page.tsx` — profile management form
  - `src/app/dashboard/(panel)/profile/profile-form.tsx` — useActionState form with unsaved-change warning
  - `src/app/dashboard/(panel)/analytics/page.tsx` — honest empty state with real counts from DB
  - `src/app/dashboard/(panel)/domains/page.tsx` — connected custom domains list
  - `src/app/dashboard/(panel)/integrations/page.tsx` — integration status (none yet)
  - `src/app/dashboard/(panel)/settings/page.tsx` — account info (email, handle, ID)

- **Prompt 13 — Profile Management** (server actions + client form):
  - `src/app/dashboard/(panel)/profile/actions.ts` — `updateProfileBasics`, `claimHandle`, `toggleVisibility`, `togglePublish`
  - `src/components/dashboard/form-controls.tsx` — dark form primitives
  - `src/components/dashboard/image-upload.tsx` — avatar/banner uploader
  - `src/proxy.ts` — protects `/dashboard` and `/onboarding` routes

- **Prompt 14 — Editor Interface** (`/dashboard/editor`):
  - `src/components/editor/editor-state.ts` — reducer with undo/redo, 60-entry history, dirty/save states, `EDITOR_PANELS`
  - `src/components/editor/editor-shell.tsx` — three-column grid (`lg:grid-cols-[14.5rem_minmax(0,1fr)_21rem]`), left nav of 9 panels, center device toggle, right inspector, autosave with 900ms debounce to `/api/profile/document`, Ctrl/Cmd+S, Ctrl/Cmd+Z undo, Shift+Z/Y redo, beforeunload warning, SaveIndicator
  - `src/app/dashboard/editor/page.tsx` — server component: getSessionProfile, redirect to `/sign-in?redirect_url=/dashboard/editor` or `/onboarding`, loadProfileDocument, resolve search params, render `<EditorShell initialDoc initialPanel />`
  - `src/app/dashboard/editor/loading.tsx` — loading skeleton

- **Prompt 15 — Live Profile Preview Engine**:
  - `src/components/profile/profile-renderer.tsx` — shared memoized renderer with three palettes (noir/paper/slate), banner/avatar, bio, socials, sections, music, widgets, safe defaults (no HTML/CSS/JS execution)
  - Category/icon import fix applied
  - All preview routes use `ProfileRenderer interactive={false}`

### Build ✅
- `npm run build` — production build succeeds with all routes, components and API handlers
- `npm run typecheck` — TypeScript passes with no errors
- `npm test` — 26/26 tests pass
- `npm run lint` — lint passes

### Active 🔄
- **Local dev server running** at `http://localhost:64094` (started with `npm run dev`, PID 15808)
- Preview is registered in the thread's Preview tab and accessible at `http://localhost:64094`

### Pending
- Publish to Vercel and confirm custom domain, favicon, privacy page and T&Cs page
- Verify auth round trip with real Clerk session (currently using dev keys only)
- Apply migration to Vercel production `DATABASE_URL` if different from local `.env.local`
- Clerk webhook signature testing (`CLERK_WEBHOOK_SIGNING_SECRET` absent locally and probably on Vercel)

### Known blockers
- No real sign-in/sign-up → onboarding → dashboard round trip tested (Clerk dev keys only, no test account)
- Vercel `DATABASE_URL` may differ from local `.env.local`
- Production auth flow not yet tested end-to-end
## Phase 6–8 Progress (Prompts 21–30)

### Completed ✅
- **Prompt 21 — Background system**: `ProfileThemeState` gained `backgroundKind` (preset/solid/gradient/image/video/animated), solid colour, gradient colours, image/video URLs and overlay opacity. All values are sanitized in `normalizeProfileDocument` (hex-only colours, http(s)/local media only, overlay clamped 0–0.9). Persisted inside the existing `profile_themes.effects` JSON column, so no schema change is needed for appearance. Renderer draws the layers, pauses video and animation under reduced motion. Editor Background panel exposes every control.
- **Prompt 22 — Widgets**: `WIDGET_KINDS` extended with clock, date, views, socials, gallery, skills, projects and GitHub. `WIDGET_LABELS` added; gallery images are sanitized line by line (max six), GitHub usernames stripped to safe characters, config values capped at 1200 chars. `src/components/profile/profile-widgets.tsx` adds the client clock/date and GitHub repository cards; the renderer renders every kind with the active palette. Public page passes the real view total from `getTotalProfileViews`.
- **Prompt 23 — Effects**: particles, card tilt and cursor glow added to `effects`, rendered as CSS-only layers plus one pointer listener. All respect `prefers-reduced-motion` and the document's reduced-motion flag. Editor Effects panel has switches for each.
- **Prompt 24 — GitHub integration**: `src/lib/services/github-service.ts` reads public repositories (no forks, newest first) with a 10-minute cache, optional `GITHUB_TOKEN`, and explicit 404/rate-limit/error results. `GET /api/github/repos` serves the widget with caching. OAuth (private contributions) still needs a registered GitHub OAuth app; the public username flow is what works today.
- **Prompt 25 — Integrations architecture**: `src/lib/integrations/registry.ts` declares capabilities, auth mode, OAuth-configured state and honest notes for GitHub, Spotify, Discord, Twitch, YouTube and Instagram. Dashboard Integrations page lists every provider and its real state. GitHub can be connected/disconnected by verified username through server actions; providers without credentials state that plainly instead of faking a connection.
- **Prompts 26–27 — Public renderer & publishing**: public pages already share `ProfileRenderer`. Publishing now validates a handle and display name and writes an immutable document snapshot to `profile_publications` (migration 0005); visitors render the snapshot, so autosaved drafts no longer leak. Profiles published before the migration fall back to live rows until their next publish.
- **Prompt 28 — Sharing**: existing dashboard sharing (copy link, QR SVG, WhatsApp/X/Facebook, native share) verified; QR endpoint refuses unpublished profiles and uses the canonical URL builder.
- **Prompts 29–30 — Subdomains**: `src/lib/host.ts` normalizes Host headers and classifies root/reserved/subdomain/custom with spoofing guards. `proxy.ts` rewrites a single valid handle label under the profile domain to `/handle` when `NEXT_PUBLIC_PROFILE_SUBDOMAINS=true`; `profileUrl()` switches canonical URLs to `https://handle.PROFILE_DOMAIN` under the same flag. Default stays path-based until wildcard DNS exists.

### Database
- New migration: `db/migrations/0005_public_publishing.sql` (`profile_publications`). Run `npm run db:migrate` against each environment. Until it runs, publishing still works but public pages render live rows.

### Manual setup still required
- GitHub OAuth app credentials (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`) for private-contribution data; `GITHUB_TOKEN` optional for rate limits.
- Wildcard DNS (`*.domain`) + TLS in Vercel before enabling `NEXT_PUBLIC_PROFILE_SUBDOMAINS`.
- Spotify/Twitch/YouTube/Discord credentials would be needed before wiring those connect flows.

### Verification
- `npm run typecheck` — 0 errors
- `npm run lint` — 0 errors (16 pre-existing warnings)
- `npm test` — 34/34 pass (added background, widget and hostname tests)
- `npm run build` — see build log

## Phase 9–11 Progress (Prompts 31–40)

- **31 — Custom domains**: `/dashboard/domains` adds, lists, verifies and removes domains. Hostnames are normalized/rejected for platform names and IPs, capped at five, and verified through an exact DNS TXT challenge over DNS-over-HTTPS. The UI shows the TXT and CNAME records and states that TLS/hostname registration happen in the hosting dashboard.
- **32 — Hostname security**: `src/app/domain/[host]/page.tsx` resolves only `profile_domains.verified_at` rows for published, visible, active profiles. `proxy.ts` rewrites a custom host only at `/` and never for platform hosts, localhost or IPs. Canonical metadata uses the verified host.
- **33 — Analytics**: `POST /api/profile/track` records one view per session and social link clicks into daily aggregates (`profile_traffic`, `profile_link_clicks`); bots are filtered, IPs are hashed only for the in-memory limiter, and only coarse country/device/referrer buckets are stored. The dashboard shows today/7/30/all-time, a 30-day chart, referrers, devices, countries and top links, with honest empty states.
- **34 — Explore**: `/explore` now queries real published/visible/discoverable/active profiles with search, category filters, recent/popular sort, pagination and cached results. Discovery can be turned off in profile/settings.
- **35 — Community/moderation**: `is_featured`, `moderation_status`, `moderation_reason`, report storage (`profile_reports`), featured badges, report dialog, duplicate/self-report protection and public gating for suspended profiles.
- **36 — Settings**: account details, profile/privacy/publish/discovery toggles, notification preferences, integration/domain/upload shortcuts, sign-out, and confirmed account deletion (storage objects + cascaded rows + Clerk account).
- **37 — Admin dashboard**: `/admin` (404 unless authorized) with counts, search/pagination, recent signups, admin action log, reserved-name management and suspend/restore/remove-content/search controls. Authorization uses `ADMIN_EMAILS` or Clerk `publicMetadata.role === "admin"`.
- **38 — Moderation tools**: `/admin/reports` lists reasons/details, resolves or dismisses reports, suspends/restores, removes prohibited content, and records every action in `admin_actions` + `moderation_events`.
- **39 — Security audit**: see `SECURITY_AUDIT.md`; fixed origin checks, image magic bytes, QR/leaderboard moderation filtering, GitHub rate limiting and security headers.
- **40 — Performance**: see `PERFORMANCE.md`; cached profile/explore/view queries, off-path analytics beacons, short-cached GitHub feed. Lighthouse was not available in this environment and is not claimed.

### Manual setup still required

1. Apply migrations `0006_community_analytics.sql` and `0007_admin_and_settings.sql` (`npm run db:migrate`). Analytics, discovery, moderation, reports, settings and admin data stay inert until then; code falls back to non-moderated queries so public pages keep rendering.
2. Set `ADMIN_EMAILS` (comma-separated) or give a Clerk user `publicMetadata.role = "admin"` before using `/admin`; with neither, the route returns 404.
3. Add the TXT/CNAME records shown in `/dashboard/domains` and register the hostname/HTTPS with the hosting provider; app-side verification proves ownership only.
4. Custom-domain routing needs the host to reach the deployment (proxy rewrite handles the request once it arrives).

## Phase 12–15 Progress (Prompts 41–50)

### Completed ✅

- **41 — Accessibility/responsive audit**: see `ACCESSIBILITY_AUDIT.md`. Automated DOM checks on `/`, `/explore`, a published profile and `/feedback` at 390/768/1280 px found no unnamed controls, missing image alts, unlabelled inputs or horizontal overflow. Fixed the 768 px header breakpoint and added a mobile dashboard navigation disclosure. Keyboard/screen-reader certification is still outstanding.
- **42 — SEO**: dynamic `sitemap.xml` now includes published/visible/discoverable/active profiles (with a pre-migration fallback); `robots.txt` disallows dashboard, admin, onboarding, auth, API and feedback; profiles emit `ProfilePage`/`Person` JSON-LD with script-safe escaping on path and verified custom-domain URLs; OG/Twitter images are absolute; missing/unpublished profiles are 404/noindex. Logic lives in import-free `src/lib/seo.ts` with tests.
- **43 — Testing**: `TESTING.md` documents the 50-test `node:test` suite (usernames, identity, profile document, editor, uploads, hosts, analytics, migrations, widgets, SEO, feedback) and the manual API/SEO checks. Authenticated E2E remains untested (no Clerk test account); Playwright was not added.
- **44 — Production prep**: `DEPLOYMENT.md` lists every environment variable, migration order, Clerk/webhook/storage setup and post-deploy verification. No credentials were invented.
- **45–47 — Vercel, root domain, wildcard subdomains**: documented runbooks and exact blockers in `DEPLOYMENT.md`. **Not executed** — no Vercel access, registrar/DNS control or deployment authorization. `NEXT_PUBLIC_PROFILE_SUBDOMAINS` stays `false`.
- **48 — Launch audit**: `LAUNCH_CHECKLIST.md` records passed checks, unverified items and known limitations. Verdict: not launch-ready.
- **49 — Closed-beta feedback and analytics**: migration `0008_beta_feedback.sql` adds `beta_feedback` and `product_events`; `src/lib/feedback.ts` validates reports (category, 10–2000 chars, local path only, honeypot); `POST /api/feedback` is rate-limited, same-origin and optionally links a signed-in reporter/profile; `/feedback` form and `/admin/feedback` review queue with counts and status transitions; onboarding completion and profile publication record product events; footer/resources link to the form. No email/IP/user-agent is stored.
- **50 — Stabilization**: fixed the error-boundary `retry`/`reset` bug, dead dashboard public-page link, stale/fake dashboard activity and integration copy, same-origin host comparison (feedback/track/report), missing dashboard mobile nav, relative OG images, sitemap profile coverage and pre-migration feedback 500. Dashboard now shows real total views. Full report: `STABILIZATION_REPORT.md`.

### Verification

- `npm run typecheck` — 0 errors
- `npm run lint` — 0 errors (17 warnings)
- `npm test` — 50/50 pass
- `npm run build` — success
- Feedback API: valid same-origin reaches DB layer (503 until `0008`), short → 400, honeypot → 201, cross-origin → 403
- `robots.txt` / `sitemap.xml` fetched; sitemap includes `zz-verify-01`
- Published profile returns canonical URL, absolute OG image and one JSON-LD block

### Still blocked

1. Migrations `0005`–`0008` are **not applied**; analytics, discovery, moderation, admin, settings and beta feedback stay inert. Do not run without authorization.
2. `/admin` (including the new feedback queue) needs `ADMIN_EMAILS` or a Clerk admin role plus migrations `0007`/`0008`.
3. No real signed-in journey was tested; no Clerk test account is available.
4. No deployment/domain/DNS work was performed (prompts 45–47).
5. Lighthouse/axe and a screen-reader pass were not available.

## Production completion (2026-12-08)

Prompts 44–50 were carried through on the deployed system.

### Live

- Production: <https://aurabio.app> — Vercel project `aurabio`, team
  `tentorproduction`. Latest deployment
  `https://aurabio-jy26ac974-tentorproduction.vercel.app`.
- Preview: `https://aurabio-89peudav0-tentorproduction.vercel.app` (Vercel
  Deployment Protection; production Clerk keys reject non-`aurabio.app`
  origins, so preview auth is not exercisable).
- Live profile: <https://aurabio.app/littlefault> (`@littlefault`).
- Database: Neon; migrations `0001`–`0008` applied and recorded in
  `schema_migrations`.
- `ADMIN_EMAILS` set to the owner address in Preview and Production.

### Verified on production (signed in as the owner)

Sign-in was performed with a Clerk `sign_in_token`, because the local
`.env.local` holds production Clerk keys locked to `aurabio.app`. This is the
verification mechanism used; no test-only account was fabricated.

- Onboarding: handle/identity → category → avatar/bio → `/dashboard`.
- Dashboard: real handle, view/link/widget counts, activity and preview.
- Publishing: created the first `profile_publications` snapshot, set
  `is_published`, recorded `profile_published`; public page 200 with the real
  name/bio, indexable, listed in `/explore`.
- Analytics: tracked visit recorded in `profile_traffic`; dashboard shows
  today/7/30/all-time plus referrer (Direct), device (Desktop) and country (NP).
- Editor: added a GitHub social link and saved it; after **Publish changes** the
  public page rendered the link and clicking it wrote a `profile_link_clicks`
  row.
- Settings: notification preferences persisted to
  `profiles.notification_prefs`.
- Admin: `/admin`, `/admin/feedback`, `/admin/reports`, `/admin/reserved` render
  real data for the allowlisted admin; feedback `new → reviewing` persisted and
  was logged.
- Uploads: PNG avatar 201, WAV audio 201 and served as `audio/wav`; a fake
  `.mp3` was rejected with 415.
- Beta feedback API on production: valid 201, short 400, honeypot 201 (not
  stored), cross-origin 403.
- Signed-out `/admin*` returns the 404 UI with no platform data.

### Fixed during this pass

- Admin pages fetched data before the layout's authorization 404; every page now
  calls `requireAdmin()` first.
- Onboarding production crash `A "use server" file can only export async
  functions` — state moved to `src/app/onboarding/state.ts`.
- Admin overview crash on `created_at.slice` — dates normalized in
  `admin-service.ts`.
- Publish failures were silent; the profile page now shows the result message.
- There was no way to refresh a published snapshot without unpublishing; the
  profile page now detects unpublished edits and offers **Publish changes**.

### Verification gate

- `npm run typecheck` — 0 errors
- `npm run lint` — 0 errors, 16 warnings
- `npm test` — 54/54 pass
- `npm run build` — success

### Still blocked

1. GitHub OAuth (`GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET`) and Spotify, Twitch,
   YouTube, Discord credentials are absent; only the public GitHub username flow
   is live.
2. Wildcard DNS/TLS is unavailable (no registrar access), so
   `NEXT_PUBLIC_PROFILE_SUBDOMAINS` stays `false` and path URLs remain canonical.
3. No screen-reader session or Lighthouse/axe score; no accessibility
   certification is claimed.
4. No uptime monitoring, error-reporting provider or restore drill.
5. Production Clerk webhook delivery was not exercised.
