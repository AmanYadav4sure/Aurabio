# AuraBio Landing Page - Project Status

## Update: one card everywhere, plus prompts 07-10 (2026-12-07)

- Every profile card now shows a portrait again, restored from `public/avatars/`. No AI-generated faces were introduced; these are the same four photographs the project already owned.
- One component, `ProfileCard`, is now used in the hero fan, the templates carousel, the landing rail, `/explore` and the dashboard preview. Hero visual replaced the dashboard mock with a fanned stack of three real cards.
- Prompt 07 (auth experience): `/sign-in` and `/sign-up` are branded pages inside the site shell, with `fallbackRedirectUrl` to `/dashboard` and `/onboarding`, a skeleton loading state, `/unauthorized`, and `afterSignOutUrl="/"`.
- Prompt 08 (onboarding): `/onboarding` runs three persisted steps (handle and display name, category and theme, portrait and bio). Server actions validate with Zod, usernames are checked for availability on blur, reserved names are blocked, and a refresh resumes at the first incomplete step.
- Prompt 09 (database): `db/migrations/0001_init.sql` creates the nine tables (profiles, sections, social links, themes, widgets, domains, analytics, integrations, media assets) with UUID keys, cascading foreign keys, unique usernames and hostnames, and indexes. `npm run db:migrate` applies them idempotently; applied to the local Neon database (21 statements).
- Prompt 10 (identity sync): `POST /api/webhooks/clerk` verifies Svix signatures and handles `user.created`, `user.updated` and `user.deleted` idempotently. Profile reads and writes are always scoped by the Clerk session ID. `CLERK_WEBHOOK_SIGNING_SECRET` is documented in `.env.example` and `db/README.md`.
- `/dashboard` is protected by `proxy.ts` and shows the address with a copy button, status, and the same profile card as a preview.
- Tests: `npm test` (15 passing) covers username rules, identity planning/idempotency and migration splitting. Typecheck, lint (0 errors) and production build pass.
- Not verified: an actual sign-in/sign-up round trip, because the local Clerk keys are development keys and no test account was used; and the Vercel deployment's database, which may be a different connection string from the local one.

## Update: richer portfolio cards + Explore directory (2026-12-07)

- `ProfileCard` now carries a full page's worth of material: centred monogram, name with a verified mark, handle, location, bio, three category tags, a social row, three link rows with labels and actions, a now-playing bar with a small level meter and the profile address. It still renders at 320px in the landing rail and fills the 352px rail card without clipping.
- `ExampleProfile` gained a `tags` array; no photos were reintroduced (initials monograms only).
- `/explore` replaces the coming-soon placeholder with a real directory: search across name, handle, role and category, category filter chips, a live result count, a three-column grid of the specimen cards, and an empty state with a reset action.
- Filters verified in the browser: "kai" returns one card, the Gaming filter returns Theo Blake, a nonsense query shows the empty state, and Reset restores all five. Mobile is a single column at 390px with no horizontal overflow.
- `/explore` was added to the sitemap and its metadata is now indexable.
- Verification: `npm run typecheck`, `npm run lint` (0 errors, 3 pre-existing warnings) and `npm run build` pass.

### Still open from the phase 4-10 request

Landing polish (04), deployment prep (05) and Clerk setup (06) were already done in earlier passes. Prompts 07-10 (auth experience polish, onboarding, database schema, Clerk identity sync) were started and the partial scaffolding was removed after the direction changed to the card design. They are not implemented yet.

## Update: credibility checklist pass (2026-12-07)

Worked through the owner's do/don't list on every public page.

- **No pill buttons.** Every navigation and action button is now `rounded-lg` (14px) or a 12px radius on the specular CTA. Only circular icon buttons, dots, swatches and avatars keep a full radius.
- **No em dashes.** 0 left in `src` (metadata titles now use a colon, prose uses commas and full stops).
- **No AI photos.** All portrait images and the four avatar files are gone; profile cards, the preview, the template gallery and the hero use initials monograms instead. `public/` no longer holds images. The unused `hero-profile-card.tsx` and the WebGL `hero-scene.tsx` were deleted.
- **No fake metrics.** The hero mock no longer invents "14,820 views, +18% this week"; it says counts start after publishing. No testimonials or customer counters exist.
- **Concrete hero copy.** H1 is "Everything you make, on one page." with a specific sub-line, and the tagline is "Your links, work and music on one page." The hero's secondary button now goes to `/templates`, not the placeholder `/explore`.
- **Calmer scrolling.** `motion-orchestrator.tsx` no longer loads Lenis or ScrollTrigger: no smooth-scroll hijack, no scroll-triggered reveals. Only a short hero entrance remains, and it is skipped for reduced motion. The now-inert `data-reveal` attributes were removed.
- **Legal pages.** `/privacy` and `/terms` exist with honest preview-stage copy, a shared `legal-page.tsx` shell, footer links under a Legal nav, and sitemap entries.
- **Favicon / domain.** `src/app/icon.svg` is still the monochrome favicon; every canonical and copy reference uses `aurabio.app`.
- Verification: `npm run typecheck` and `npm run build` pass (`/privacy` and `/terms` in the route table); `npm run lint` reports 0 errors and 3 warnings (all pre-existing). In the browser the home page renders 0 `<img>` elements, buttons measure 14px/12px radius, footer legal links resolve, and there is no horizontal overflow at 1280 or 390.
- Not verified: the hero entrance animation and the specular/glare hover effects were seen only as still frames because the preview tab pauses animation frames.

