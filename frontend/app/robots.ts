import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site.config";

// Live as of 2026-08-19 (employer-approved public promotion — see
// DEPLOYMENT_NOTES.md). Explicitly allows named AI crawlers, not just
// generic search engines — relevant to the GEO strategy discussed in
// PORTFOLIO_PLAN.md, since some of these otherwise default to more
// conservative crawling behavior.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "anthropic-ai", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
