# Production deployment, domains and recovery (prompts 44–47)

This document is the production runbook. **Status on 2026-12-08:** migrations
`0001`–`0009` are applied to the production Neon database, and the app is
deployed to the existing Vercel project `aurabio` (team `tentorproduction`),
serving <https://aurabio.app>. Prompt 47 (wildcard subdomains) remains blocked on
DNS access and is the only part of prompts 44–47 that was not executed.

## 1. Environment

| Variable | Scope | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | public | Canonical origin, for example `https://aurabio.app`. Used by canonical URLs, OG, robots and sitemap. |
| `NEXT_PUBLIC_PROFILE_DOMAIN` | public | Apex used for handles, for example `aurabio.app`. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | public | Production Clerk instance. |
| `CLERK_SECRET_KEY` | server | Never exposed to the browser. |
| `CLERK_WEBHOOK_SIGNING_SECRET` | server | Verifies `/api/webhooks/clerk`. |
| `DATABASE_URL` | server | Neon pooled connection string for the target environment. |
| `AWS_ENDPOINT_URL_S3` | server | Neon object storage endpoint. |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | server | Storage credentials. |
| `AWS_REGION` | server | Match the bucket. |
| `S3_BUCKET` | server | Asset bucket. |
| `GITHUB_TOKEN` | server, optional | Raises the public GitHub API limit for the widget. |
| `ADMIN_EMAILS` | server, optional | Comma-separated admin allowlist; alternatively set Clerk `publicMetadata.role = "admin"`. |
| `NEXT_PUBLIC_PROFILE_SUBDOMAINS` | public | Keep `false` until wildcard DNS and TLS work. |

Use separate Clerk instances, databases and buckets for preview and production.
Do not commit `.env`, `.env.local` or credentials. `.env.example` documents the
names only.

## 2. Database migrations

Migrations are additive and forward-only, in order:

```
0001 … 0004  base identity, editor, themes, media, analytics
0005_public_publishing.sql      published profile snapshots
0006_community_analytics.sql    discovery, traffic, link clicks, reports
0007_admin_and_settings.sql     admin log, moderation, reserved names, prefs
0008_beta_feedback.sql          beta_feedback, product_events
0009_saved_templates.sql         private saved designs and template activity
```

Run `npm run db:migrate` against a **verified target** `DATABASE_URL`. The
runner records versions in `schema_migrations` and skips applied files. Take a
backup or Neon branch first; migration `0009` was applied to the configured
production Neon branch on 2026-12-08.

Current state: `0001`–`0009` are applied to the production Neon database and
recorded in `schema_migrations`. Publishing, explore, analytics, moderation,
admin, settings and beta feedback all read and write these tables in production.

## 3. Vercel deployment (prompt 45 — done)

1. Import the repository into Vercel as a Next.js project; framework preset
   Next.js, build `npm run build`, install `npm install`.
2. Add the production variables above in **Project → Settings → Environment
   Variables** (Production and Preview separately). Do not paste secrets into
   the repository.
3. Point `DATABASE_URL` at the intended Neon branch and run migrations once.
4. Configure Clerk production keys and add the production callback/origin.
5. Deploy, then verify the checks in section 7.

**Done:** production is <https://aurabio.app> (deployment
`https://aurabio-jy26ac974-tentorproduction.vercel.app` as of the last release).
Preview deployment `https://aurabio-89peudav0-tentorproduction.vercel.app` uses
Vercel Deployment Protection. Server variables for Neon and S3 are set for both
Preview and Production; `ADMIN_EMAILS` is set to the owner address. The
repository needs no `vercel.json`.

## 4. Root domain (prompt 46 — done)

1. Add `aurabio.app` in Vercel → Domains and apply the exact DNS records Vercel
   displays (apex `A`/`ALIAS`, `www` `CNAME`). Do not copy record values from
   memory; use the dashboard values for the project.
2. Set `NEXT_PUBLIC_APP_URL=https://aurabio.app` and redeploy.
3. Add the domain to Clerk allowed origins/callbacks and to the Clerk webhook
   endpoint URL.
4. Verify HTTPS, `www` → apex redirect, canonical tags, `/robots.txt` and
   `/sitemap.xml` use the apex.

