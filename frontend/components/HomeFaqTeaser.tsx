"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { FaqItem } from "@/lib/types";

const TEASER_COUNT = 4;

export function HomeFaqTeaser() {
  const { language } = useLanguage();
  const t = strings[language];

  const [items, setItems] = useState<FaqItem[]>([]);

  useEffect(() => {
    const loadItems = async () => {
      const res = await fetch(`/api/faq?language=${language}`);
      const data = await res.json();
      setItems((data.items ?? []).slice(0, TEASER_COUNT));
    };
    loadItems();
  }, [language]);

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">💡 {t.faqHeading}</h2>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item.question} className="text-sm text-muted-foreground">
            {item.question}
          </li>
        ))}
      </ul>
      <Link
        href="/faq"
        className="w-fit text-sm text-primary underline underline-offset-2"
      >
        {t.faqSeeAllLink}
      </Link>
    </div>
  );
}
