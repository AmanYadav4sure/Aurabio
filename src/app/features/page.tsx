import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import { Developer } from "@/components/landing/developer";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { InteractivePreview } from "@/components/landing/interactive-preview";
import { MusicSocial } from "@/components/landing/music-social";
import { PageIntro } from "@/components/landing/page-intro";
import { buttonVariants } from "@/components/ui/button";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

export const metadata: Metadata = publicPageMetadata({
  title: "Features",
  description:
    "Domains, finishes, sound, analytics, accessibility and an API. Everything an AuraBio page does, on one page.",
  alternates: { canonical: "/features" },
});

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Features"
        title={
          <>
            Everything a page
            <br />
            can hold.
          </>
        }
        description="Six capabilities, one address. Try the live preview, hear the player, then read the API."
        actions={
          <>
            <Link
              href="/create"
              className={cn(
                buttonVariants({ size: "xl" }),
                "min-h-11 rounded-lg bg-primary px-7 font-mono text-sm text-primary-foreground hover:bg-primary/90",
              )}
            >
              {profileAddress("yourname")}
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="/templates"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "min-h-11 rounded-lg border-border bg-background px-7 hover:bg-surface-raised",
              )}
            >
              Browse templates
            </Link>
          </>
        }
      />

      <Features />
      <InteractivePreview />
      <MusicSocial />
      <Developer />
      <FinalCta />
    </>
  );
}
