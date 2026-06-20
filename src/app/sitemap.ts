import type { MetadataRoute } from "next";
import { getAllStories, getDolls, getCrochetItems, getAllTags } from "@/lib/config";

/**
 * Dynamic sitemap.xml generation.
 * Includes all stories, dolls, crochet items, and tag pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://anascompendium.com";

  const stories = getAllStories().map((story) => ({
    url: `${baseUrl}/stories/${story.slug}`,
    lastModified: story.published_date,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const dolls = getDolls().map((doll) => ({
    url: `${baseUrl}/dolls/${doll.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const crochet = getCrochetItems().map((item) => ({
    url: `${baseUrl}/crochet/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const tags = getAllTags().map((tag) => ({
    url: `${baseUrl}/tags/${tag}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/stories`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/dolls`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/crochet`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    ...stories,
    ...dolls,
    ...crochet,
    ...tags,
  ];
}
