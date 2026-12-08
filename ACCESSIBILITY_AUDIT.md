# Accessibility and responsive audit (prompt 41)

Date: 2026-12-08 · Target: local production-mode UI at `http://127.0.0.1:3000`
· Standard: WCAG 2.2 AA where practical.

## Method

- DOM audit in the running Chromium preview at **390 px, 768 px and 1280 px**:
  unnamed links/buttons, images without `alt`, inputs without a label,
  heading count and page language, horizontal overflow.
- Source review of the skip link, focus styles, reduced-motion rules, form
  controls, dialog/menu primitives and the dashboard/public navigation.
- Pages checked: `/`, `/explore`, `/zz-verify-01` (published profile) and
  `/feedback`. Signed-in surfaces (`/dashboard`, `/admin`) were reviewed in
  source only; no test account is available.

## Results

| Page | Unnamed controls | Images without alt | Unlabelled inputs | H1 | Overflow |
| --- | --- | --- | --- | --- | --- |
| `/` | 0 | 0 | 0 | 1 | none at 390 and 1280 |
| `/explore` | 0 | 0 | 0 | 1 | none at 390 |
| `/zz-verify-01` | 0 | 0 | 0 | 1 | none at 390 |
| `/feedback` | 0 | 0 | 0 | 1 | none at 390 and 768 |

`<html lang="en">` is set in the root layout. The landing page heading order is
H1 → H2 → H3 with no skipped levels.

Responsive navigation:

- At 768 px the header shows only the logo and the labelled mobile-menu button;
  desktop links and account actions are correctly hidden.
- At 1280 px the full navigation and account actions are visible with no menu
  button.
- `/dashboard` previously had a desktop-only sidebar; a labelled
  `<details>` menu now exposes the same navigation below `lg` in
  `src/components/dashboard/dashboard-mobile-nav.tsx`.

## Fixes made

1. **Tablet header overflow** (768 px): desktop navigation and actions moved to
   `lg`; the mobile trigger is `lg:hidden`.
2. **Dashboard mobile navigation**: added the collapsible menu above the panel
   grid so every section is reachable without a sidebar.
3. **Broken error actions**: route and global error boundaries read a non-
   existent `retry` prop, so their buttons did nothing. They now call Next's
   `reset`.
4. **Feedback form**: every field has a visible `<label>`; the honeypot is
   hidden from assistive technology and tab order; the result is announced with
   `role="status"`/`role="alert"`.

Existing safeguards confirmed:

- Skip-to-content link is the first focusable element and becomes visible on
  focus.
- Icon-only controls (music player, share, mobile menu) have `aria-label`s.
- `prefers-reduced-motion` disables global animations and transitions, profile
  backgrounds/particles/tilt, and is checked in the GSAP/pointer-effect code.
- Dialogs and menus come from Base UI primitives with focus management and
  Escape handling.

## Limitations

- Keyboard traversal could not be driven reliably through the automation bridge
  (Tab did not move focus from the document body), so tab order is verified by
  source and semantics rather than a recorded keyboard run.
- No screen-reader session (NVDA/VoiceOver) was run.
- No axe-core/Lighthouse CLI is installed, so no automated WCAG score or contrast
  measurement is claimed. Colour tokens were not re-measured.
- Signed-in dashboard/admin pages were not rendered in this audit; they require
  a Clerk test account.

**Status:** no known WCAG 2.2 AA failures from the automated DOM checks or source
review, but this is not a certification. A manual screen-reader and keyboard
pass is still required before a public launch.
