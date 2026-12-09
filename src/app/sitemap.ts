import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

import { siteConfig } from "@/config/site";
import { getSql } from "@/lib/db";
import { profileUrl } from "@/lib/urls";

type ProfileEntry = {
  username: string;
  updated_at: string | null;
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
      select username, updated_at
      from profiles
      where is_published
        and is_visible
        and username is not null
        and coalesce(is_discoverable, true) = true
        and coalesce(moderation_status, 'active') = 'active'
      order by updated_at desc nulls last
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
          select username, updated_at
          from profiles
          where is_published and is_visible and username is not null
          order by updated_at desc nulls last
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
    },
    {
      url: `${siteConfig.url}/explore`,
    },
    {
      url: `${siteConfig.url}/features`,
    },
    {
      url: `${siteConfig.url}/templates`,
    },
    { url: `${siteConfig.url}/pricing` },
    { url: `${siteConfig.url}/comparison` },
    {
      url: `${siteConfig.url}/leaderboard`,
    },
    {
      url: `${siteConfig.url}/privacy`,
    },
    {
      url: `${siteConfig.url}/terms`,
    },
  ];

  const profiles = await publishedProfiles();

  return [
    ...staticRoutes,
    ...profiles.map((profile) => ({
      url: profileUrl(profile.username),
      lastModified: profile.updated_at ? new Date(profile.updated_at) : undefined,
    })),
  ];
}
