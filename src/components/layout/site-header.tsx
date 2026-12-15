"use client";

import { Menu } from "@base-ui/react/menu";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CaretDown } from "@phosphor-icons/react/ssr";

import { HeaderAccount } from "@/components/layout/header-account";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";
import "./site-header.css";

const primary = siteConfig.nav.filter((item) => ["Explore", "Templates", "Pricing"].includes(item.label));
const secondary = siteConfig.nav.filter((item) => !primary.includes(item));

export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderContent />}>
      <PathAwareSiteHeader />
    </Suspense>
  );
}

function PathAwareSiteHeader() {
  return <SiteHeaderContent pathname={usePathname()} />;
}

function SiteHeaderContent({ pathname }: { pathname?: string }) {
  return (
    <header data-home={pathname === "/" || undefined} className="site-chrome site-header sticky top-0 z-50">
      <div
        data-hero-intro="nav"
        className="site-header__inner mx-auto grid w-full grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="justify-self-start rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primary.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="site-header__link text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Menu.Root key={pathname} modal={false}>
                <Menu.Trigger
                  openOnHover
                  delay={100}
                  closeDelay={170}
                  className="site-header__more text-sm font-semibold"
                  data-active={secondary.some((item) => item.href === pathname)}
                >
                  More <CaretDown size={14} aria-hidden="true" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner align="center" sideOffset={8} className="z-[60]">
                    <Menu.Popup className="site-header__menu">
                      {secondary.map((item) => (
                        <Menu.LinkItem
                          key={item.href}
                          closeOnClick
                          render={<Link href={item.href} />}
                          aria-current={pathname === item.href ? "page" : undefined}
                        >
                          {item.label}
                        </Menu.LinkItem>
                      ))}
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </li>
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-4">
          {pathname !== undefined && (
            <>
              <HeaderAccount />
              <MobileNav />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
