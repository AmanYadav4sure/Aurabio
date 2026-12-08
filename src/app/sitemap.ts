import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

import { siteConfig } from "@/config/site";
import { getSql } from "@/lib/db";
import { profileUrl } from "@/lib/urls";

type ProfileEntry = {
  username: string;
  published_at: string | null;
};

/**
 * Only published, visible, discoverable and active profiles are exposed. The
 * query is tolerant of an un-migrated deployment so the sitemap never fails a
 * build; moderation/discovery columns are simply absent there.
 */
async function publishedProfiles(): Promise<ProfileEntry[]> {
  "use cache";
  cacheLife("hours");

  const sql = getSql();

  try {
    return (await sql`
      select username, published_at
      from profiles
      where is_published
        and is_visible
        and username is not null
        and coalesce(is_discoverable, true) = true
        and coalesce(moderation_status, 'active') = 'active'
      order by published_at desc nulls last
      limit 5000
    `) as unknown as ProfileEntry[];
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "42703"
    ) {
      // Before prompt 34/35 migrations the discovery/moderation columns do not
      // exist; published published profiles are still indexable.
      try {
        return (await sql`
          select username, published_at
          from profiles
          where is_published and is_visible and username is not null
          order by published_at desc nulls last
          limit 5000
        `) as unknown as ProfileEntry[];
      } catch {
        return [];
      }
    }
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/explore`,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/features`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/templates`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/leaderboard`,
      changeFrequency: "daily",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const profiles = await publishedProfiles();

  return [
    ...staticRoutes,
    ...profiles.map((profile) => ({
      url: profileUrl(profile.username),
      lastModified: profile.published_at ? new Date(profile.published_at) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
