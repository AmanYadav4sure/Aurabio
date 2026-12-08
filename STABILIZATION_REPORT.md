# Stabilization report (prompt 50)

Date: 2026-12-08 · Scope: prompts 41–50 · No new product features were added
during stabilization.

## Issues found and fixed

| # | Issue | Impact | Fix |
| --- | --- | --- | --- |
| 1 | `src/app/error.tsx` and `global-error.tsx` read a `retry` prop Next never passes | The “Try again” buttons called `undefined`; any error page was a dead end | Accept `reset` and call it |
| 2 | Dashboard “View public page” linked to `#` when no handle exists | Dead control for new accounts | Renders a disabled “Claim a handle” label until a handle exists |
| 3 | Dashboard activity was hard-coded and integrations said GitHub/Spotify/Discord were “planned” | Shipped false product/account information | Uses real `created_at`/`updated_at`/`published_at`, real view totals and real connected integrations |
| 4 | Same-origin check compared the Origin to the internal request URL host | Legitimate feedback/track/report POSTs could 403 behind a proxy or on `127.0.0.1` | Compares Origin to the browser `Host`/`x-forwarded-host` |
| 5 | Dashboard sidebar was desktop-only | No navigation below `lg` | Added a labelled `<details>` menu with the same `DashboardNav` |
| 6 | Profile OG/Twitter images were relative | Social previews could fail to resolve | Absolute URLs via `absoluteAssetUrl` |
| 7 | Sitemap had no profile URLs and failed closed before migration `0007` | Published profiles were not discoverable | Async sitemap with a pre-migration fallback query |
| 8 | Feedback writes assumed `beta_feedback` existed | Would 500 on an un-migrated deployment | Returns a clear 503 until migration `0008` runs |
| 9 | Dashboard omitted total profile views | Prompt 12 metric was missing | Reads `getTotalProfileViews` for the card |

## Accessibility / responsive fixes

- Header breakpoints corrected for 768 px; only the labelled menu is shown.
- Dashboard mobile navigation added.
- Feedback form labels, honeypot isolation and status/alert announcements.
- Automated DOM checks: 0 unnamed controls, 0 missing image alts, 0 unlabelled
  inputs, one H1, no horizontal overflow on the four checked pages at
  390/768/1280 px. Details: `ACCESSIBILITY_AUDIT.md`.

## SEO / structured data

- Hardened `robots.txt` (private/auth/API/feedback disallowed).
- Dynamic `sitemap.xml` with published, visible, discoverable, active profiles.
- `ProfilePage`/`Person` JSON-LD on path and verified custom-domain profiles,
  escaped against script breakout.
- Canonical URLs and absolute OG/Twitter images; missing/unpublished profiles
  are 404/noindex.

## Verification actually run

- `npm run typecheck` → 0 errors.
- `npm run lint` → 0 errors, 17 pre-existing warnings.
- `npm test` → 50/50 pass.
- `npm run build` → success (Next.js production build).
- Feedback API: valid same-origin request reaches the DB layer (503 until the
  migration), short message → 400, honeypot → 201, cross-origin → 403.
- `robots.txt` and `sitemap.xml` contents fetched and checked; sitemap includes
  the published `zz-verify-01` profile.
- Published profile HTML: canonical, absolute OG image, one JSON-LD block, no
  overflow at 390 px.
- Browser DOM audit on `/`, `/explore`, `/zz-verify-01`, `/feedback`.

## Issues remaining (not fixed)

1. **Migrations `0005`–`0008` are not applied** to the local/production
   database. Analytics, discovery, moderation, admin, settings and beta
   feedback are inert until they run. Not run without authorization.
2. **Admin is inaccessible** because `ADMIN_EMAILS` is unset and no Clerk user
   has the admin role; `/admin` correctly 404s. The new feedback queue therefore
   cannot be opened until migration `0007`/`0008` and an admin identity exist.
3. **No real authentication test** was completed: no Clerk test account, so
   sign-in, onboarding, editor save, publishing, settings and deletion are
   compile-verified only. No test-only account was fabricated.
4. **Deployment/domains are blocked** (prompts 45–47): no Vercel project,
   domain, DNS or production credentials. Documented in `DEPLOYMENT.md`.
