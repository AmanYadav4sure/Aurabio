import Link from "next/link";
import { cacheLife } from "next/cache";

import { FooterAction } from "@/components/layout/footer-action";
import { FooterReveal } from "@/components/layout/footer-reveal";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

import "./site-footer.css";

const columns = [
  { title: "Product", links: siteConfig.nav },
  { title: "Resources", links: siteConfig.resources },
  { title: "Account", links: [...siteConfig.account, { label: "Dashboard", href: "/dashboard" }] },
] as const;

async function getCopyrightYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

function FooterLandscape() {
  return <svg className="site-footer__landscape" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path fill="#dce8b8" d="M0 52C102 43 157 21 250 30c89 9 143 43 236 42 94-2 141-24 224-25 91-1 134 33 233 30 93-3 148-42 254-44 81-2 167 27 243 18v49H0Z" />
    <path fill="#a9c66d" d="M0 67c103 12 168-8 262-8 83 1 118 29 212 27 98-1 156-26 238-24 94 1 144 24 238 22 102-2 143-31 241-30 92 1 162 22 249 12v34H0Z" />
    <path fill="#438b35" d="M0 78c88 8 143 21 238 19 92-2 139-22 233-21 105 2 153 22 243 21 92-2 147-24 242-22 99 2 155 23 250 21 101-3 139-31 234-26v30H0Z" />
    <g fill="#24651d"><path d="m43 82 12-27 12 27h-7v15H50V82Z"/><path d="m85 87 8-20 9 20h-5v12h-8V87Z"/><path d="m1367 83 11-29 12 29h-7v17h-10V83Z"/><path d="m1407 80 12-34 13 34h-8v20h-11V80Z"/></g>
  </svg>;
}

export async function SiteFooter() {
  const year = await getCopyrightYear();
  return (
    <footer id="site-footer" className="site-chrome site-footer">
      <Container className="site-footer__container">
        <FooterReveal>
          <div className="site-footer__main">
            <div className="site-footer__brand">
              <Link href="/" className="site-footer__logo" aria-label={`${siteConfig.name} home`}><Logo /></Link>
              <p>A simple, beautiful home for your work, content, and identity.</p>
            </div>
            {columns.map((column) => <nav key={column.title} className="site-footer__nav" aria-label={`Footer ${column.title.toLowerCase()}`}>
              <h2>{column.title}</h2>
              <ul>{column.links.map((item) => <li key={item.href}><Link href={item.href} className="site-footer__link">{item.label}</Link></li>)}</ul>
            </nav>)}
            <div className="site-footer__cta">
              <h2>Make it yours</h2>
              <p>Bring your links, work, and content together on one page.</p>
              <FooterAction />
            </div>
          </div>
          <div className="site-footer__bottom">
            <p>© {year} {siteConfig.name}. All rights reserved.</p>
            <nav aria-label="Legal"><Link href="/terms">Terms of Service</Link><Link href="/privacy">Privacy Policy</Link></nav>
          </div>
        </FooterReveal>
      </Container>
      <FooterLandscape />
    </footer>
  );
}
