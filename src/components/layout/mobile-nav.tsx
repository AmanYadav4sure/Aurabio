"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, List as Menu } from "@phosphor-icons/react/ssr";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const [, create] = siteConfig.account;

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Open navigation menu"
            className="rounded-none lg:hidden"
          />
        }
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full max-w-sm border-l border-border bg-background"
      >
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-mono text-[10px] tracking-[0.2em] uppercase">
            Navigation
          </SheetTitle>
          <SheetDescription className="sr-only">
            Links to {siteConfig.name} pages and sections.
          </SheetDescription>
        </SheetHeader>

        <nav aria-label="Mobile" className="site-mobile-nav flex-1 overflow-y-auto px-4">
          <ul className="border-t border-border">
            {siteConfig.nav.map((item) => (
              <li key={item.href} className="border-b border-border">
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={close}
                  className="flex min-h-16 items-center justify-between gap-4 font-display text-3xl tracking-[-0.02em] transition-colors hover:text-foreground/65 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-8 font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
            Resources
          </p>
          <ul className="mt-3 flex flex-col">
            {siteConfig.resources.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {!isLoaded ? (
            <div
              aria-hidden="true"
              className="h-11 w-full rounded-lg bg-surface"
            />
          ) : isSignedIn ? (
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
                Signed in
              </span>
              <UserButton />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <SignInButton mode="redirect">
                <button
                  type="button"
                  onClick={close}
                  className="flex h-11 w-full items-center justify-center rounded-lg border border-border text-sm font-medium transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="redirect">
                <button
                  type="button"
                  onClick={close}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 w-full rounded-lg bg-foreground px-5 text-background hover:bg-foreground/90",
                  )}
                >
                  {create.label}
                  <ArrowUpRight aria-hidden="true" />
                </button>
              </SignUpButton>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
