"use client";

import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { EstimateRequest, EstimateResponse } from "@/lib/types";

interface LoanEstimateResultsProps {
  estimate: EstimateResponse | null;
  isCalculating: boolean;
  form: EstimateRequest;
}

function formatCurrency(value: number, language: "en" | "zh"): string {
  return new Intl.NumberFormat(language === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

export function LoanEstimateResults({
  estimate,
  isCalculating,
  form,
}: LoanEstimateResultsProps) {
  const { language } = useLanguage();
  const t = strings[language];
  const fmt = (v: number) => formatCurrency(v, language);

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">🧮 {t.resultsHeading}</h2>

      {isCalculating && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          {t.resultsCalculating}
        </div>
      )}

      {!isCalculating && !estimate && (
        <p className="text-sm text-muted-foreground">{t.resultsEmptyState}</p>
      )}

      {estimate && (
        <div className="flex flex-col gap-2">
          <Row label={t.resultsLoanAmount} value={fmt(estimate.loan_amount)} />
          <Separator />
          {estimate.arm_worst_case_monthly_pi !== null &&
          estimate.arm_worst_case_rate_pct !== null ? (
            <>
              <Row
                label={t.resultsInitialPayment.replace(
                  "{n}",
                  String(form.arm_initial_period_years ?? "N")
                )}
                value={fmt(estimate.monthly_pi)}
              />
              <Row
                label={`${t.resultsWorstCasePayment} (${estimate.arm_worst_case_rate_pct}%)`}
                value={fmt(estimate.arm_worst_case_monthly_pi)}
              />
              <p className="text-xs text-muted-foreground">
                {t.resultsArmWorstCaseNote}
              </p>
              <Separator />
            </>
          ) : (
            <Row label={t.resultsMonthlyPI} value={fmt(estimate.monthly_pi)} />
          )}
          <Row label={t.resultsMonthlyTax} value={fmt(estimate.monthly_tax)} />
          <Row label={t.resultsMonthlyInsurance} value={fmt(estimate.monthly_insurance)} />
          <Row label={t.resultsMonthlyHoa} value={fmt(estimate.monthly_hoa)} />
          <Row label={t.resultsMonthlyPmi} value={fmt(estimate.monthly_pmi)} />
          <Separator />
          <div className="flex items-center justify-between rounded-md bg-primary/10 px-3 py-2 text-base font-semibold text-primary">
            <span>{t.resultsMonthlyPiti}</span>
            <span className="tabular-nums">{fmt(estimate.monthly_piti)}</span>
          </div>

          <p
            className={`mt-1 text-xs ${
              estimate.pmi_applicable
                ? "text-muted-foreground"
                : "text-success"
            }`}
          >
            {estimate.pmi_applicable
              ? t.resultsPmiApplicableNote
              : `✅ ${t.resultsPmiNotApplicableNote}`}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.resultsEstimateDisclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
