# Testing guide (prompt 43)

## Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # node --test tests/*.test.mjs
npm run build       # next build (production)
```

The suite uses Node's built-in test runner and TypeScript type stripping; it
needs no extra runtime or browser downloads. Tests never touch the configured
database, storage bucket or Clerk account.

## What is covered

| Area | File | Examples |
| --- | --- | --- |
| Usernames / reserved names | `tests/username.test.mjs` | normalisation, length, characters, reserved handles |
| Identity sync | `tests/identity-core.test.mjs` | Clerk name/avatar precedence, idempotent updates |
| Profile document | `tests/profile-document.test.mjs` | safe defaults, unsafe values dropped, ordering, palette |
| Editor state | `tests/editor-state.test.mjs` | undo/redo, capped history, dirty/save transitions |
| Media uploads | `tests/image-validation.test.mjs` | PNG/JPEG/GIF/WebP signatures, truncated/mismatched files |
| Hostnames | `tests/host.test.mjs` | normalisation, platform/IP rejection, subdomain spoofing |
| Analytics | `tests/analytics.test.mjs` | bot detection, coarse device/referrer/country buckets |
| Migrations | `tests/migrations.test.mjs` | statement splitting, required tables, cascade deletes |
| Profile features | `tests/profile-features.test.mjs` | background kinds, widget sanitisation |
| SEO | `tests/seo.test.mjs` | absolute asset URLs, ProfilePage JSON-LD, escaping |
| Beta feedback | `tests/seo.test.mjs` | category/message/path validation, honeypot |

`npm test` currently runs **50 tests, 0 failures**.

## Manual checks performed this round

- `POST /api/feedback` with a same-origin request: valid report reaches the
  database layer (503 with a clear message until migration `0008` is applied),
  short message → 400, honeypot → 201 without a write.
- Cross-origin feedback POST → 403.
- `robots.txt` disallows dashboard/admin/onboarding/auth/API/feedback;
  `sitemap.xml` lists static routes plus the published `zz-verify-01` profile.
- Published profile returns canonical URL, absolute OG image and one JSON-LD
  `ProfilePage` block; unknown handle returns 404.

## Gaps and how to close them

1. **Authenticated end-to-end flows** (sign-in → onboarding → editor → publish →
   dashboard → settings/delete) need a Clerk test account. No credentials are
   available in this environment, so these were not executed.
2. **Admin/moderation** needs migration `0007` and `ADMIN_EMAILS` (or a Clerk
   admin role); until then `/admin` intentionally returns 404.
3. **Browser automation** (Playwright) is not installed. Adding it would bring a
   large browser dependency; only do this with approval.
4. **Production data**: never run destructive tests against it. Use a Neon
   branch or a local database with migrations `0001`–`0008` applied.

## Adding tests

Put pure logic in an import-free module (for example `src/lib/seo.ts`,
`src/lib/feedback.ts`) so it can be imported by `node:test` without server-only
or Next.js dependencies. Avoid asserting on network calls; mock at the module
boundary if a service must be covered.
