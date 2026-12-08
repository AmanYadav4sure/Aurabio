import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { ViewTracker } from "@/components/profile/view-tracker";
import { siteConfig } from "@/config/site";
import { normalizeHostname } from "@/lib/host";
import { getTotalProfileViews } from "@/lib/services/analytics-service";
import { resolveVerifiedDomain } from "@/lib/services/profile-service";
import { profileUrl } from "@/lib/urls";
import { absoluteAssetUrl, profileJsonLd, serializeJsonLd } from "@/lib/seo";

type PageProps = {
  params: Promise<{ host: string }>;
};

/** Resolved at request time; there is no static shell for an unknown host. */
export const instant = false;

/**
 * Custom-domain entry point. The middleware rewrites an unknown host at "/" to
 * this route; only a verified domain row that points at a published, visible,
 * active profile resolves. Everything else is a 404, so a host header can never
 * reveal another tenant's page.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { host } = await params;
  const result = await resolveVerifiedDomain(decodeURIComponent(host));

  if (!result) {
    return { title: "Page not found", robots: { index: false, follow: false } };
  }

  const { document } = result;
  const name = document.displayName || document.username;
  const description =
    document.bio || document.headline || `${name} on ${siteConfig.name}`;
  const canonical = `https://${normalizeHostname(decodeURIComponent(host))}`;
  const image = absoluteAssetUrl(document.bannerUrl || document.avatarUrl, canonical);

  return {
    title: name,
    description,
    alternates: { canonical },
    openGraph: {
      type: "profile",
      url: canonical,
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

export default async function DomainProfilePage({ params }: PageProps) {
  const { host } = await params;
  const result = await resolveVerifiedDomain(decodeURIComponent(host));

  if (!result) notFound();

  const views = await getTotalProfileViews(result.profile.id);
  const canonical = `https://${normalizeHostname(decodeURIComponent(host))}`;
  const jsonLd = profileJsonLd({
    name: result.document.displayName || result.document.username,
    username: result.document.username,
    url: canonical,
    description: result.document.bio || result.document.headline,
    image: absoluteAssetUrl(
      result.document.bannerUrl || result.document.avatarUrl,
      canonical,
    ),
    category: result.document.category,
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
        document={result.document}
        stats={{ views }}
        featured={Boolean(result.profile.is_featured)}
        fullPage
        footer={
          <p className="rounded-full bg-background/90 px-3 py-1 text-center font-mono text-[10px] text-muted-foreground shadow-sm backdrop-blur">
            Verified domain ·{" "}
            <a className="underline underline-offset-4" href={profileUrl(result.document.username)}>
              canonical profile
            </a>
          </p>
        }
      />
      <ViewTracker username={result.document.username} />
    </div>
  );
}
