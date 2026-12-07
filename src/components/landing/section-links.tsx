import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";

const links = [
  {
    href: "/features",
    label: "Features",
    title: "Everything the page can do.",
    detail:
      "Domains, finishes, sound, numbers, keyboard-first controls — plus the API behind it all.",
  },
  {
    href: "/templates",
    label: "Templates",
    title: "Five pages, four finishes.",
    detail:
      "Specimen profiles built from the same parts. Pick a starting point and retune it.",
  },
] as const;

export function SectionLinks() {
  return (
    <section
      aria-label="Explore the product"
      className="scroll-mt-20 border-b border-border py-12 md:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between gap-10 rounded-2xl border border-border bg-surface p-8 transition-colors hover:bg-surface-raised sm:p-10"
            >
              <div>
                <p className="font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
                  {item.label}
                </p>
                <h2 className="mt-4 font-sans text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                  {item.title}
                </h2>
                <p className="mt-3 max-w-sm text-body-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                Open {item.label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
