import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/ssr";

import { Customization } from "@/components/landing/customization";
import { templateEditorHref } from "@/lib/template-intent";
import { HomeFinalCta } from "@/components/landing/home-final-cta";
import { ProfileExamples } from "@/components/landing/profile-examples";
import { TemplateShowcase } from "@/components/landing/template-showcase";
import { Container } from "@/components/layout/container";
import { templateArtwork } from "@/lib/template-artwork";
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
            {(["summit", "canyon"] as const).map((id) => (
              <article key={id} className="template-hero-card">
                <div className="template-hero-card__image" aria-hidden="true">
                  <Image src={templateArtwork[id]} alt="" fill sizes="(max-width: 719px) 90vw, 320px" className="object-cover" />
                </div>
                <Link href={templateEditorHref(id)} prefetch={false}>Use {id === "summit" ? "Summit" : "Canyon"} <ArrowRight size={16} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <TemplateShowcase />
      <Customization />
      <ProfileExamples />
      <HomeFinalCta />
    </div>
  );
}
