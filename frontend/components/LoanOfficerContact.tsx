"use client";

import { forwardRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/ContactForm";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import { siteConfig } from "@/lib/site.config";

// TODO(project owner): bio and licensed state(s) are still placeholders. See
// TASKS_FRONTEND.md Open Questions #3.
export const PHONE = siteConfig.phone;
export const PHONE_TEL = siteConfig.phoneTel;
export const EMAIL = siteConfig.email;
const WEBSITE_URL = siteConfig.websiteUrl;
const WEBSITE_DISPLAY = siteConfig.websiteDisplay;
const CALENDLY_URL = siteConfig.calendlyUrl;
const NMLS_ID = siteConfig.nmlsId;
const COMPANY_NMLS_ID = siteConfig.companyNmlsId;

export const LoanOfficerContact = forwardRef<HTMLDivElement>(
  function LoanOfficerContact(_props, ref) {
    const { language } = useLanguage();
    const t = strings[language];

    return (
      <div ref={ref} className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">📞 {t.contactHeading}</h2>

        <Card className="border-primary/20 bg-secondary/20">
          <CardContent className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Left column: identity & trust signals */}
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Avatar className="size-16">
                    <AvatarFallback className="text-lg">
                      {siteConfig.nameInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{siteConfig.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {t.contactTitle} · {siteConfig.companyName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.contactNmlsLabel} {NMLS_ID} {t.contactCompanyNmlsLabel}{" "}
                      {COMPANY_NMLS_ID}
                    </p>
                  </div>
                </div>

                <p className="text-sm">{t.contactBio}</p>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{t.contactBadgeCompetitiveRates}</Badge>
                  <Badge variant="secondary">{t.contactBadgeChineseService}</Badge>
                  <Badge variant="secondary">{t.contactBadgeLowerClosingCosts}</Badge>
                  <Badge variant="secondary">{t.contactBadgeComplexCases}</Badge>
                  <Badge variant="outline">{t.contactAvailability}</Badge>
                </div>
              </div>

              {/* Right column: contact channels & CTA */}
              <div className="flex flex-col gap-3 sm:border-l sm:border-border sm:pl-6">
                {/* Order is language-aware: WeChat is the primary channel for
                    Chinese-speaking visitors, but rarely used by English
                    speakers — for English, phone/email lead instead. */}
                {language === "zh" && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{t.contactWeChatLabel}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.wechatQrSrc}
                      alt={t.contactWeChatQrAlt}
                      className="size-20 shrink-0 rounded-md border border-border object-contain"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1 text-sm">
                  <span>
                    {t.contactPhoneLabel}: {PHONE}
                  </span>
                  <span>
                    {t.contactEmailLabel}: {EMAIL}
                  </span>
                  <span>
                    {t.contactWebsiteLabel}:{" "}
                    <a
                      href={WEBSITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-2"
                    >
                      {WEBSITE_DISPLAY}
                    </a>
                  </span>
                </div>

                {language === "en" && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{t.contactWeChatLabel}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.wechatQrSrc}
                      alt={t.contactWeChatQrAlt}
                      className="size-20 shrink-0 rounded-md border border-border object-contain"
                    />
                  </div>
                )}

                <Separator className="my-1" />

                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                      {t.contactBookConsultationButton}
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href={`tel:${PHONE_TEL}`}>{t.contactCallButton}</a>
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <ContactForm />
          </CardContent>
        </Card>

        {/* Compact single-line banner — secondary CTA for realtors, kept lightweight so it doesn't compete with the primary contact card. */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-accent bg-accent/10 px-4 py-2.5">
          <p className="text-sm text-muted-foreground">
            🤝 {t.contactRealtorHeading} {t.contactRealtorBody}
          </p>
          <Button asChild variant="secondary" size="sm" className="shrink-0">
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
              {t.contactRealtorCta}
            </a>
          </Button>
        </div>
      </div>
    );
  }
);
