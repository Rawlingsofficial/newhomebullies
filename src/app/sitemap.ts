import type { MetadataRoute } from "next";
import { posts } from "@/content/blog";
import { getSiteData } from "@/lib/data";

const base = process.env.URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { puppies } = await getSiteData();
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, priority: 0.7 })),
    ...puppies
      .filter((p) => p.status !== "sold")
      .map((p) => ({ url: `${base}/puppies/${p.id}`, changeFrequency: "daily" as const, priority: 0.9 })),
  ];
}
