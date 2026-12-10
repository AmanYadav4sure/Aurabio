import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

import { MobileNav } from "@/components/layout/mobile-nav";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const [, create] = siteConfig.account;

export function SiteHeader() {
  return (
    <header className="site-chrome sticky top-0 z-50 px-2.5 pt-3 sm:px-4 sm:pt-4 lg:px-[4vw]">
      <div
        data-hero-intro="nav"
        className="mx-auto flex h-14 w-full items-center justify-between gap-4 rounded-2xl border border-border bg-background px-3 shadow-sm sm:px-4 lg:bg-background/90 lg:backdrop-blur-md"
      >
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <Suspense fallback={<SignedOutFallback />}>
            <Show when="signed-out">
              <SignInButton mode="redirect">
                <button
                  type="button"
                  className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:inline-flex"
                >
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="redirect">
                <button
                  type="button"
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "hidden h-9 rounded-lg bg-foreground px-4 text-background hover:bg-foreground/90 lg:inline-flex",
                  )}
                >
                  {create.label}
                  <ArrowUpRight aria-hidden="true" />
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </Suspense>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

function SignedOutFallback() {
  return (
    <>
      <Link
        href="/login"
        className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:inline-flex"
      >
        Sign in
      </Link>
      <Link
        href="/create"
        className={cn(
          buttonVariants({ size: "sm" }),
          "hidden h-9 rounded-lg bg-foreground px-4 text-background hover:bg-foreground/90 lg:inline-flex",
        )}
      >
        {create.label}
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </>
  );
}
