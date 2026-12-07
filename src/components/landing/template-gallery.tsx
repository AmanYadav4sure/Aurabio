"use client";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import {
  DepthCarousel,
  type DepthCarouselItem,
} from "@/components/bits/depth-carousel";
import { exampleProfiles, type ExampleProfile } from "@/config/profiles";

const finishes = ["Chrome", "Bone", "Graphite", "Ink"] as const;

const avatars = [
  "/avatars/pfp-3.jpg",
  "/avatars/pfp-2.png",
  "/avatars/pfp-1.png",
  "/avatars/pfp-4.png",
];

function TemplateTile({
  profile,
  index,
}: {
  profile: ExampleProfile;
  index: number;
}) {
  const avatar = avatars[index % avatars.length];
  const finish = finishes[index % finishes.length];

  return (
    <div className="flex h-full flex-col justify-between bg-[#0b0d12] p-6 text-white">
      <div>
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt=""
            draggable={false}
            className="pointer-events-none size-11 shrink-0 rounded-full border border-white/20 object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-sans text-base font-semibold tracking-tight">
              {profile.name}
            </p>
            <p className="truncate font-mono text-[10px] text-white/50">
              @{profile.handle}
            </p>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-white/70">
          {profile.bio}
        </p>

        <div className="mt-5 space-y-2">
          {profile.links.slice(0, 3).map((link) => (
            <div
              key={link.label}
              className="flex items-center justify-between gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-2 text-[11px] font-medium"
            >
              <span className="truncate">{link.label}</span>
              <span className="shrink-0 font-mono text-[9px] tracking-[0.1em] text-white/45 uppercase">
                {link.meta}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
        <span className="font-mono text-[9px] tracking-[0.18em] text-white/45 uppercase">
          {profile.category}
        </span>
        <span className="rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-black">
          {finish}
        </span>
      </div>
    </div>
  );
}

export function TemplateGallery() {
  const items: DepthCarouselItem[] = exampleProfiles.map((profile, index) => ({
    alt: `${profile.name} template`,
    content: <TemplateTile profile={profile} index={index} />,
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
            description="Every template is built from the same parts: a portrait, a short bio, grouped links and one finish. Drag, swipe or use the arrows."
          />
        </div>

        <div className="mt-10 h-[440px] sm:h-[540px]">
          <DepthCarousel
            items={items}
            cardWidth={300}
            cardHeight={430}
            radius={22}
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
