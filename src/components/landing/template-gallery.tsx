"use client";

import { Container } from "@/components/layout/container";
import { DepthCarousel } from "@/components/bits/depth-carousel";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { exampleProfiles } from "@/config/profiles";
import type { ProfileThemeState } from "@/lib/profile-document";
import { featureDemoTrack } from "./features-demo-data";
import { templateDemo } from "./template-demo";

import "./template-gallery.css";

const artDirection: Record<string, Partial<ProfileThemeState>> = {
  luna: { backgroundKind: "solid", backgroundColor: "#211b27", textColor: "#fbf3fb", accent: "#cfb6e6" },
  kai: { backgroundKind: "solid", backgroundColor: "#192723", textColor: "#f5f1e4", accent: "#b8c6aa" },
  imani: { backgroundKind: "solid", backgroundColor: "#272522", textColor: "#fbf1e6", accent: "#edaf7a", font: "sans" },
  sofia: { backgroundKind: "solid", backgroundColor: "#f4eade", textColor: "#392a24", accent: "#7a5144", layout: "vertical" },
  theo: { backgroundKind: "solid", backgroundColor: "#191c23", textColor: "#f0f2fc", accent: "#afbdd9", font: "sans" },
};

const items = exampleProfiles.map((profile, index) => {
  const demo = templateDemo(index);
  const playable = profile.handle === "luna";
  const document = {
    ...demo,
    theme: { ...demo.theme, ...artDirection[profile.handle] },
    widgets: playable
      ? demo.widgets.map((widget) => ({ ...widget, config: { ...widget.config, coverArt: demo.avatarUrl } }))
      : demo.widgets,
  };

  return {
    alt: profile.name,
    content: (
      <ProfileRenderer
        className={`templates-coverflow__profile templates-coverflow__profile--${profile.handle}`}
        document={document}
        compact
        trackInteractions={false}
        previewTrackSource={playable ? featureDemoTrack.url : undefined}
      />
    ),
  };
});

export function TemplateGallery() {
  return (
    <section aria-labelledby="gallery-heading" className="templates-section templates-featured">
      <Container>
        <header className="templates-heading">
          <h2 id="gallery-heading">Five pages,<br /> ready to <em>retune.</em></h2>
          <p>Five distinct identities. Explore the layouts, find your style, and make it your own.</p>
        </header>
        <div className="templates-coverflow">
          <DepthCarousel items={items} cardWidth={280} cardHeight={454} spread={185} depth={150} tilt={8} visibleCards={2} falloff={0.065} blur={0} duration={490} coverflow />
        </div>
      </Container>
    </section>
  );
}
