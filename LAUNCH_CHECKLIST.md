# Launch audit and checklist (prompts 45–50, re-run after deployment)

Date: 2026-12-08 · Verdict: **closed beta is live and the core journey is
verified on production**; public launch still needs DNS/OAuth credentials and a
manual accessibility pass.

Production: <https://aurabio.app> (Vercel project `aurabio`, team
`tentorproduction`) · Example live profile: <https://aurabio.app/littlefault>.
Preview deployment: `https://aurabio-89peudav0-tentorproduction.vercel.app`
(behind Vercel Deployment Protection).

## Product and UX

- [x] Landing, pricing, features, templates, explore, leaderboard, feedback and
      legal pages render on production.
- [x] Signed-in round trip on the deployed origin: onboarding steps 1–3 →
      `/dashboard` (verified by signing in as the owner with a Clerk
      `sign_in_token`, which is documented below as the verification mechanism).
- [x] Dashboard shows real handle, views, link and widget counts, activity and
      preview.
- [x] Publishing writes a `profile_publications` snapshot; `/littlefault`
      returns 200 with the real name and bio, no `noindex`, and appears in
      `/explore`.
- [x] Editing after publishing is detected: the profile page offers
      **Publish changes** and states that the live page still shows the last
      published version.
- [x] Editor saves a social link; after **Publish changes** the public page
      renders it and clicking it records a `profile_link_clicks` row.
- [x] Analytics reflects real traffic (today/7/30/all-time, referrer, device,
      country) from a tracked visit.
- [x] Settings notification preferences save to `profiles.notification_prefs`.
- [x] Admin overview, feedback queue, reports and reserved names render for an
      allowlisted admin; a feedback item moved `new → reviewing` in the
      database and the list refreshed.
- [x] Upload pipeline on production: 1×1 PNG avatar → 201, 8 kHz WAV audio →
      201 and served back as `audio/wav` (844 bytes); a text file named `.mp3`
      → 415 `invalid_media_data`.
- [x] Signed-out `/admin*` shows the 404 UI with no platform data.
- [ ] Screen-reader pass and Lighthouse/axe score — **not run**.

## Data and migrations

- [x] Migrations `0001`–`0008` applied to the production Neon database and
      recorded in `schema_migrations`.
- [x] Tables verified: `profile_publications`, `profile_traffic`,
      `profile_link_clicks`, `profile_reports`, `reserved_usernames`,
      `admin_actions`, `moderation_events`, `beta_feedback`, `product_events`.
- [x] First real publication snapshot created for the owner profile.
- [ ] Backup/restore drill — documented in `DEPLOYMENT.md`, not run.

## Security

- [x] Same-origin checks on feedback, tracking and feedback/report mutations;
      cross-origin feedback POST → 403 on production.
- [x] Uploads validate MIME, size and magic bytes; fake audio rejected.
- [x] Admin pages call `requireAdmin()` before their queries (fixed this round:
      previously data was fetched before the layout 404).
- [x] Secrets stay server-side; `.env.local` is untracked and `.env.example`
      holds names only.
- [x] Signed-out admin and dashboard routes expose no data.
- [ ] Rate-limit behaviour under load — only individual requests exercised.
- [ ] Production Clerk webhook delivery — no webhook events triggered.

## Accessibility and SEO

- [x] Canonical URLs, sitemap and hardened robots on production.
- [x] Published profile emits `ProfilePage`/`Person` JSON-LD and is indexable;
      missing/unpublished profiles render a 404 page with `noindex`.
      Unknown handles return HTTP 200 (soft 404) — documented as a limitation.
- [ ] Manual screen-reader/keyboard certification and Lighthouse — not run.
      No accessibility score is claimed.

## Operations

- [x] Vercel production deployment (prompt 45) — live at `aurabio.app`.
- [x] Apex HTTPS (prompt 46) — domain already attached to the Vercel project;
      `http://aurabio.app` redirects to HTTPS.
- [ ] Wildcard subdomains (prompt 47) — **blocked**: no registrar/DNS control.
      `NEXT_PUBLIC_PROFILE_SUBDOMAINS` stays `false`; path URLs are canonical.
- [ ] Uptime/error monitoring and alerting — documented only.
- [x] Rollback procedure documented (Vercel instant rollback; additive
      migrations).
- [x] Status docs updated with deploy URLs and verified features.

## Known limitations to disclose

- Preview deployments require Vercel Deployment Protection, and the production
  Clerk instance only accepts `aurabio.app` origins, so auth cannot be exercised
  on preview URLs.
- Signed-out `/admin` returns HTTP 200 with the 404 UI because the response is a
  streamed PPR shell; it contains no platform data (verified).
- GitHub OAuth (private contributions) and Spotify/Twitch/YouTube/Discord
  connections need provider credentials; only the public GitHub username flow
  works.
- One beta-feedback list render after a status change showed the previous row
  set for a few seconds; a reload showed the committed state and a second
  transition updated the list immediately. Treated as a transient read, not
  reproduced since.
- No third-party error reporting; server errors are structured logs only.
- Seed/test rows remain in the production database: `zz-verify-01` and two test
  accounts. They are not marketing content.

## Minimum bar before a public launch

1. Attach `*.aurabio.app` (wildcard DNS + TLS) before enabling subdomains.
2. Register the GitHub OAuth app (and any other provider credentials) if those
   integrations are to be offered.
3. Run a keyboard + screen-reader pass and one Lighthouse run.
4. Add uptime monitoring and perform a Neon restore drill.
5. Remove or rename the seed/test profiles.
