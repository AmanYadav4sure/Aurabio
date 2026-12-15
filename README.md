# aurabio

aurabio is a customizable personal profile platform: one URL for your links,
media, music and identity. This milestone ships the public landing page, the
design system and the application shell. Accounts, profile editing, dashboards
and persistence are intentionally out of scope for now. 

## Stack

| Layer      | Choice                                                         |
| ---------- | -------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)                             |
| Language   | TypeScript (strict)                                            |
| UI         | React 19, Tailwind CSS 4, shadcn/ui (Base UI preset)           |
| Icons      | Lucide                                                         |
| Motion     | Motion, GSAP + ScrollTrigger, Lenis                            |
| 3D         | Three.js and React Three Fiber (lazy-loaded hero scene)        |
| Validation | Zod                                                            |

## Requirements

- Node.js 20.9 or newer
- npm 10 or newer

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app runs without a `.env.local` because the public variables have safe
development defaults. Creating one is still recommended so your local setup
matches the documented contract.

## Environment variables

Validation lives in `src/config/env.ts` and runs at import time. An invalid value
fails fast with a message naming the variable, instead of silently producing
broken canonical URLs.

| Variable                     | Required | Default                 | Used for                                       |
| ---------------------------- | -------- | ----------------------- | ---------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`        | No       | `http://localhost:3000` | Canonical URLs, Open Graph, sitemap and robots |
| `NEXT_PUBLIC_PROFILE_DOMAIN` | No       | `aurabio.app`            | Profile handle copy such as `aurabio.app/you`   |

Only `NEXT_PUBLIC_` values belong in this schema. Add future secrets to a
separate server-only module that imports `server-only`.

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new) (framework preset: **Next.js**).
3. Set the public environment variables in Project Settings → Environment Variables:
   - `NEXT_PUBLIC_APP_URL` (e.g. `https://aurabio.app`)
   - `NEXT_PUBLIC_PROFILE_DOMAIN` (e.g. `aurabio.app`)
4. Deploy (`npm run build` runs automatically).

## Scripts

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the development server    |
| `npm run build`     | Create a production build       |
| `npm start`         | Serve the production build      |
| `npm run lint`      | Run ESLint                      |
| `npm run typecheck` | Run TypeScript without emitting |

## Project structure

```
src/
├── app/                    # App Router routes, metadata files and boundaries
│   ├── create/             # Placeholder: profile editor (noindex)
│   ├── design/             # Design-system showcase (noindex)
│   ├── explore/            # Placeholder: public directory (noindex)
│   ├── login/              # Placeholder: accounts (noindex)
│   ├── error.tsx           # Segment-level error boundary
│   ├── global-error.tsx    # Root layout error boundary
│   ├── not-found.tsx       # Branded 404
│   ├── robots.ts           # Generated robots.txt
│   ├── sitemap.ts          # Generated sitemap.xml
│   ├── opengraph-image.tsx # Generated social image
│   └── page.tsx            # Landing page
├── components/
│   ├── design/             # Showcase sections for /design
│   ├── landing/            # Landing page sections and 3D hero
│   ├── layout/             # Header, mobile nav, footer, container
│   ├── motion/             # Lenis + GSAP scroll orchestration
│   ├── shared/             # Logo, coming-soon page, error states
│   └── ui/                 # shadcn/ui primitives (generated, owned locally)
├── config/
│   ├── env.ts              # Environment validation
│   ├── profiles.ts         # Fictional example profile data
│   └── site.ts             # Brand, navigation and SEO copy
└── lib/
    └── utils.ts            # cn() class merge helper
```

## Landing page

The home page is composed from `src/components/landing/*`:

1. Hero with an interactive 3D aura (React Three Fiber) and floating profile cards
2. Animated profile showcase (paused on hover, disabled under reduced motion)
3. Interactive profile preview (accent, music player, verified badge, copy link)
4. Features, customization, music/social and developer integration sections
5. How it works, public profile examples, FAQ and final CTA

Performance and resilience details:

- The 3D scene is dynamically imported after mount and only rendered when WebGL
  is available. A CSS aura renders during loading and as the fallback.
