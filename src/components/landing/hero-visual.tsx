import { HeroScene } from "@/components/landing/hero-scene";
import { ProfileCard } from "@/components/landing/profile-card";
import { exampleProfiles } from "@/config/profiles";

const cards = [
  { profile: exampleProfiles[3], avatar: null, position: "left" },
  { profile: exampleProfiles[0], avatar: "/avatars/pfp-3-preview.webp", position: "center" },
  { profile: exampleProfiles[4], avatar: "/avatars/pfp-2-preview.webp", position: "right" },
] as const;

export function HeroVisual() {
  return (
    <div className="hero-art" aria-label="Example AuraBio profiles">
      <HeroScene>
        {cards.map(({ profile, avatar, position }) => (
          <div key={profile.handle} className={`hero-art__card hero-art__card--${position}`}>
            <div className="hero-art__float">
              <ProfileCard
                profile={{ ...profile, tags: [], location: undefined }}
                avatarUrl={avatar}
                className="hero-art__profile"
                hero
              />
            </div>
          </div>
        ))}
      </HeroScene>
    </div>
  );
}
