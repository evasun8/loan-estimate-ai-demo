import type { Metadata } from "next";
import Link from "next/link";
import { FaqClient } from "./FaqClient";
import type { FaqItem, FaqListResponse } from "@/lib/types";
import { siteConfig } from "@/lib/site.config";

export const metadata: Metadata = {
  title: `常见问题 | 贷款计算器 by ${siteConfig.name}`,
  description: `关于PMI、信用评分、首付、自雇人士贷款等常见房贷问题解答 — 由持牌贷款专员 ${siteConfig.name}（NMLS #${siteConfig.nmlsId}）提供。`,
};

async function fetchFaqItems(): Promise<FaqItem[]> {
  const res = await fetch(`${process.env.BACKEND_URL}/api/faq?language=zh`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data: FaqListResponse = await res.json();
  return data.items;
}

// Structured data (schema.org FAQPage) expects plain text, not markdown —
// strip the handful of markdown constructs our content actually uses
// (bold, list markers) before embedding it invisibly in the page's <head>.
// The visible page still renders the real markdown via RenderedMarkdown.
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\n{2,}/g, " ")
    .replace(/\n/g, " ")
    .trim();
}

export default async function FaqPage() {
  const items = await fetchFaqItems();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripMarkdown(item.answer),
      },
    })),
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-8">
      <script
        type="application/ld+json"
        // Escape "</" so content can never prematurely close this script tag
        // (defense in depth — content is backend-owned, not user input, but
        // cheap to guard against regardless).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/<\//g, "<\\/") }}
      />
      <div>
        <h1 className="text-2xl font-bold text-primary">常见问题</h1>
        <Link href="/" className="text-sm text-primary underline underline-offset-2">
          ← 返回首页
        </Link>
      </div>
      <FaqClient initialItems={items} />
    </main>
  );
}
