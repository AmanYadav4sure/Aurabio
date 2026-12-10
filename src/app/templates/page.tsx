import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";

import { Customization } from "@/components/landing/customization";
import { featureDemoTrack } from "@/components/landing/features-demo-data";
import { HeroScene } from "@/components/landing/hero-scene";
import { HomeFinalCta } from "@/components/landing/home-final-cta";
import { ProfileExamples } from "@/components/landing/profile-examples";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { TemplateShowcase } from "@/components/landing/template-showcase";
import { templateDemo } from "@/components/landing/template-demo";
import { Container } from "@/components/layout/container";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { buttonVariants } from "@/components/ui/button";
import { publicPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

import "./templates.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Templates",
  description: "Browse customizable AuraBio profile templates for creators, developers, artists and more.",
  alternates: { canonical: "/templates" },
});

export default function TemplatesPage() {
  return (
    <div className="templates-page">
      <section className="templates-hero" aria-labelledby="templates-intro-heading">
        <Container className="templates-intro">
          <div className="templates-intro__copy">
            <h1 id="templates-intro-heading">Start from a page<br />that already <em>works.</em></h1>
            <p>Ready-made designs for creators, developers, artists and more. Pick a template, make it yours, and go live in minutes.</p>
            <div className="templates-hero__actions">
              <Link className={cn(buttonVariants({ variant: "default" }), "templates-hero__primary")} href="#gallery">Browse templates <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link className={buttonVariants({ variant: "outline" })} href="/create">Create from scratch</Link>
            </div>
          </div>
          <div className="templates-intro__art">
            <HeroScene variant="cta">
              <div className="home-cta__tile-float templates-intro__sample templates-intro__sample--back" inert aria-hidden="true">
                <ProfileRenderer document={templateDemo(3, "elegant-minimal")} interactive={false} compact className="templates-hero__folio" />
              </div>
              <div className="home-cta__tile-float templates-intro__sample templates-intro__sample--front">
                <ProfileRenderer document={templateDemo()} interactive={false} compact previewTrackSource={featureDemoTrack.url} className="templates-hero__record" />
              </div>
            </HeroScene>
          </div>
        </Container>
      </section>
      <TemplateGallery />
      <TemplateShowcase />
      <Customization />
      <ProfileExamples />
      <HomeFinalCta />
    </div>
  );
}
