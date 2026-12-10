import { exampleProfiles } from "@/config/profiles";
import { applyTemplate, createEmptyProfileDocument, type TemplatePreset } from "@/lib/profile-document";
import { featureDemoTrack } from "./features-demo-data";

const appearances = ["void-bloom", "chrome-orbit", "developer", "creative-designer", "electric-storm"] satisfies TemplatePreset[];
const portraits = ["/avatars/pfp-3.jpg", "/avatars/pfp-2.png", "", "", "/avatars/pfp-4.png"];
const socialExamples = [
  ["instagram", "https://www.instagram.com/"],
  ["github", "https://github.com/"],
  ["youtube", "https://www.youtube.com/"],
] as const;

export function templateDemo(index = 0, template: TemplatePreset = appearances[index], version: 1 | 2 = 1) {
  const profile = exampleProfiles[index];
  return applyTemplate({
    ...createEmptyProfileDocument(),
    username: profile.handle,
    displayName: profile.name,
    bio: profile.bio,
    avatarUrl: portraits[index],
    socials: socialExamples.map(([platform, url], position) => ({
      id: `template-${platform}`, platform, url, label: "", position, visible: true,
    })),
    sections: profile.links.map((link, position) => ({
      id: `template-section-${position}`, kind: "links", title: link.label, body: link.meta, position, visible: true,
    })),
    widgets: [{
      id: "template-music",
      kind: "music",
      enabled: true,
      position: 0,
      config: { ...profile.track, url: index === 0 ? featureDemoTrack.url : "" },
    }],
  }, template, version);
}
