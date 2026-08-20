"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RenderedMarkdown } from "@/components/RenderedMarkdown";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { LearnTopicDetailResponse } from "@/lib/types";

interface LearnTopicClientProps {
  slug: string;
  initialTopic: LearnTopicDetailResponse | null;
}

export function LearnTopicClient({ slug, initialTopic }: LearnTopicClientProps) {
  const { language } = useLanguage();
  const t = strings[language];

  // Same idea as the list page — the server already rendered "zh" (the
  // crawlable default); only fetch for other languages, never store/reset
  // "zh" data via an effect.
  const [fetchedTopic, setFetchedTopic] = useState<LearnTopicDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const topic = language === "zh" ? initialTopic : fetchedTopic;

  useEffect(() => {
    if (language === "zh") return;
    const loadTopic = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/learn-topics/${slug}?language=${language}`);
        const data = await res.json();
        setFetchedTopic(data.content_markdown ? data : null);
      } finally {
        setIsLoading(false);
      }
    };
    loadTopic();
  }, [language, slug]);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/learn" className="text-sm text-primary underline underline-offset-2">
        {t.learnBackLink}
      </Link>

      {isLoading && <p className="text-sm text-muted-foreground">{t.learnLoading}</p>}

      {!isLoading && topic && <RenderedMarkdown content={topic.content_markdown} />}

      {!isLoading && !topic && (
        <p className="text-sm text-muted-foreground">404</p>
      )}
    </div>
  );
}
