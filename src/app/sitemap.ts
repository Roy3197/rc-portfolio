import type { MetadataRoute } from "next";
import { profile, projects } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: profile.siteUrl, lastModified: profile.updated, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({
      url: `${profile.siteUrl}/projects/${p.slug}`,
      lastModified: p.updated ?? profile.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