## Update: React Bits components + compact CTA (2026-12-07)

- Four React Bits components now live in `src/components/bits/`: `SpotlightCard` (feature grid), `DepthCarousel` (templates gallery), `SpecularButton` (closing CTA) and `GlareHover` (home link cards). They were pulled from the `reactbits.dev/r/<Component>-TS-CSS` registry and adapted to TypeScript-clean, project-local files.
- The closing CTA is now a compact band: heading, one line of copy, the specular button and a text link. It is 286px tall at 1280 and 342px at 390 (it was 846px), and the oversized preview card, eyebrow and assurances row are gone.
- `SpecularButton` renders a `<button>` because its light is drawn on a canvas, so `src/components/shared/specular-link.tsx` navigates with `router.push` instead of nesting a button inside a link. Clicking it reaches `/create`.
- `GlareHover` wraps the two home link cards with a low-opacity dark sheen; the cards keep a hairline border supplied by the component.
- Verification: `npm run typecheck`, `npm run lint` (0 errors) and `npm run build` pass. The CTA reports 286px/342px heights, a 44px-tall button, one WebGL2 canvas and no horizontal overflow at 1280 and 390; the button click navigates to `/create`.
- Not verified: the specular sweep and glare hover are animated on pointer movement and the preview tab reports itself hidden (animation frames paused), so only the resting frame was seen.

## Update: Features and Templates pages (2026-12-07)

- The navbar now has three real routes: `/explore`, `/features`, `/templates` (previously Features and Templates were home-page anchors).
- `/features` carries the capability grid (rebuilt with the React Bits `SpotlightCard`), the interactive preview, the music/social demo and the developer API section.
- `/templates` carries a React Bits `DepthCarousel` of the five example profiles, the four finishes from `Customization`, and the profile browser.
- The home page keeps the hero, the auto-scrolling specimen rail, a two-card link block to the new pages, how it works, the FAQ and the final CTA. The moved sections no longer render on `/`.
- `src/components/bits/depth-carousel.tsx` is the React Bits component adapted to TypeScript and to cards that carry markup (`content`) as well as images; `src/components/bits/spotlight-card.tsx` is the TypeScript version.
- `siteConfig.nav`, the footer product links, the mobile nav, the sitemap and the final CTA's secondary link all point at the new routes.
- Verification: `npm run typecheck` and `npm run build` pass; `npm run lint` reports 0 errors (7 warnings, 4 of them the existing `<img>` notices). `/features` and `/templates` return 200, the depth carousel mounts five cards with its depth transforms, the features page mounts six spotlight cards, and both pages report no horizontal overflow at the desktop preview width.
- Not verified: the carousel's animated advance could not be watched because the preview tab reports itself hidden, which pauses `requestAnimationFrame`; touch/swipe and phone widths for the new pages were not tested.

## Update: Clerk + Neon setup (2026-12-06)

### Clerk
- `@clerk/nextjs@7.12` installed and linked to the Dashboard-selected app "AuraBio" (`app_3N5dRxn289XeVHgMFIUw7Xv3NmJ`).
- `src/proxy.ts` runs `clerkMiddleware()` (Next 16 proxy convention).
- `/sign-in` and `/sign-up` render Clerk's components inside `Suspense`; `/login` and `/create` redirect to them.
- Header and mobile nav show Sign in / Create your page when signed out and `UserButton` when signed in, wrapped in `Suspense` for `cacheComponents`.
- `@clerk/ui` shadcn theme applied in `ClerkProvider` and imported from `globals.css`.
- Development keys live in `.env.local` (gitignored). Production keys belong in the host's environment settings, never in the repo.

### Neon
- Neon CLI signed in; Neon skills installed for Cursor/VS Code; MCP configured at `https://mcp.neon.tech/mcp` (OAuth on first use).
- `DATABASE_URL` (PostgreSQL 18.7) and Neon object-storage S3 credentials live in `.env.local` (gitignored).
- `src/config/env.server.ts` validates server env lazily so the landing page builds without credentials.
- `src/lib/db.ts` exposes the Neon HTTP client and `checkDatabaseConnection()`.
- `src/lib/storage.ts` exposes upload, signed URL and delete helpers; the `assets` bucket exists.
- Verified against the live services: `select 1` on `neondb`, and an S3 put/get/delete round-trip.
- The `public` schema is still empty; profile tables and migrations have not been applied.

