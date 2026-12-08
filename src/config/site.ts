import { env } from "@/config/env";

const appUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");

/**
 * Single source of truth for brand copy, navigation and SEO defaults.
 * Rename the product here and it updates the whole app.
 */
export const siteConfig = {
  name: "AuraBio",
  url: appUrl,
  profileDomain: env.NEXT_PUBLIC_PROFILE_DOMAIN,
  /** Path-based addresses remain canonical until wildcard DNS is configured. */
  subdomains: env.NEXT_PUBLIC_PROFILE_SUBDOMAINS === "true",
  tagline: "Your links, work and music on one page.",
  description:
    "One page for your links, portfolio, shop and latest track. Pick a handle, choose a finish, share one address.",
  keywords: [
    "AuraBio",
    "profile page",
    "personal identity",
    "portfolio",
    "link in bio",
    "creator profile",
    "personal website",
  ],
  nav: [
    { label: "Explore", href: "/explore" },
    { label: "Features", href: "/features" },
    { label: "Templates", href: "/templates" },
    { label: "Pricing", href: "/pricing" },
    { label: "Comparison", href: "/comparison" },
    { label: "Leaderboard", href: "/leaderboard" },
  ],
  account: [
    { label: "Sign in", href: "/login" },
    { label: "Create your page", href: "/create" },
  ],
  resources: [
    { label: "Examples", href: "/templates#examples" },
    { label: "FAQ", href: "/#faq" },
    { label: "Design system", href: "/design" },
    { label: "Beta feedback", href: "/feedback" },
  ],
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
  demoHandle: "luna",
} as const;
