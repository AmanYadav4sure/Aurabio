"use client";

import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/landing/profile-card";
import { SectionHeading } from "@/components/landing/section-heading";
import {
  DepthCarousel,
  type DepthCarouselItem,
} from "@/components/bits/depth-carousel";
import { exampleProfiles } from "@/config/profiles";

export function TemplateGallery() {
  const items: DepthCarouselItem[] = exampleProfiles.map((profile, index) => ({
    alt: `${profile.name} template`,
    content: <ProfileCard profile={profile} index={index} />,
  }));

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="scroll-mt-20 border-b border-border bg-surface/30 py-12 md:py-16"
    >
      <Container>
        <div id="gallery-heading">
          <SectionHeading
            title="Five pages, ready to retune."
            description="Every template is one of these cards: a portrait, a short bio, grouped links and a track. Drag, swipe or use the arrows."
          />
        </div>

        <div className="mt-10 h-[520px] sm:h-[660px]">
          <DepthCarousel
            items={items}
            cardWidth={300}
            cardHeight={560}
            radius={18}
            tint="#05060a"
            depth={190}
            spread={74}
            tilt={17}
            perspective={1500}
            visibleCards={4}
            falloff={0.18}
            blur={5}
            autoplay
            autoplayDelay={3400}
            loop
          />
        </div>
      </Container>
    </section>
  );
}
