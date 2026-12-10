# AuraBio design and engineering audit

Audit started from commit `61a4216`. Browser checks used a local production build.

## Coverage

- Public browser sweep covered Home, Explore, Features, Templates, the shared-template error state, Pricing, Comparison, Leaderboard, sign-in, sign-up, Design System, Feedback, Privacy, Terms, Unauthorized, a missing profile and `/littlefault`.
- The sweep checked 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px for page overflow. Screenshots were captured at 375, 768 and 1440 px. Mobile axe checks found two contrast violations on Design System at baseline. The completed sweep found zero automated violations and zero cases of page overflow.
- Interaction tests exercised the skip link, FAQ keyboard controls, Home carousel, reduced motion, all 14 footer destinations, Features preview and audio, all 12 template dialogs on mobile and desktop, dialog focus restoration, the five example tabs, template link intent, shared-template download, Explore sorting and category filtering, admin access denial, and missing profile and custom domain states.
- Signed-out onboarding and dashboard routes redirected to sign-in. The user authenticated in Chrome and the editor title appeared. Browser controls could not inspect the authenticated window. Editor saves, publishing, template application, account settings, uploads and admin actions remain unverified end to end.

## Findings and changes

- Shared controls now use clearer error recovery, stronger dashboard field focus and announced field help. The Design System uses a darker destructive token and readable sample labels.
- Public profiles use a fallback surface from their palette. Solid colors and static gradients paint directly on the renderer surface. Music controls inherit profile foreground colors instead of assuming a dark background. The sampled Paper profile rendered with a readable background and retained the banner above its avatar.
- Comparison keeps all eight platform entries and their links. It omits unsourced audience figures and editorial scores. Features uses real preview controls and describes what settings actually do. Home sample cards use static labels and a track icon for illustrative content.
- The glass visual remains on the page where it introduces AuraBio. Secondary CTA and Features artwork use static CSS. Mobile Home reduces compositing work, Home preview avatar images use small WebP files, and the carousel loads the spring library on its first animated interaction. Hero WebGL pauses when the page is hidden. The stylesheet scans application sources, and Clerk UI prefetch is disabled.
- Dashboard presentation uses simpler surfaces and real status information. Unused visual components were removed. No database migration, pricing integration, or change to profile data was required.

## Owner decisions and limits

Pricing describes the Pro offer as planned. Price, limits and entitlements need approval before checkout is added. Comparison needs attributable sources and a collection date before quantitative rankings can return. This audit used a local development Clerk instance. Production OAuth and real-user performance were outside the verified results. Automated checks do not establish WCAG conformance across all user-selected themes or assistive technologies.

Run `git diff --stat` for the complete file list. Browser evidence is in `.local/audit`.

## Internal design review

Ratings are editorial judgments on a 0–10 scale. An 8 indicates that the main use case works with a material limitation or coverage gap. A 9 indicates no material issue found in the checks performed. A dash marks an area without enough evidence to score. Performance is tracked separately below.

| Page | Originality | Type | Layout | Spacing | Color | Components | Copy | Interaction | Responsive | Accessibility | Maintainability | Function | Brand |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 8 | 9 | 9 |
| Explore | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | 8 | 9 | 8 | 9 |
| Features | 8 | 9 | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | 9 | 9 |
| Templates | 9 | 9 | 8 | 9 | 9 | 8 | 9 | 9 | 9 | 8 | 8 | 8 | 9 |
| Pricing | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | 8 | 9 | 8 | 9 |
| Comparison | 8 | 9 | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | 9 | 9 |
| Leaderboard | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | 8 | 9 | 8 | 9 |
| Sign-in and sign-up | 8 | 8 | 8 | 8 | 9 | 8 | 9 | 8 | 9 | 8 | 9 | 8 | 8 |
| Public profile sample | 9 | 8 | 9 | 9 | 8 | 8 | — | 8 | 9 | 8 | 8 | 8 | 9 |
| Dashboard, settings, editor and admin | — | — | — | — | — | — | — | — | — | — | — | — | — |

Templates still have several dense sets of controls and require a verified signed-in application flow. The Pricing page has a planned plan and no active checkout. The profile editor allows user-selected fonts, colors and backgrounds, so the sampled result only covers one saved profile. The auth pages combine an AuraBio introduction with a provider-rendered form. Full keyboard and assistive technology coverage remains open across the site.

## Performance and release checks

The baseline and updated builds were alternated for six cold homepage loads on the same machine. Chrome used a 393 × 852 viewport, 4× CPU throttling, 150 ms latency and approximately 1.6 Mbps download bandwidth.

| Homepage lab measure | Baseline | Updated |
| --- | ---: | ---: |
| Median largest contentful paint | 3.57 s | 3.15 s |
| Largest contentful paint range | 3.30–5.38 s | 2.79–3.26 s |
| Median long tasks at initial measurement | 11 | 6 |
| Layout shift observed across runs | 0 | 0 |
| Largest emitted CSS chunk, uncompressed | 155,347 B | 139,266 B |
| Combined bytes of the two hero avatars | 187,618 B | 6,956 B |

The updated homepage improved in this paired lab run. Earlier runs varied with host contention. No real-user LCP or INP measurements are available.

Production build and TypeScript checks passed. All 58 tests and the SEO check passed. Lint reported zero errors and 11 warnings for existing image usage and deployment entry code. The audit changes are local because signed-in workflow verification is a prerequisite for the requested push.
