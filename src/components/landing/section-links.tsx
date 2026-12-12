import Link from "next/link";
import { ArrowRight, SquaresFour, Stack } from "@phosphor-icons/react/ssr";

import "./section-links.css";

const links = [
  { href: "/features", title: "Explore the features", detail: "Try the editor preview and see what’s possible.", Icon: SquaresFour },
  { href: "/templates", title: "Find a template", detail: "Start with a layout for your links, music, or portfolio.", Icon: Stack },
];

export function SectionLinks() {
  return (
    <nav aria-label="Explore AuraBio" className="section-links">
      <ul className="section-links__inner">
        {links.map(({ href, title, detail, Icon }) => (
          <li key={href}>
            <Link href={href} className="section-links__link">
              <Icon className="section-links__icon" size={30} aria-hidden="true" />
              <span className="section-links__text"><strong>{title}</strong><span>{detail}</span></span>
              <ArrowRight className="section-links__arrow" size={23} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