- The scene uses one low-poly mesh plus two thin rings, no particles, a device
  pixel ratio capped at 1.5 and no rotation under reduced motion.
- GSAP, ScrollTrigger and Lenis are imported inside a post-mount effect in
  `src/components/motion/motion-orchestrator.tsx`. The whole layer is skipped
  when the visitor prefers reduced motion.
- Scroll reveals use `data-reveal`, so content stays visible if JavaScript fails.
- Example content lives in `src/config/profiles.ts` and is fictional.

`/login`, `/create` and `/explore` are clearly marked placeholder routes. They
are `noindex`, explain that the feature is not implemented yet and link back to
the landing page. No authentication or backend calls exist in this milestone.

## Design system

The complete system is documented at [`/design`](http://localhost:3000/design),
which renders every token and component in context. The route is `noindex` and
is linked from the footer and placeholder pages.

- **Tokens** live in `src/app/globals.css`. The product is dark-only: semantic
  values sit on `:root`, with `.dark` marking the color scheme for native
  controls and shadcn's `dark:` variants. Components never hardcode colors —
  they use `background`, `surface`, `card`, `brand`, `info`, `highlight`,
  `success`, `warning` and `danger` tokens.
- **Typography** pairs Space Grotesk (display and headings) with Geist
  (interface) and Geist Mono (data), loaded through `next/font`. The scale
  exposes `text-display-2xl` through `text-caption` and `text-eyebrow`, each with
  its own line height and tracking.
- **Spacing and layout** use the `--spacing-section`, `--spacing-section-sm`,
  `--spacing-gutter`, `--container-page` and `--container-narrow` tokens.
- **Depth** comes from `glass`, `bg-aurora`, `bg-brand-gradient`, `bg-spectrum`,
  `text-gradient`, `bg-grid`, `shadow-glow` and `shadow-lift`.
- **Motion** is tokenized as `animate-fade-up`, `animate-fade-in`,
  `animate-scale-in`, `animate-shimmer`, `animate-equalizer` and
  `animate-marquee`. CSS motion is disabled under `prefers-reduced-motion`;
  Motion and GSAP interactions check the same preference.
- **Components** include buttons (8 variants), inputs, textareas, fields,
  cards (4 variants), dialogs, sheets, dropdown menus, tooltips, tabs,
  breadcrumbs, skeletons, empty states and Sonner toasts. Add more primitives
  with `npx shadcn@latest add <component>`; they land in `src/components/ui`
  and are yours to edit.
- **Accessibility** is part of the baseline: a skip link, semantic landmarks,
  visible focus rings, 44px touch targets, labelled icon buttons, connected
  field errors, an accessible FAQ accordion and decorative artwork marked
  `aria-hidden`.

Design-system conventions:

- Prefer semantic tokens over Tailwind palette colors in product UI.
- Use the `gradient` button for the single primary action in a view; use
  `outline` or `glass` for secondary actions.
- Reserve glass surfaces for overlays, the header and atmospheric panels.
- Import shared compositions (`EmptyState`, `ProfileCardSkeleton`) rather than
  rebuilding those states per page.

## Conventions

- Server Components are the default. Add `"use client"` only for interaction
  (landing hero/preview, mobile navigation, FAQ, error boundaries).
- Keep brand copy, navigation and SEO defaults in `src/config/site.ts`; update it
  there rather than scattering strings.
- Import through the `@/*` alias.
- Keep the App Router free of data fetching until a real data layer exists.

## SEO

The root layout sets `metadataBase`, a title template, description, Open Graph
and Twitter defaults, robots directives and canonical URLs. `opengraph-image.tsx`
and `twitter-image.tsx` generate a 1200×630 social card at build time, and
`robots.ts` / `sitemap.ts` are generated from `siteConfig.url`. Placeholder
routes are excluded from indexing.

## Deployment

```bash
npm run build
npm start
```

Set `NEXT_PUBLIC_APP_URL` to the public origin before building so canonical
URLs, the sitemap and social images are correct. The app is a standard Node.js
Next.js deployment and needs no external services yet.

## Roadmap

- Authentication and account management
- Profile editor, themes and custom domains
- Persistence layer and media storage
- Music and social integrations
- Public API, webhooks and embeds
