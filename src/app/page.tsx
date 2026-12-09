import { FAQ } from "@/components/landing/faq";
import { HomeFinalCta } from "@/components/landing/home-final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ProfileShowcase } from "@/components/landing/profile-showcase";
import { SectionLinks } from "@/components/landing/section-links";
import { siteConfig } from "@/config/site";
import { serializeJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url },
              { "@type": "WebSite", "@id": `${siteConfig.url}/#website`, name: siteConfig.name, url: siteConfig.url, publisher: { "@id": `${siteConfig.url}/#organization` } },
              { "@type": "WebPage", "@id": `${siteConfig.url}/#webpage`, name: `${siteConfig.name}: ${siteConfig.tagline}`, url: siteConfig.url, description: siteConfig.description, isPartOf: { "@id": `${siteConfig.url}/#website` } },
            ],
          }),
        }}
      />
      <Hero />
      <ProfileShowcase />
      <SectionLinks />
      <HowItWorks />
      <FAQ />
      <HomeFinalCta />
    </>
  );
}
