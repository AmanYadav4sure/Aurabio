import Link from "next/link";
import { CaretDown } from "@phosphor-icons/react/ssr";

import { HeaderAccount } from "@/components/layout/header-account";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

const primary = siteConfig.nav.filter((item) => ["Explore", "Templates", "Pricing"].includes(item.label));
const secondary = siteConfig.nav.filter((item) => !primary.includes(item));

export function SiteHeader() {
  return (
    <header className="site-chrome sticky top-0 z-50 border-b border-[#e8e5df] bg-[#f8f7f3]/95 backdrop-blur-sm">
      <div
        data-hero-intro="nav"
        className="mx-auto grid h-16 w-full max-w-[1720px] grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-[4vw]"
      >
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {primary.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm font-semibold text-[#45424b] transition-colors hover:text-[#397c24] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="relative">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-[#45424b] transition-colors hover:text-[#397c24] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">More <CaretDown size={14} aria-hidden="true" /></summary>
                <ul className="absolute top-8 left-0 min-w-40 rounded-lg border border-[#e8e5df] bg-white p-1.5 shadow-lg">
                  {secondary.map((item) => <li key={item.href}><Link href={item.href} className="block rounded-md px-3 py-2 text-sm text-[#45424b] hover:bg-[#f5f1fa] focus-visible:ring-2 focus-visible:ring-ring">{item.label}</Link></li>)}
                </ul>
              </details>
            </li>
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-4">
          <HeaderAccount />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
