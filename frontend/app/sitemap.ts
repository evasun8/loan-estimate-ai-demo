import type { MetadataRoute } from "next";
import type { LearnTopicListResponse } from "@/lib/types";
import { siteConfig } from "@/lib/site.config";

const SITE_URL = siteConfig.siteUrl;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await fetch(`${process.env.BACKEND_URL}/api/learn-topics?language=zh`, {
    cache: "no-store",
  });
  const data: LearnTopicListResponse = res.ok ? await res.json() : { topics: [] };

  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/learn`, priority: 0.8 },
    { url: `${SITE_URL}/faq`, priority: 0.8 },
    ...data.topics.map((topic) => ({
      url: `${SITE_URL}/learn/${topic.slug}`,
      priority: 0.6,
    })),
  ];
}
