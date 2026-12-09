import Link from "next/link";
import { cacheLife } from "next/cache";

import { Container } from "@/components/layout/container";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

import "./site-footer.css";

const columns = [
  { title: "Product", links: siteConfig.nav },
  { title: "Account", links: siteConfig.account },
  {
    title: "Resources",
    links: siteConfig.resources,
  },
  {
    title: "Legal",
    links: siteConfig.legal.map((item) => ({
      href: item.href,
      label: item.href === "/privacy" ? "Privacy Policy" : "Terms of Service",
    })),
  },
];

async function getCopyrightYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer id="site-footer" className="site-chrome site-footer">
      <Container>
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__logo" aria-label={`${siteConfig.name} home`}>
              <Logo />
            </Link>
            <p>One link for everything you create, share and build.</p>
          </div>

          <nav className="site-footer__nav" aria-label="Footer">
            {columns.map((column) => (
              <div key={column.title}>
                <h2>{column.title}</h2>
                <ul>
                  {column.links.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="site-footer__link">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="site-footer__bottom">
          <p>© {year} {siteConfig.name}. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  );
}
