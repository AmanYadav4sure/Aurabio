"use client";

import Link from "next/link";
import { useState } from "react";
import { templateEditorHref } from "@/lib/template-intent";
import { Container } from "@/components/layout/container";
import { DepthCarousel } from "@/components/bits/depth-carousel";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { exampleProfiles } from "@/config/profiles";
import { PROFILE_TEMPLATES, type TemplatePreset } from "@/lib/profile-document";
import { featureDemoTrack } from "./features-demo-data";
import { templateDemo } from "./template-demo";

import "./template-gallery.css";

const designs = ["backstage", "canyon", "summit", "creative-designer", "electric-storm"] satisfies TemplatePreset[];

const items = exampleProfiles.map((profile, index) => {
  const demo = templateDemo(index, designs[index], 2);
  const playable = profile.handle === "luna";
  const document = {
    ...demo,
    widgets: playable
      ? demo.widgets.map((widget) => ({ ...widget, config: { ...widget.config, coverArt: demo.avatarUrl } }))
      : [],
  };

  return {
    alt: profile.name,
    content: (
      <ProfileRenderer
        className="templates-coverflow__profile"
        document={document}
        compact
        trackInteractions={false}
        previewTrackSource={playable ? featureDemoTrack.url : undefined}
      />
    ),
  };
});

export function TemplateGallery() {
  const [active, setActive] = useState(0);
  const design = PROFILE_TEMPLATES.find((item) => item.id === designs[active])!;
  return (
    <section aria-labelledby="gallery-heading" className="templates-section templates-featured">
      <Container>
        <header className="templates-heading">
          <h2 id="gallery-heading">Five pages,<br /> ready to <em>retune.</em></h2>
          <p>Five distinct identities. Explore the layouts, find your style, and make it your own.</p>
        </header>
        <div className="templates-coverflow">
          <DepthCarousel items={items} cardWidth={280} cardHeight={530} spread={315} depth={45} tilt={3} visibleCards={1} onChange={setActive} falloff={0.065} blur={0} duration={490} coverflow />
        </div>
        <div className="templates-featured__action">
          <Link className="templates-button templates-button--primary" prefetch={false} href={templateEditorHref(design.id)}>Use {design.name}</Link>
        </div>
      </Container>
    </section>
  );
}
