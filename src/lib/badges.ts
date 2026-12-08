import type { ProfileDocument } from "./profile-document";

export type Badge = {
  id: string;
  name: string;
  description: string;
  current: number;
  goal: number;
  href: string;
};

export function profileBadges(
  document: ProfileDocument,
  views: number,
  domains = 0,
): Badge[] {
  const visibleSocials = document.socials.filter((social) => social.visible && social.url);
  const sections = document.sections.filter((section) => section.visible && (section.title || section.body));
  const music = document.widgets.some((widget) => widget.enabled && widget.kind === "music" && widget.config.url);
  const count = (value: boolean) => Number(value);

  return [
    { id: "claimed", name: "Claimed", description: "Choose your handle.", current: count(Boolean(document.username)), goal: 1, href: "/dashboard/profile" },
    { id: "portrait", name: "Portrait", description: "Add an avatar to your page.", current: count(Boolean(document.avatarUrl)), goal: 1, href: "/dashboard/profile" },
    { id: "story", name: "Your story", description: "Write a short bio.", current: count(Boolean(document.bio.trim())), goal: 1, href: "/dashboard/editor?panel=profile" },
    { id: "connected", name: "Connected", description: "Add two social links.", current: Math.min(visibleSocials.length, 2), goal: 2, href: "/dashboard/editor?panel=socials" },
    { id: "maker", name: "Maker", description: "Add a section to your page.", current: Math.min(sections.length, 1), goal: 1, href: "/dashboard/editor?panel=sections" },
    { id: "sound", name: "Soundtrack", description: "Add a playable track.", current: count(Boolean(music)), goal: 1, href: "/dashboard/editor?panel=music" },
    { id: "live", name: "On air", description: "Publish your profile.", current: count(document.isPublished && document.isVisible), goal: 1, href: "/dashboard/profile" },
    { id: "ten-views", name: "First audience", description: "Reach 10 profile views.", current: Math.min(views, 10), goal: 10, href: "/dashboard/analytics" },
    { id: "hundred-views", name: "Growing audience", description: "Reach 100 profile views.", current: Math.min(views, 100), goal: 100, href: "/dashboard/analytics" },
    { id: "domain", name: "Own address", description: "Add a custom domain.", current: Math.min(domains, 1), goal: 1, href: "/dashboard/domains" },
  ];
}
