import { HeroScene } from "@/components/landing/hero-scene";
import { ProfileCard } from "@/components/landing/profile-card";
import { exampleProfiles } from "@/config/profiles";

/** Left, centre, right of the fan: the same card component used on /explore. */
const fan = [exampleProfiles[3], exampleProfiles[0], exampleProfiles[4]];

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-10 bottom-0 rounded-[3rem] bg-[radial-gradient(ellipse_at_50%_30%,oklch(1_0_0_/_0.08),transparent_70%)]"
      />

      {/* Lazy 3D layer; renders nothing without WebGL, so the cards stand alone. */}
      <div className="pointer-events-none absolute inset-x-0 -top-32 h-[32rem] opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]">
        <HeroScene />
      </div>

      <div className="relative flex items-start justify-center">
        <div className="hidden w-[13rem] -rotate-6 translate-y-10 md:block lg:w-[14.5rem] -mr-16">
          <ProfileCard profile={fan[0]} index={3} />
        </div>

        <div className="relative z-10 w-[17rem] sm:w-[18rem]">
          <ProfileCard profile={fan[1]} index={0} />
        </div>

        <div className="hidden w-[13rem] rotate-6 translate-y-10 md:block lg:w-[14.5rem] -ml-16">
          <ProfileCard profile={fan[2]} index={4} />
        </div>
      </div>
    </div>
  );
}
