import Link from "next/link";
import { ArrowUpRight, SealCheck as BadgeCheck, Eye } from "@phosphor-icons/react/ssr";

import { categoryLabel, type ProfileCategory } from "@/lib/profile-document";
import type { PublicProfileListItem } from "@/lib/services/profile-service";
import { profilePath } from "@/lib/urls";

/** One real, published profile in the directory (no sample content). */
export function ProfileResultCard({ profile }: { profile: PublicProfileListItem }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-5">
      <div className="flex items-start gap-3">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            className="size-12 shrink-0 rounded-full border border-border object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-base font-semibold"
          >
            {(profile.displayName.trim().charAt(0) || "A").toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-medium text-foreground">
              {profile.displayName || profile.username}
            </p>
            {profile.isFeatured ? (
              <BadgeCheck aria-label="Featured" className="size-3.5 shrink-0 text-foreground/60" />
            ) : null}
          </div>
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            @{profile.username}
          </p>
        </div>
      </div>

      {profile.bio ? (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {profile.bio}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {profile.category ? (
          <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
            {categoryLabel(profile.category as ProfileCategory | "")}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <Eye className="size-3" aria-hidden="true" />
          {profile.views.toLocaleString()} views
        </span>
      </div>

      <Link
        href={profilePath(profile.username)}
        className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-foreground underline-offset-4 hover:underline"
      >
        Open profile
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </Link>
    </article>
  );
}
