import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheTag } from "next/cache";
import { notFound, permanentRedirect } from "next/navigation";

import { siteConfig } from "@/config/site";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { ReportProfile } from "@/components/profile/report-profile";
import { ViewTracker } from "@/components/profile/view-tracker";
import {
  getPublicProfileByUsername,
  getUsernameRedirect,
  profileCacheTag,
} from "@/lib/services/profile-service";
import { getTotalProfileViews } from "@/lib/services/analytics-service";
import { profilePath, profileUrl } from "@/lib/urls";
import { absoluteAssetUrl, profileJsonLd, serializeJsonLd } from "@/lib/seo";
import { normalizeUsername } from "@/lib/username";

type PageProps = {
  params: Promise<{ username: string }>;
};

/**
 * The handle is only known at request time and gates whether the page exists
 * at all, so there is no meaningful static shell to stream first. Opting the
 * segment out lets the 404 / redirect decision happen before any HTML is sent.
 */
export const instant = false;

/**
 * Public profile. The same ProfileRenderer the editor previews with, so what
 * the owner sees is what a visitor gets; only published, visible profiles are
 * ever returned by the service.
 */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  "use cache";
  const { username } = await params;
  const result = await getPublicProfileByUsername(username);

  if (!result) {
    return { title: "Page not found", robots: { index: false, follow: false } };
  }

  const { document } = result;
  cacheTag(profileCacheTag(document.username));
  const name = document.displayName || document.username;
  const description =
    document.bio || document.headline || `${name} on ${siteConfig.name}`;
  const url = profileUrl(document.username);
  const image = absoluteAssetUrl(document.bannerUrl || document.avatarUrl, url);

  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      url,
      title: name,
      description,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;

  // Resolved before any HTML streams, so a missing profile returns a real 404.
  const result = await getPublicProfileByUsername(username);

  if (!result) {
    const target = await getUsernameRedirect(username);
    if (target && normalizeUsername(target) !== normalizeUsername(username)) {
      permanentRedirect(profilePath(target));
    }
    notFound();
  }

  const views = await getTotalProfileViews(result.profile.id);

  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PublicProfileContent
        document={result.document}
        views={views}
        featured={Boolean(result.profile.is_featured)}
      />
    </Suspense>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[26rem] py-6" aria-busy="true">
      <div className="min-h-[70vh] animate-pulse rounded-2xl bg-white/[0.04] ring-1 ring-white/10" />
    </div>
  );
}

function PublicProfileContent({
  document,
  views,
  featured,
}: {
  document: Parameters<typeof ProfileRenderer>[0]["document"];
  views: number;
  featured: boolean;
}) {
  const url = profileUrl(document.username);
  const jsonLd = profileJsonLd({
    name: document.displayName || document.username,
    username: document.username,
    url,
    description: document.bio || document.headline,
    image: absoluteAssetUrl(document.bannerUrl || document.avatarUrl, url),
    category: document.category,
  });

  return (
    <div data-public-profile className="relative min-h-dvh w-full">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      ) : null}
      <ProfileRenderer
        document={document}
        stats={{ views }}
        featured={featured}
        fullPage
        footer={
          <div className="rounded-full bg-background/90 px-3 py-1 shadow-sm backdrop-blur">
            <ReportProfile username={document.username} />
          </div>
        }
      />
      <ViewTracker username={document.username} />
    </div>
  );
}
