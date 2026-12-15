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

export async function SiteFooter() {
  const year = await getCopyrightYear();
  return (
    <footer id="site-footer" className="site-chrome site-footer">
      <Container className="site-footer__container" style={{ maxWidth: "none" }}>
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
      <div className="site-footer__landscape" aria-hidden="true" />
    </footer>
  );
}
