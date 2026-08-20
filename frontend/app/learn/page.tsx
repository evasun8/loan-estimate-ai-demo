import type { Metadata } from "next";
import Link from "next/link";
import { LearnListClient } from "./LearnListClient";
import type { LearnTopicListResponse } from "@/lib/types";
import { siteConfig } from "@/lib/site.config";

export const metadata: Metadata = {
  title: `房贷知识库 | 贷款计算器 by ${siteConfig.name}`,
  description: `了解PMI、FHA、VA、信用评分、交割费用等房贷相关知识 — 由持牌贷款专员 ${siteConfig.name}（NMLS #${siteConfig.nmlsId}）提供。`,
};

async function fetchTopics(): Promise<LearnTopicListResponse> {
  const res = await fetch(`${process.env.BACKEND_URL}/api/learn-topics?language=zh`, {
    cache: "no-store",
  });
  if (!res.ok) return { topics: [] };
  return res.json();
}

export default async function LearnPage() {
  const { topics } = await fetchTopics();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold text-primary">房贷知识库</h1>
        <Link href="/" className="text-sm text-primary underline underline-offset-2">
          ← 返回首页
        </Link>
      </div>
      <LearnListClient initialTopics={topics} />
    </main>
  );
}
