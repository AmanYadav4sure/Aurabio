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