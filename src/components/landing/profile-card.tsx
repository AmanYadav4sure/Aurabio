import { BadgeCheck, Globe, Music2, Sparkles } from "lucide-react";

import type { ExampleProfile } from "@/config/profiles";
import { cn } from "@/lib/utils";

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
        "flex h-full flex-col items-center rounded-2xl border border-white/10 bg-(--surface-dark) p-6 text-center text-white shadow-xl transition-all duration-300 hover:-translate-y-1",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex size-16 items-center justify-center rounded-xl border border-white/15 font-mono text-lg font-semibold tracking-[0.06em]",
          index % 2 === 0 ? "bg-white/[0.06]" : "bg-white/[0.09]",
        )}
      >
        {profile.initials}
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5">
        <p className="truncate font-sans text-lg font-semibold tracking-tight">
          {profile.name}
        </p>
        <BadgeCheck aria-hidden="true" className="size-4 shrink-0 text-white/80" />
      </div>

      <p className="mt-0.5 font-mono text-xs text-white/55">@{profile.handle}</p>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/75">
        {profile.bio}
      </p>

      <div className="mt-4 flex items-center justify-center gap-2 text-white/70">
        <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
          <Globe aria-hidden="true" className="size-3.5" />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
          <Music2 aria-hidden="true" className="size-3.5" />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
          <Sparkles aria-hidden="true" className="size-3.5" />
        </span>
      </div>

      <div className="mt-auto w-full space-y-2 pt-5">
        {profile.links.slice(0, 3).map((link) => (
          <div
            key={link.label}
            className="w-full truncate rounded-lg border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
          >
            {link.label}
          </div>
        ))}
      </div>
    </article>
  );
}