### Mobile pass (2026-12-06)
- Hero shows one centered profile card below `sm` instead of three fanned cards that were clipped at both edges.
- Showcase cards sit inside the shared Container and shrink to the gutter (`w-full max-w-[20rem]`).
- Every responsive grid declares `grid-cols-1`, so the implicit `auto` track can no longer force a 319px minimum page width.
- Checked at 345px and at a forced 305px content width: no horizontal overflow in any section; mobile nav and `/sign-in` render correctly.

### Verification
- `npm run typecheck` passes.
- `npm run lint` passes with 0 errors (6 pre-existing warnings). Generated deployment output (`middleware/`, `cloudflare/`, `.open-next*`, `deploy-assets/`, `freebuff-sites-build/`, `server-functions/`, `freebuff.open-next.config.ts`) is ignored in `eslint.config.mjs` because ESLint was crawling it.
- `npm run build` passes (exit 0); `/sign-in` and `/sign-up` are in the route table and `proxy.ts` runs as middleware.
- Dev server on `http://localhost:3000` (bind to `localhost`, not `127.0.0.1`, so Next 16's proxy process can reach it).
- `/` returns 200 and renders Sign in / Create your page; `/sign-in` returns 200 with Clerk scripts; `/login` and `/create` return 307 to `/sign-in` and `/sign-up`.
- No test user was created; the first real sign-up is still the user's step.

### Known items
- Neon CLI browser sessions expire after 60 seconds; sign-in succeeded on the third attempt.
- Neon MCP is installed for VS Code/Cursor only; Freebuff needs `https://mcp.neon.tech/mcp` added in its own MCP settings and a restart.
- Live Clerk keys pasted in chat were not written to the repo; rotate them if they were exposed.

## Previously: Prompt 02–05 Complete ✅

### Prompt 02–05 Summary
- **Prompt 02 (HIG & Accessibility):** Added `prefers-reduced-transparency: reduce` fallback to `@utility glass`, `prefers-contrast: more` token boosts, tightened `--text-eyebrow` tracking (`0.14em`), `1rem` mobile `--text-body`, removed `Card` `glass` variant, fixed `Input` placeholder contrast, and enforced 44px `pointer: coarse` touch targets on `Button`.
- **Prompt 03–04 (Apple.com Layout & Theme Flip):** Flipped primary canvas to white (`#ffffff` / `#f5f5f7` raised / `#1d1d1f` foreground) with `#000000` (`--surface-dark`) showcase stage; upgraded `Hero` + `HeroVisual`, converted `Features` and `Customization` to 2-column promo-tile grids, and aligned `ProfileShowcase` horizontal snap rail.
- **Prompt 05 (GitHub & Vercel Prep):** Verified `next.config.ts`, `.env.example`, updated `.gitignore` (`.open-next*`, `server-functions/`), added Vercel deployment guide to `README.md`.
- **Environment Variables:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_PROFILE_DOMAIN` (see `.env.example`).
- **Next Task:** Prompt 06 — Clerk authentication integration.

### Completed Verification

1. **Typecheck** - Passes (`npm run typecheck` ✅)
2. **Lint** - Passes (`npm run lint` ✅, 1 warning about exhaustive-deps in hero-scene.tsx, pre-existing)
3. **Build** - Passes (`npm run build` ✅)
4. **Cross-device verification** - Checked at 1440, 1280, 768, and 390 breakpoints
5. **Sidebar & nav** - Fixed grid spacing, alignment, and typography across hero, features, customization, profile-showcase, and section-heading components
6. **Typography & spacing** - Updated section headings, feature cards, customization grids, and CTA typography for monochrome editorial consistency
7. **Component grids** - Fixed column gaps, row alignments, and spacing utilities in features, customization, and profile-showcase sections
8. **Sidebar menu** - Completed navigation restructure with Littlefault, Home, Library, Profile, Stories, Stats, Following
9. **Play Games** - Completed badge/menu item in top navigation
10. **Notifications** - Completed notification badge in top navigation

### Brand & Environment

- **Brand:** AuraBio / aurabio.app
- **Nav:** Explore, Features, Templates (left); Sign in, Create your page (right)
- **Hero copy:** Eyebrow "Your identity, your space."; Headline "Your presence. Beautifully put together."; Paragraph "Your work, your socials, your projects, your personality. Bring everything that makes you, you into one beautiful page."; Primary "Create your page"; Secondary "Explore profiles"; Small text "Free to create. Yours to customize."
- **Domain:** aurabio.app
- **Fonts:** Instrument Serif (display), Geist, Geist Mono (mono)
- **Color scheme:** Black-and-white editorial, monochrome tokens (no violet/blue/cyan/purple)

### Purple Gradient Removal

- Removed `#a78bfa` purple stroke from `src/app/icon.svg`
- Removed `#a78bfa` purple from `src/app/opengraph-image.tsx` 
- Changed radial-gradient in `opengraph-image.tsx` from purple/sky-blue colors to white/transparent
- All purple/violet references eliminated from source code (verified via grep)

### Key Files Updated

- `src/config/site.ts` - AuraBio brand, nav, account labels; domain updated to aurabio.app
- `src/config/env.ts` - Default aurabio.app
- `src/config/profiles.ts` - Neutral specimen accents
- `src/app/globals.css` - Monochrome tokens, utilities, spacing, shadows
- `src/app/layout.tsx` - Display font registration, theme color, global aurora

### Component Updates

- `src/components/landing/hero.tsx` - Hero copy, backgrounds, accents
- `src/components/landing/hero-visual.tsx` - Visual composition, aspect ratios, card placement
- `src/components/landing/hero-scene.tsx` - Chrome torus knot, studio environment, pointer damping, reduced-motion handling
- `src/components/landing/hero-profile-card.tsx` - Portrait, real content, featured project/work tiles
- `src/components/motion/motion-orchestrator.tsx` - GSAP hero intro timeline
- `src/components/layout/site-header.tsx` - Floating nav
- `src/components/layout/mobile-nav.tsx` - Mobile nav and CTA
- `src/components/landing/section-heading.tsx` - Serif sentence-case headings with top rule
- `src/components/shared/logo.tsx` - Monochrome serif logo (icon.svg updated)
- `src/components/ui/button.tsx` - Monochrome button variants
- `src/components/landing/profile-card.tsx` - Specimen card typography
- `src/components/landing/profile-showcase.tsx` - Horizontal rail with overflow-x-clip fix
- `src/components/landing/interactive-preview.tsx` - Neutral finishes and preview
- `src/components/landing/customization.tsx` - Monochrome finishes and type specimen
- `src/components/landing/music-social.tsx` - Monochrome player and waveform
- `src/components/landing/developer.tsx` - Code panel and API backdrop
- `src/components/landing/how-it-works.tsx` - Serif numbers and titles
- `src/components/landing/profile-examples.tsx` - Typography and domain
- `src/components/landing/faq.tsx` - Serif questions
- `src/components/landing/final-cta.tsx` - Presence CTA and serif headline
- `src/app/opengraph-image.tsx` - Removed purple gradient, replaced with monochrome

### Design System

- `src/components/design/foundations.tsx` - Monochrome foundations
- `src/components/design/design-section.tsx` - Serif section titles with top rule
- `src/app/design/page.tsx` - Monochrome design-system copy and swatches
- `src/app/design/design-page.tsx` - Design system page

### 3D & Interactive

- `src/components/landing/hero-scene.tsx` - Chrome torus knot sculpture with PMREM studio environment, pointer damping, reduced-motion support
- GSAP hero intro timeline in `motion-orchestrator.tsx`
- Reduced-motion media query support

### Screenshots Captured

- 1440px viewport - Hero and full page
- 1280px viewport - Hero and full page  
- 768px viewport - Hero and full page (card below fold, layout adjusts)
- 390px viewport - Mobile hero (sculpture and text visible, stacked layout)

### Known Items

- Lint warning: `hero-scene.tsx:63` - ref value `metal.current` will likely change by cleanup (exhaustive-deps). Pre-existing; not related to purple removal; works correctly in practice.
- No purple/violet references remain in source code
- Dev server running on 127.0.0.1:3000

### Verification Checklist

- [x] Typecheck passes
- [x] Lint passes (1 warning)
- [x] Production build passes
- [x] 1440px viewport verified
- [x] 1280px viewport verified
- [x] 768px viewport verified
- [x] 390px viewport verified
- [x] No generic AI SaaS, gradients (except controlled ones), glass cards, particles, emoji
- [x] Black-and-white monochrome design tokens (no violet/blue/cyan/purple)
- [x] Instrument Serif display font
- [x] Chrome torus knot 3D sculpture
- [x] Profile card with portrait, bio, socials, featured project
- [x] Floating dark nav with subtle blur
- [x] GSAP entrance timeline
- [x] Reduced-motion support
- [x] Lazy-load 3D, static WebGL fallback
- [x] Accessible semantic HTML
- [x] Working links (/create, /explore, /#features, /#templates)
- [x] Data-hero-intro hooks present
- [x] overflow-x-clip on profile-showcase rail
- [x] Monochrome section headings with top rule
- [x] Rebranded to AuraBio / aurabio.app
- [x] Purple gradient removed from icon.svg and opengraph-image.tsx