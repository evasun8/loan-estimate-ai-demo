import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearnTopicClient } from "./LearnTopicClient";
import type { LearnTopicDetailResponse } from "@/lib/types";
import { siteConfig } from "@/lib/site.config";

async function fetchTopic(slug: string): Promise<LearnTopicDetailResponse | null> {
  const res = await fetch(
    `${process.env.BACKEND_URL}/api/learn-topics/${encodeURIComponent(slug)}?language=zh`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = await fetchTopic(slug);
  if (!topic) {
    return { title: "未找到该主题 | 贷款计算器" };
  }
  return {
    title: `${topic.title} | 贷款计算器 by ${siteConfig.name}`,
    description: `${topic.title} — 由持牌贷款专员 ${siteConfig.name}（NMLS #${siteConfig.nmlsId}）提供。`,
  };
}

export default async function LearnTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await fetchTopic(slug);

  if (!topic) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-8">
      <LearnTopicClient slug={slug} initialTopic={topic} />
    </main>
  );
}
