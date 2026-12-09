import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";

import { ComponentShowcase } from "@/components/design/component-showcase";
import { Foundations } from "@/components/design/foundations";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export const metadata: Metadata = publicPageMetadata({
  title: "Design system",
  description:
    "AuraBio's monochrome type, spacing, material and component foundations for a black-and-white identity platform.",
  alternates: { canonical: "/design" },
  robots: { index: false, follow: false },
});

const contents = [
  { label: "Foundations", href: "#foundations" },
  { label: "Buttons", href: "#buttons" },
  { label: "Inputs", href: "#inputs" },
  { label: "Cards", href: "#cards" },
  { label: "Overlays", href: "#overlays" },
  { label: "Navigation", href: "#navigation" },
  { label: "Feedback", href: "#feedback" },
] as const;

export default function DesignSystemPage() {
  return (
    <>
      <div className="relative overflow-hidden border-b border-border-subtle">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-60"
        />

        <Container className="py-14 sm:py-20">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Design system</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-7 rounded-full border-border bg-foreground/[0.04] px-3 text-xs font-normal text-muted-foreground"
                >
                  Foundations · v1.0
                </Badge>
                <Badge
                  variant="outline"
                  className="h-7 rounded-full border-border bg-foreground/[0.04] px-3 text-xs font-normal text-muted-foreground"
                >
                  Monochrome
                </Badge>
              </div>

              <h1 className="mt-6 max-w-3xl text-balance font-display text-[clamp(3.8rem,7.5vw,6.8rem)] leading-[0.9] tracking-[-0.03em]">
                Black, white and{" "}
                <span className="text-gradient">nothing else.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-pretty text-body-lg text-muted-foreground">
                Graphite surfaces, chrome details, bone paper and a single warm
                white. Every primitive on this page is driven by tokens in{" "}
                <span className="font-mono text-foreground">
                  src/app/globals.css
                </span>
                .
              </p>
            </div>

            <nav aria-label="On this page" className="glass rounded-2xl p-5">
              <p className="text-eyebrow text-muted-foreground uppercase">
                On this page
              </p>
              <ul className="mt-3 space-y-2">
                {contents.map((item) => (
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
        </Container>
      </div>

      <Container className="pb-24">
        <Foundations />
        <ComponentShowcase />
      </Container>
    </>
  );
}
