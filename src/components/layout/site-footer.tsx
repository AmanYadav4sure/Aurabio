import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

async function getCopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="relative z-10 overflow-hidden border-t border-border bg-background">
      <Container className="pt-14">
        <div className="grid gap-10 pb-16 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-5 text-body-sm leading-6 text-muted-foreground">
              One profile for your links, music and work. Pick a handle, tune the
              page, share one URL.
            </p>
          </div>

          <nav aria-label="Product">
            <h2 className="text-xs font-semibold text-foreground">
              Product
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex rounded text-body-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account">
            <h2 className="text-xs font-semibold text-foreground">
              Account
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {siteConfig.account.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex rounded text-body-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Resources">
            <h2 className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
              Resources
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {siteConfig.resources.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex rounded text-body-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-border py-4 font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}
          </p>
          <p>One link. Every side of you.</p>
        </div>
      </Container>

      <div aria-hidden="true" className="pointer-events-none overflow-hidden px-2">
        <p className="text-outline -mb-[0.16em] text-center font-display text-[clamp(5rem,21vw,20rem)] leading-[0.7] tracking-[-0.04em] select-none">
          {siteConfig.name}
        </p>
      </div>
    </footer>
  );
}
