"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { LearnTopicSummary } from "@/lib/types";

interface LearnListClientProps {
  initialTopics: LearnTopicSummary[];
}

export function LearnListClient({ initialTopics }: LearnListClientProps) {
  const { language } = useLanguage();
  const t = strings[language];

  // The server already rendered the "zh" list (the crawlable default) — only
  // fetch for other languages, never store/reset "zh" data via an effect.
  const [fetchedTopics, setFetchedTopics] = useState<LearnTopicSummary[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const topics = language === "zh" ? initialTopics : fetchedTopics ?? initialTopics;

  useEffect(() => {
    if (language === "zh") return;
    const loadTopics = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/learn-topics?language=${language}`);
        const data = await res.json();
        setFetchedTopics(data.topics ?? []);
      } finally {
        setIsLoading(false);
      }
    };
    loadTopics();
  }, [language]);

  return (
    <div className="flex flex-col gap-3">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t.learnLoading}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/learn/${topic.slug}`}
                className="block rounded-md border border-border px-4 py-3 text-sm hover:border-primary hover:text-primary"
              >
                {topic.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
