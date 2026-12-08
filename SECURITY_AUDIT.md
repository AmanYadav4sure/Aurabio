# Security audit — prompts 31–39

Date: 2026-12-08
Scope: Next.js 16 application, Clerk auth, Neon Postgres, S3 uploads, custom
domain routing, public profile APIs, admin/moderation surfaces.

This report lists what was checked, what was changed, and what remains a known
limitation. A passing build is not used as evidence of security.

## Verified controls

| Area | Finding |
| --- | --- |
| Authentication | Every dashboard route resolves the profile from the Clerk session (`requireUserId` / `getSessionProfile`); no client-supplied user or profile ID is trusted. |
| Server actions | Profile, domain, integration, settings and admin actions all check the session, and admin actions additionally call `requireAdmin` server-side. |
| Admin authorization | `/admin` verifies a Clerk `publicMetadata.role === "admin"` or an `ADMIN_EMAILS` allowlist entry in the layout and in every action. Unauthorized visitors receive a 404, not a hidden button. |
| Ownership | Profile writes, domains, integrations and uploads are scoped by `clerk_user_id` or the session-derived profile row. Report review requires an admin. |
| SQL injection | All queries use parameter binding. Dynamic fragments are limited to fixed column/order strings and generated `$n` placeholders. |
| XSS | Profile content is normalized and rendered as React text/attributes; no raw HTML is accepted. Image and social URLs pass through `sanitizeImageUrl`/document sanitizers. |
| Uploads | Type allowlist (PNG/JPEG/WebP/GIF), 4 MB limit, per-user limit, magic-byte verification added (`src/lib/image-validation.ts`), random storage keys and a strict media proxy key pattern. |
| CSRF | State-changing JSON routes now call `assertSameOrigin` (`document`, `publish`, `uploads`); reports and analytics beacons verify origin/fetch metadata. Server actions rely on Next.js origin checks. |
| Rate limiting | Uploads, autosave, publishing, reports, domain changes, GitHub feed and analytics beacons are rate limited. |
| Host headers | `normalizeHostname` strips ports/trailing dots; platform hosts, IPs and spoofed hosts are rejected. Custom-domain routing resolves only verified rows and only at `/`. |
| Domain takeover | Hostnames are unique per lowercased name, normalized before storage, and verification requires an exact DNS TXT token match. Platform subdomains and IPs are refused. |
| Open redirects | Sign-in redirects are handled by Clerk; no app-controlled redirect target is read from a query string. |
| SSRF | Server-side network calls are limited to GitHub's fixed API host and DNS-over-HTTPS to Cloudflare; user input is validated and URL-encoded. |
| Webhooks | Clerk webhooks use `verifyWebhook` and reject invalid signatures before any database write. |
| Secrets | Only `NEXT_PUBLIC_*` values reach the client bundle. Storage and database credentials stay in `env.server.ts`; logging avoids bodies and tokens. |
| Public data | Suspended profiles are filtered from public pages, Explore, leaderboard, QR codes and the analytics endpoint. Drafts never pass the publish gate. |
| Account deletion | Requires an exact confirmation phrase, deletes storage objects and the profile row (cascading related tables), then deletes the Clerk account. Partial failures are reported, not hidden. |

## Fixes applied in this phase

1. **Custom-domain resolver** (`src/app/domain/[host]/page.tsx`, `proxy.ts`) only
   renders verified domains for published, visible, active profiles, and never
   rewrites an IP, platform host, localhost or nested path.
2. **Domain verification** (`domain-service.ts`) validates hostnames against a
   specific pattern, rejects platform names/IPs, normalizes case/ports, uses a
   unique index against duplicate claims and verifies an exact TXT token over
   DNS-over-HTTPS.
3. **Origin enforcement** added to JSON mutation routes via
   `assertSameOrigin`.
4. **Image magic bytes** now verified in addition to MIME type and size.
5. **Moderation gating** added to profile pages, Explore, leaderboard, QR and
   analytics; suspended accounts cannot be publicly rendered.
6. **Admin authorization and audit logging**: every suspension, restore,
   content removal and report resolution is recorded in `admin_actions` and
   `moderation_events`.
7. **DB-reserved usernames** are enforced in availability checks and claims.
8. **Security headers** (`X-Content-Type-Options`, `X-Frame-Options`,
   `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`) added
   globally in `next.config.ts`.
9. **GitHub feed rate limit** added to stop a public endpoint burning the
   deployment's API quota.

## Known limitations / follow-ups

- **Rate limiting is per-instance in memory.** A multi-instance deployment
  should move it to a shared store.
- **No Content-Security-Policy yet.** Next.js inline bootstrap scripts and the
  current styling pipeline need a nonce/hash-based policy; shipping a broken
  CSP would be worse than none. Recommended before a public launch.
- **Custom-domain TLS cannot be observed by this app.** Verification proves
  ownership only; the hosting provider must register the hostname and issue
  certificates. The UI says so and never claims HTTPS is live.
- **Admin allowlist is empty by default**, so `/admin` is disabled until
  `ADMIN_EMAILS` or a Clerk admin role is configured. This is deliberate.
- **Domain DNS checks require outbound HTTPS** to `cloudflare-dns.com`.
- **No penetration test or third-party review** was performed. Auth/session
  flows, two-account isolation and real DNS verification could not be exercised
  without Clerk credentials, an admin account and a controlled domain.
- **Webhook deletion and user-initiated deletion** are both present; the Clerk
  webhook secret must be configured for the former to work.

## How this was verified

- `npm run typecheck`, `npm run lint` (0 errors), `npm test` and
  `npm run build` pass.
- `/explore`, `/leaderboard`, `/pricing` return 200 from the running dev server;
  `/admin` returns 404 with the allowlist unset; `/dashboard/settings` redirects
  signed-out visitors.
- These checks prove routing and compilation, not end-to-end authorization.
  Signed-in flows, admin actions, uploads against S3, DNS verification and
  custom-domain TLS were **not** executed in this environment.

## Beta feedback surface (prompt 49)

- `POST /api/feedback` is same-origin checked, rate-limited (5/hour per Clerk
  user or client address) and capped at 10–2000 characters. Authentication is
  optional so a tester can report a sign-in failure; a signed-in report links
  `clerk_user_id` and the owned profile server-side.
- Only category, message, local page path and the account/profile link are
  stored. No email, IP, user agent or free-form contact field is collected. A
  hidden honeypot accepts and discards bot submissions without revealing the
  trap.
- Reads and status changes are limited to `/admin/feedback`, which requires the
  admin allowlist or Clerk admin role; every status change is written to
  `admin_actions`. The queue is unreachable until migrations `0007`/`0008` and
  an admin identity exist.
- Cross-origin and invalid submissions were checked locally (403 and 400);
  valid submissions return 503 with a clear message until `0008` is applied.
  The authenticated write path was not exercised without a test account.
