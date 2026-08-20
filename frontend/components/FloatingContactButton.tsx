"use client";

import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";

interface FloatingContactButtonProps {
  onScrollToContact: () => void;
}

// Persistent, always-visible entry point to contact the loan officer,
// regardless of scroll position — a lightweight complement to the
// ContactBanner (which only appears once, near the top of the page).
// Scrolls to the full contact section rather than using a direct tel: link:
// tel: links are unreliable on desktop browsers (often a no-op without a
// configured calling app), so every "quick access" entry point lands the
// user on the full contact card instead, where the number is also printed
// as readable text and both Call/Email actions are appropriate.
export function FloatingContactButton({
  onScrollToContact,
}: FloatingContactButtonProps) {
  const { language } = useLanguage();
  const t = strings[language];

  return (
    <Button
      size="lg"
      onClick={onScrollToContact}
      className="fixed right-4 bottom-4 z-50 rounded-full shadow-lg sm:right-6 sm:bottom-6"
      aria-label={t.floatingContactAriaLabel}
    >
      <Phone className="size-4" />
      <span className="hidden sm:inline">{t.contactBannerCta}</span>
    </Button>
  );
}
