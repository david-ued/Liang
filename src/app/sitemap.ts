import type { MetadataRoute } from "next";

import { siteUrl } from "@/sanity/env";
import { sanityFetch } from "@/sanity/fetch";
import { collectionSlugsQuery, workSlugsQuery } from "@/sanity/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [workSlugs, collectionSlugs] = await Promise.all([
    sanityFetch<string[]>({ query: workSlugsQuery, fallback: [] }),
    sanityFetch<string[]>({ query: collectionSlugsQuery, fallback: [] }),
  ]);

  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    ...workSlugs.map((slug) => ({
      url: `${siteUrl}/work/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...collectionSlugs.map((slug) => ({
      url: `${siteUrl}/collection/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