**Done:** `aurabio.app` is attached to the Vercel project and serves HTTPS; the
Clerk production instance is configured for that origin. `NEXT_PUBLIC_APP_URL`
and `NEXT_PUBLIC_PROFILE_DOMAIN` point at the apex.

## 5. Wildcard profile subdomains (prompt 47 — blocked)

1. Add `*.aurabio.app` in Vercel → Domains and create the wildcard DNS record
   Vercel shows (`*` CNAME to the Vercel target). Wildcard TLS must be issued.
2. Set `NEXT_PUBLIC_PROFILE_SUBDOMAINS=true` and redeploy so
   `profileUrl()` emits `https://handle.aurabio.app` and `proxy.ts` rewrites
   valid single-label hosts to `/{handle}`.
3. Keep the apex/path URLs working as redirects or aliases for shared links.
4. Test: valid handle subdomain renders the published profile, unknown handle
   404s, reserved/platform labels do not rewrite, and an unpublished profile is
   not reachable.

**Blocker:** no wildcard DNS/TLS control. Leave the flag `false`; path-based
URLs are the canonical form today.

## 6. Clerk, storage and admin

- Clerk: production publishable/secret keys, allowed origins, webhook to
  `https://<domain>/api/webhooks/clerk` with the signing secret, and
  `publicMetadata.role = "admin"` for staff (or set `ADMIN_EMAILS`).
- Storage: bucket exists, credentials are scoped to it, and the bucket allows
  the upload path used by `/api/uploads`. Media is served through
  `/api/media/[...key]`, not public bucket URLs.
- Admin: `/admin` returns 404 without an authorized identity; this is expected,
  not a deployment failure.

## 7. Post-deploy verification

- `GET /` 200, no console errors, HTTPS and security headers present.
- `GET /robots.txt` disallows private areas and names the sitemap.
- `GET /sitemap.xml` includes static routes and published profile URLs.
- A published profile has a self-referencing canonical, absolute OG image and
  one `ProfilePage` JSON-LD block; an unknown handle is HTTP 200 with a 404 page
  and `noindex` (soft 404).
- Sign-up → onboarding → editor → publish → public page → sign-out on the real
  production Clerk instance (needs a test account).
- Upload avatar/banner, verify the image renders through `/api/media`.
- Add a domain, confirm the TXT challenge and CNAME instructions are shown.
- Submit `/feedback` after migration `0008`, then resolve it in `/admin/feedback`.
- Confirm cross-origin POSTs to `/api/feedback`, `/api/profile/track` and
  `/api/profile/report` return 403.

## 8. Backup and recovery

- **Neon:** enable the plan's point-in-time restore/backup retention; record the
  retention window. For a logical backup, use `pg_dump` against a read replica
  or branch — do not run it against production during peak traffic. A restore
  drill should create a Neon branch from a timestamp, apply no new writes, and
  verify row counts for `profiles`, `profile_publications`, `profile_domains`
  and `beta_feedback`.
- **Object storage:** enable bucket versioning/lifecycle if the provider
  supports it. Media rows reference keys; deleting a key without deleting the
  row produces a broken image, so restore the object first.
- **Clerk:** user identities live in Clerk. Export users before a destructive
  account operation and keep the Clerk backup/export procedure documented.
- **Recovery order:** database branch/restore → storage objects → deploy the
  matching build → Clerk keys/webhook → verify auth and public pages.
- Migrations `0005`–`0008` were executed against production on 2026-12-08; no
  backup or restore drill was performed.

## 9. Monitoring and rollback

- Vercel runtime logs and deployment logs are the first stop; application
  errors are logged as structured JSON by `logEvent`/`logError`.
- Neon dashboard: connections, CPU, storage and slow queries. Watch for pool
  exhaustion after deploys.
- Add an external uptime check on `/` and a signed-out `/api/feedback` POST
  (expect 400, proving the function is reachable).
- Roll back application code with Vercel's instant rollback to the previous
  deployment. Migrations are additive; do not drop columns/tables during an
  incident. If a migration must be undone, restore a Neon branch instead of
  writing ad-hoc SQL.
- Rotate a leaked key in the host's environment settings, redeploy, and revoke
  it at the provider. Never rotate by committing a value.
