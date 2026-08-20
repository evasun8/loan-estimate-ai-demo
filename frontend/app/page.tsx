"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { AmortizationSchedule } from "@/components/AmortizationSchedule";
import { FloatingContactButton } from "@/components/FloatingContactButton";
import { HomeFaqTeaser } from "@/components/HomeFaqTeaser";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LoanCalculatorForm } from "@/components/LoanCalculatorForm";
import { LoanEstimateResults } from "@/components/LoanEstimateResults";
import { ChatPanel, type ChatPanelHandle } from "@/components/ChatPanel";
import { LoanOfficerContact } from "@/components/LoanOfficerContact";
import { PrepaymentControls } from "@/components/PrepaymentControls";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLoanFormState } from "@/hooks/useLoanFormState";
import { strings } from "@/lib/strings";

export default function Home() {
  const { language } = useLanguage();
  const t = strings[language];
  const { form, setField, mergeDelta, resetForm, estimate, isCalculating } =
    useLoanFormState();

  // Prepayment/recast inputs live here (not in useLoanFormState) since they're
  // schedule-specific, not part of the core loan scenario shared with chat —
  // lifted to this level so both PrepaymentControls (rendered in the
  // calculator card) and AmortizationSchedule (further down) share the same
  // values.
  const [extraMonthlyPrincipal, setExtraMonthlyPrincipal] = useState<
    number | null
  >(null);
  const [oneTimeExtraPayment, setOneTimeExtraPayment] = useState<
    number | null
  >(null);
  const [oneTimeExtraPaymentPeriod, setOneTimeExtraPaymentPeriod] = useState<
    number | null
  >(null);
  const [recast, setRecast] = useState(false);

  const contactRef = useRef<HTMLDivElement>(null);
  const scrollToContact = useCallback(() => {
    contactRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const chatRef = useRef<ChatPanelHandle>(null);
  const chatCardRef = useRef<HTMLDivElement>(null);
  const askChatQuestion = useCallback((question: string) => {
    chatCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    chatRef.current?.askQuestion(question);
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center bg-gradient-to-b from-blue-50 via-background to-background dark:from-background dark:via-background dark:to-background">
      <main className="flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-8">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-primary">{t.appTitle}</h1>
            <p className="text-sm text-muted-foreground">{t.appTagline}</p>
            <nav className="mt-1 flex gap-3 text-xs">
              <Link href="/learn" className="text-primary underline underline-offset-2">
                {t.navLearnLink}
              </Link>
              <Link href="/faq" className="text-primary underline underline-offset-2">
                {t.navFaqLink}
              </Link>
            </nav>
          </div>
          <LanguageToggle />
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
          <Card className="border-accent/60 bg-accent/20">
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">💰 {t.calculatorHeading}</h2>
                <Button variant="default" size="sm" onClick={resetForm}>
                  {t.resetFormButton}
                </Button>
              </div>
              <LoanCalculatorForm
                form={form}
                setField={setField}
                onAskChatQuestion={askChatQuestion}
              />
              <PrepaymentControls
                isArm={form.rate_type === "arm"}
                extraMonthlyPrincipal={extraMonthlyPrincipal}
                setExtraMonthlyPrincipal={setExtraMonthlyPrincipal}
                oneTimeExtraPayment={oneTimeExtraPayment}
                setOneTimeExtraPayment={setOneTimeExtraPayment}
                oneTimeExtraPaymentPeriod={oneTimeExtraPaymentPeriod}
                setOneTimeExtraPaymentPeriod={setOneTimeExtraPaymentPeriod}
                recast={recast}
                setRecast={setRecast}
              />
            </CardContent>
          </Card>

          <div className="flex h-full flex-col gap-6">
            <Card className="flex-1 border-primary/20 bg-secondary/30">
              <CardContent className="flex h-full min-h-40 flex-col">
                <LoanEstimateResults
                  estimate={estimate}
                  isCalculating={isCalculating}
                  form={form}
                />
              </CardContent>
            </Card>

            <Card ref={chatCardRef}>
              <CardContent className="h-[28rem]">
                <ChatPanel
                  ref={chatRef}
                  currentFormState={form}
                  mergeDelta={mergeDelta}
                  onScrollToContact={scrollToContact}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="border-secondary/40 bg-secondary/20">
          <CardContent>
            <AmortizationSchedule
              form={form}
              extraMonthlyPrincipal={extraMonthlyPrincipal}
              oneTimeExtraPayment={oneTimeExtraPayment}
              oneTimeExtraPaymentPeriod={oneTimeExtraPaymentPeriod}
              recast={recast}
            />
          </CardContent>
        </Card>

        <Card className="border-accent/40 bg-accent/10">
          <CardContent>
            <HomeFaqTeaser />
          </CardContent>
        </Card>

        <LoanOfficerContact ref={contactRef} />
      </main>

      <FloatingContactButton onScrollToContact={scrollToContact} />
    </div>
  );
}