5. **No Lighthouse/axe score** because no CLI or standalone Chrome is available;
   no performance or WCAG score is claimed.
6. **No screen-reader session**; keyboard tab order verified by source only
   because automated Tab injection did not move focus.
7. **No third-party error reporting**; client error boundaries show a recovery
   UI and server errors use structured logs. Adding Sentry or similar requires a
   provider decision/credentials.
8. **Seed/test data remains** in the local database (`zz-verify-01` and one other
   profile). It must not be treated as production content.

## Readiness

- **Local build and public read paths:** ready for review.
- **Closed-beta launch:** **not ready**. The signed-in journey, migrations,
  admin moderation, production auth and hosting have not been exercised on a
  deployed origin.
- **Public launch:** **not ready** for the same reasons, plus no monitoring,
  backup drill or accessibility certification.

## Recommended next steps

1. Authorize and apply migrations `0005`–`0008` on a Neon branch; smoke-test
   explore, analytics, reporting and feedback there.
2. Set `ADMIN_EMAILS` (or grant a Clerk admin role), then review the feedback
   queue and reporting/moderation flow.
3. Deploy to Vercel with production env vars, production Clerk keys, webhook
   and allowed origins; run the full signed-in journey.
4. Attach the apex domain, then wildcard DNS/TLS before enabling
   `NEXT_PUBLIC_PROFILE_SUBDOMAINS`.
5. Run a manual keyboard/screen-reader pass, add uptime monitoring and perform
   one restore drill.

## Post-stabilization production pass (2026-12-08)

Migrations `0005`–`0008` were applied to production, the app was deployed to
<https://aurabio.app>, and the signed-in journey was exercised on that origin
using a Clerk `sign_in_token` for the owner account (the local environment holds
production Clerk keys locked to the apex domain).

### Issues found and fixed in this pass

| # | Issue | Impact | Fix |
| --- | --- | --- | --- |
| 1 | Admin pages queried data before the layout's `notFound()` | Signed-out requests still fetched admin data | `requireAdmin()` runs first on `/admin`, `/admin/feedback`, `/admin/reports`, `/admin/reserved` |
| 2 | Onboarding exported a non-function from a `"use server"` module | Production onboarding crashed with `A "use server" file can only export async functions` | State and types moved to `src/app/onboarding/state.ts` |
| 3 | Admin overview called `.slice()` on a non-string date | Admin overview crashed under the Neon HTTP driver | `isoDate()` normalizes dates in `admin-service.ts` |
| 4 | Publish errors were swallowed | A failed publish left the button saying “Publish” with no feedback | The profile page surfaces the action result |
| 5 | No way to refresh a published snapshot while staying live | Saved edits never reached the public page without unpublishing | Added unpublished-change detection (`hasUnpublishedChanges`) and a **Publish changes** action with an explicit notice |

### Verified on production

- Onboarding (3 steps) → dashboard with real stats and preview.
- First publication snapshot written; `/littlefault` 200, indexable, in Explore.
- Tracked visit recorded; analytics shows real day/referrer/device/country.
- Editor social link saved; after **Publish changes** it renders publicly and the
  click is recorded in `profile_link_clicks`.
- Settings notification preferences persisted.
- Admin overview, feedback queue (status transition persisted), reports and
  reserved names render for the allowlisted admin.
- Uploads: PNG avatar 201, WAV audio 201 and served back, fake `.mp3` rejected 415.
- Feedback API: 201 valid, 400 short, 201 honeypot (not stored), 403 cross-origin.
- `npm run typecheck` 0 · `npm run lint` 0 errors/16 warnings · `npm test` 54/54 ·
  `npm run build` success.

### Still outstanding

- Wildcard DNS/TLS and provider OAuth credentials (GitHub, Spotify, Twitch,
  YouTube, Discord) are unavailable.
- No screen-reader/Lighthouse pass, uptime monitoring, error reporting or restore
  drill.
- Signed-out `/admin` answers HTTP 200 with the 404 UI (streamed PPR shell) and no
  platform data; the status code is a known cosmetic discrepancy.
