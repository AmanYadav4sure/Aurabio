import { ArrowUpRight, SealCheck as BadgeCheck, Globe, MapPin, MusicNotes as Music2, Play, Sparkle as Sparkles } from "@phosphor-icons/react/ssr";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export type ProfileCardProfile = {
  handle: string;
  name: string;
  bio?: string;
  location?: string;
  tags?: string[];
  track?: { title: string; artist: string };
  links?: { label: string; meta: string }[];
};

const avatars = [
  "/avatars/pfp-3.jpg",
  "/avatars/pfp-2.png",
  "/avatars/pfp-1.png",
  "/avatars/pfp-4.png",
];

const bars = [8, 14, 6, 11];

export function ProfileCard({
  profile,
  index = 0,
  avatarUrl,
  verified = true,
  className,
  hero = false,
}: {
  profile: ProfileCardProfile;
  index?: number;
  avatarUrl?: string | null;
  verified?: boolean;
  className?: string;
  hero?: boolean;
}) {
  const tags = profile.tags ?? [];
  const links = profile.links ?? [];

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-(--surface-dark) p-5 text-white shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_50%_0%,oklch(1_0_0_/_0.12),transparent_70%)]"
      />

      <header className="relative flex flex-col items-center text-center">
        {hero && !avatarUrl ? (
          <span aria-hidden="true" className="grid size-14 place-items-center rounded-full border border-white/20 bg-[#464052] text-sm font-semibold text-white">
            {profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
          </span>
        ) : <img
          src={avatarUrl || avatars[index % avatars.length]}
          alt={profile.name}
          width={56}
          height={56}
          loading={hero ? "eager" : "lazy"}
          className="size-14 rounded-full border border-white/20 object-cover"
        />}

        <div className="mt-3 flex max-w-full items-center justify-center gap-1.5">
          <p className="truncate font-sans text-lg font-semibold tracking-tight">
            {profile.name}
          </p>
          {verified ? (
            <BadgeCheck
              aria-label="Verified"
              className="size-4 shrink-0 text-white/80"
            />
          ) : null}
        </div>

        <p className="font-mono text-[11px] text-white/50">
          @{profile.handle}
        </p>

        {profile.location ? (
          <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-white/45">
            <MapPin aria-hidden="true" className="size-3" />
            {profile.location}
          </p>
        ) : null}

        {profile.bio ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/70">
            {profile.bio}
          </p>
        ) : null}

        {tags.length > 0 ? (
          <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 font-mono text-[9px] tracking-[0.1em] text-white/60 uppercase"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-3 flex items-center justify-center gap-1.5 text-white/70">
          <span className="flex size-7 items-center justify-center rounded-md bg-white/10">
            <Globe aria-hidden="true" className="size-3.5" />
          </span>
          <span className="flex size-7 items-center justify-center rounded-md bg-white/10">
            <Music2 aria-hidden="true" className="size-3.5" />
          </span>
          <span className="flex size-7 items-center justify-center rounded-md bg-white/10">
            <Sparkles aria-hidden="true" className="size-3.5" />
          </span>
        </div>
      </header>

      {links.length > 0 ? (
        <div className={cn("mt-4 space-y-1.5", hero && "hero-art__links")}>
          {links.map((link) => (
            <div
              key={link.label}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2.5"
            >
              <span className="truncate text-xs font-medium text-white">
                {link.label}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-white/40 uppercase">
                {link.meta}
                <ArrowUpRight aria-hidden="true" className="size-3" />
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <div className={cn("mt-auto pt-3.5", hero && "hero-art__track")}>
        {profile.track ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white text-black">
              <Play aria-hidden="true" className="size-3 fill-current" />
            </span>
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-[11px] font-medium text-white">
                {profile.track.title}
              </p>
              <p className="truncate text-[10px] text-white/45">
                {profile.track.artist}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex shrink-0 items-end gap-[2px]"
            >
              {bars.map((height, barIndex) => (
                <span
                  key={barIndex}
                  className="w-[2px] rounded-full bg-white/40"
                  style={{ height }}
                />
              ))}
            </span>
          </div>
        ) : null}

        <p className="mt-3 truncate text-center font-mono text-[9px] tracking-[0.16em] text-white/35 uppercase">
          {siteConfig.profileDomain}/{profile.handle}
        </p>
      </div>
    </article>
  );
}
