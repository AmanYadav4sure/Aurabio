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
  tagline: "Your presence. Beautifully put together.",
  description:
    "Your work, your socials, your projects, your personality. Bring everything that makes you, you into one beautiful page.",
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
  ],
  account: [
    { label: "Sign in", href: "/login" },
    { label: "Create your page", href: "/create" },
  ],
  resources: [
    { label: "Examples", href: "/templates#examples" },
    { label: "FAQ", href: "/#faq" },
    { label: "Design system", href: "/design" },
  ],
  demoHandle: "luna",
} as const;
