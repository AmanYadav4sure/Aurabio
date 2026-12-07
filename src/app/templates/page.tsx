import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Customization } from "@/components/landing/customization";
import { FinalCta } from "@/components/landing/final-cta";
import { PageIntro } from "@/components/landing/page-intro";
import { ProfileExamples } from "@/components/landing/profile-examples";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { TemplateShowcase } from "@/components/landing/template-showcase";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Five specimen profiles and four monochrome finishes. Start from a page that already looks finished and retune it.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Templates"
        title={
          <>
            Start from a page
            <br />
            that already works.
          </>
        }
        description="Specimen profiles, four finishes and one token system. Pick the one closest to you, then change the parts you care about."
        actions={
          <>
            <Link
              href="/create"
              className={cn(
                buttonVariants({ size: "xl" }),
                "min-h-11 rounded-lg bg-primary px-7 font-mono text-sm text-primary-foreground hover:bg-primary/90",
              )}
            >
              Claim your handle
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="/features"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "min-h-11 rounded-lg border-border bg-background px-7 hover:bg-surface-raised",
              )}
            >
              See the features
            </Link>
          </>
        }
      />

      <TemplateGallery />
      <TemplateShowcase />
      <Customization />
      <ProfileExamples />
      <FinalCta />
    </>
  );
}
