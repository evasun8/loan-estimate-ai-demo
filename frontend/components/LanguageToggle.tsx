"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageToggle() {
    const { language, setLanguage } = useLanguage();

    return (
        <button
            onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
            className="shrink-0 cursor-pointer whitespace-nowrap text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
            {language === 'en' ? "中文" : "English"}
        </button>
    )
}