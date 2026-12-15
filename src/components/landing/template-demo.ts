import { exampleProfiles } from "@/config/profiles";
import { applyTemplate, createEmptyProfileDocument, type TemplatePreset } from "@/lib/profile-document";
import { featureDemoTrack } from "./features-demo-data";

const appearances = ["void-bloom", "chrome-orbit", "developer", "creative-designer", "electric-storm"] satisfies TemplatePreset[];
const portraits = ["/hero/showcase-luna.webp", "/hero/showcase-kai.webp", "/hero/creator.webp", "/hero/photographer.webp", "/hero/developer.webp"];
const heroExamples = {
  summit: { handle: "zyrox", image: "developer", bio: "Developer · Creator · Tech", links: ["My Projects", "YouTube", "Blog"] },
  backstage: { handle: "noxvale", image: "musician", bio: "Musician", links: ["Latest Release", "Spotify", "Apple Music"] },
  canyon: { handle: "elara", image: "photographer", bio: "Photographer", links: ["Portfolio", "Instagram", "Prints"] },
};

export function heroTemplateDemo(id: keyof typeof heroExamples) {
  const example = heroExamples[id];
  const demo = templateDemo(0, id, 2);
  return {
    ...demo,
    username: "",
    displayName: "@" + example.handle,
    avatarUrl: "/hero/" + example.image + ".webp",
    bio: example.bio,
    sections: demo.sections.map((section, index) => ({ ...section, title: example.links[index], body: "" })),
    widgets: [],
  };
}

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
