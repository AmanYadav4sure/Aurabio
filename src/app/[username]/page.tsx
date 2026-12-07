import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheTag } from "next/cache";
import { notFound, permanentRedirect } from "next/navigation";

import { siteConfig } from "@/config/site";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import {
  getPublicProfileByUsername,
  getUsernameRedirect,
  profileCacheTag,
} from "@/lib/services/profile-service";
import { profilePath, profileUrl } from "@/lib/urls";
import { normalizeUsername } from "@/lib/username";

type PageProps = {
  params: Promise<{ username: string }>;
};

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

  return {
    title: `${name} · AuraBio`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      url,
      title: name,
      description,
      images: document.bannerUrl || document.avatarUrl || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: document.bannerUrl || document.avatarUrl || undefined,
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

  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PublicProfileContent document={result.document} />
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
}: {
  document: Parameters<typeof ProfileRenderer>[0]["document"];
}) {
  return (
    <div className="mx-auto w-full max-w-[26rem] py-6">
      <ProfileRenderer
        document={document}
        className="min-h-[70vh] rounded-2xl shadow-2xl ring-1 ring-white/10"
      />
    </div>
  );
}
