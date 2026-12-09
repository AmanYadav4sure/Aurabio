import Link from "next/link";
import { ArrowUpRight, Eye, SealCheck } from "@phosphor-icons/react/ssr";

import { categoryLabel, type ProfileCategory } from "@/lib/profile-document";
import type { PublicProfileListItem } from "@/lib/services/profile-service";
import { profilePath } from "@/lib/urls";

export function ProfileResultCard({ profile }: { profile: PublicProfileListItem }) {
  const name = profile.displayName || profile.username;

  return (
    <article className="explore-card">
      <div className="explore-card__identity">
        {profile.avatarUrl ? (
          // Avatars can be hosted by profile owners on arbitrary image domains.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatarUrl} alt="" width={56} height={56} loading="lazy" className="explore-card__avatar" />
        ) : (
          <span aria-hidden="true" className="explore-card__avatar">{name.trim().charAt(0).toUpperCase()}</span>
        )}
        <div className="explore-card__name">
          <h2>
            <span>{name}</span>
            {profile.isFeatured && <SealCheck size={16} aria-label="Featured" />}
          </h2>
          <p>@{profile.username}</p>
        </div>
      </div>

      {profile.bio && <p className="explore-card__bio">{profile.bio}</p>}

      <div className="explore-card__meta">
        {profile.category && <span className="explore-card__category">{categoryLabel(profile.category as ProfileCategory)}</span>}
        <span><Eye size={16} aria-hidden="true" />{profile.views.toLocaleString("en-US")} {profile.views === 1 ? "view" : "views"}</span>
      </div>

      <div className="explore-card__footer">
        <Link href={profilePath(profile.username)} aria-label={`Open profile for ${name} (@${profile.username})`}>
          Open profile <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
