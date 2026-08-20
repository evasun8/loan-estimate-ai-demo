"use client";

import { useEffect, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { RenderedMarkdown } from "@/components/RenderedMarkdown";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { FaqItem } from "@/lib/types";

interface FaqClientProps {
  initialItems: FaqItem[];
}

export function FaqClient({ initialItems }: FaqClientProps) {
  const { language } = useLanguage();
  const t = strings[language];

  // Same pattern as FE-22's /learn pages: the server already rendered "zh"
  // (the crawlable default) — only fetch for other languages.
  const [fetchedItems, setFetchedItems] = useState<FaqItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const items = language === "zh" ? initialItems : fetchedItems ?? initialItems;

  useEffect(() => {
    if (language === "zh") return;
    const loadItems = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/faq?language=${language}`);
        const data = await res.json();
        setFetchedItems(data.items ?? []);
      } finally {
        setIsLoading(false);
      }
    };
    loadItems();
  }, [language]);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{t.faqLoading}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <Collapsible key={item.question} className="rounded-md border border-border px-4 py-3">
          <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between text-left text-sm font-medium">
            {item.question}
            <span className="ml-2 text-muted-foreground">+</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <RenderedMarkdown content={item.answer} />
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
