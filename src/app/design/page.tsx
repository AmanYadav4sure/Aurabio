import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";

import { ComponentShowcase } from "@/components/design/component-showcase";
import { Foundations } from "@/components/design/foundations";
import { Container } from "@/components/layout/container";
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
    "Typography, spacing, color and component examples for AuraBio.",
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
              <h1 className="max-w-3xl text-balance font-display text-[clamp(2.65rem,6.4vw,5rem)] leading-[1.02] tracking-[-0.03em]">
                AuraBio design system
              </h1>
              <p className="mt-5 max-w-2xl text-pretty text-body-lg text-muted-foreground">
                Typography, spacing, color and interactive components. The examples below use shared tokens from{" "}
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
