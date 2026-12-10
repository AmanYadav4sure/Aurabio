import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/layout/container";

export function SectionLinks() {
  return (
    <section aria-label="Explore AuraBio" className="border-b border-border py-12 md:py-16">
      <Container>
        <ul className="grid gap-x-12 md:grid-cols-2">
          {[
            { href: "/features", title: "Explore the features", detail: "Try the editor preview and hear the music player." },
            { href: "/templates", title: "Find a template", detail: "Start with a layout for your links, music or portfolio." },
          ].map(({ href, title, detail }) => (
            <li key={href} className="border-t border-border">
              <Link href={href} className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <h2 className="text-2xl font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">{title}</h2>
                <ArrowUpRight size={20} aria-hidden="true" />
                <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
