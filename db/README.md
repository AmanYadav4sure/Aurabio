# Database

AuraBio stores account and profile data in Neon Postgres. Clerk is the only
authentication authority; the database never stores passwords.

## Setup

1. Create a Neon project and copy its pooled connection string.
2. Put it in `.env.local` as `DATABASE_URL` (server-only, never `NEXT_PUBLIC_`).
3. Apply the migrations:

   ```bash
   npm run db:migrate          # apply pending migrations
   npm run db:migrate -- --dry # print the SQL without connecting
   ```

Applied files are recorded in `schema_migrations`, so re-running is safe.

## Tables

| Table              | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| `profiles`         | One row per Clerk user, plus the public username and bio.   |
| `profile_sections` | Ordered text or gallery blocks on the page.                 |
| `social_links`     | One row per platform and link, unique per profile.          |
| `profile_themes`   | One theme per profile (preset, accent, font).               |
| `profile_widgets`  | Optional page widgets with a JSON config.                   |
| `profile_domains`  | Custom hostnames, unique across the whole platform.         |
| `profile_analytics`| Daily view counts, unique per profile and day.              |
| `integrations`     | Connected providers (Spotify, GitHub, Discord, ...).        |
| `media_assets`     | Uploaded files, keyed by their object storage path.         |

Every table uses a UUID primary key, hangs off `profiles.id` with
`on delete cascade`, and carries `created_at` / `updated_at`.

`profiles.clerk_user_id` is unique, and `lower(username)` is unique so two
people can never claim the same handle in different case. Usernames are also
constrained to `^[a-z][a-z0-9_-]{2,19}$` in the database.

## Access rules

- The connection string is read through `src/config/env.server.ts` and used only
  from `src/lib/db.ts`, which imports `server-only`.
- Every query that changes a profile is scoped by `clerk_user_id` taken from the
  Clerk session, never by an ID supplied by the browser.
- There is no browser-side database client, so no row is reachable without the
  server passing an ownership check first.

## Clerk identity sync

`POST /api/webhooks/clerk` verifies the Svix signature with
`verifyWebhook()` and then:

| Event           | Effect                                                       |
| --------------- | ------------------------------------------------------------ |
| `user.created`  | Inserts the profile row (`on conflict do nothing`, so retries are safe). |
| `user.updated`  | Copies the name/avatar only until onboarding is complete.    |
| `user.deleted`  | Deletes the profile; every related row goes with it.         |

Configure the endpoint in the Clerk dashboard with the events above and set
`CLERK_WEBHOOK_SIGNING_SECRET` (from the endpoint's signing secret) in the
deployment environment. Without it the route answers `400` and nothing is
synced.

## Migrations

Add a new file such as `0002_add_widget_presets.sql`; files are applied in
filename order inside their own recorded run. Keep statements idempotent
(`if not exists`, guarded `alter table`) so an interrupted run can be repeated.
