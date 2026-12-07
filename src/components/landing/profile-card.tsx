import {
  ArrowUpRight,
  BadgeCheck,
  Globe,
  MapPin,
  Music2,
  Play,
  Sparkles,
} from "lucide-react";

import type { ExampleProfile } from "@/config/profiles";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const monogramTones = [
  "bg-white/[0.07]",
  "bg-white/[0.1]",
  "bg-white/[0.05]",
  "bg-white/[0.09]",
];

const bars = [8, 14, 6, 11];

export function ProfileCard({
  profile,
  index = 0,
  className,
}: {
  profile: ExampleProfile;
  index?: number;
  className?: string;
}) {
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
        <div
          aria-hidden="true"
          className={cn(
            "flex size-14 items-center justify-center rounded-xl border border-white/15 font-mono text-base font-semibold tracking-[0.08em]",
            monogramTones[index % monogramTones.length],
          )}
        >
          {profile.initials}
        </div>

        <div className="mt-3 flex max-w-full items-center justify-center gap-1.5">
          <p className="truncate font-sans text-lg font-semibold tracking-tight">
            {profile.name}
          </p>
          <BadgeCheck
            aria-label="Verified"
            className="size-4 shrink-0 text-white/80"
          />
        </div>

        <p className="font-mono text-[11px] text-white/50">
          @{profile.handle}
        </p>

        <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-white/45">
          <MapPin aria-hidden="true" className="size-3" />
          {profile.location}
        </p>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/70">
          {profile.bio}
        </p>

        <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
          {profile.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 font-mono text-[9px] tracking-[0.1em] text-white/60 uppercase"
            >
              {tag}
            </li>
          ))}
        </ul>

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

      <div className="mt-4 space-y-1.5">
        {profile.links.map((link) => (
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

      <div className="mt-auto pt-3.5">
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
          <span aria-hidden="true" className="flex shrink-0 items-end gap-[2px]">
            {bars.map((height, barIndex) => (
              <span
                key={barIndex}
                className="w-[2px] rounded-full bg-white/40"
                style={{ height }}
              />
            ))}
          </span>
        </div>

        <p className="mt-3 truncate text-center font-mono text-[9px] tracking-[0.16em] text-white/35 uppercase">
          {siteConfig.profileDomain}/{profile.handle}
        </p>
      </div>
    </article>
  );
}
