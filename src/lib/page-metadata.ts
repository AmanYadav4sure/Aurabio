import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

/** Keep each public page's canonical address and social URL in sync. */
export function publicPageMetadata(metadata: Metadata): Metadata {
  const path = metadata.alternates?.canonical;
  if (typeof path !== "string") return metadata;

  const url = new URL(path, siteConfig.url).toString();
  const title = typeof metadata.title === "string" ? `${metadata.title} · ${siteConfig.name}` : siteConfig.name;
  const description = typeof metadata.description === "string" ? metadata.description : siteConfig.description;

  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical: url },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      url,
      title,
      description,
      images: [`${siteConfig.url}/opengraph-image`],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
