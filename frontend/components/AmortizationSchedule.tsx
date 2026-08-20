"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLanguage } from "@/contexts/LanguageContext";
import { postAmortizationSchedule } from "@/lib/api-client";
import { strings } from "@/lib/strings";
import type {
  AmortizationScheduleResponse,
  EstimateRequest,
} from "@/lib/types";

interface AmortizationScheduleProps {
  form: EstimateRequest;
  // Prepayment/recast inputs now live in the calculator card (see
  // PrepaymentControls.tsx, rendered by page.tsx) — this component only
  // reads them to build the request payload and to gate the benefit display.
  extraMonthlyPrincipal: number | null;
  oneTimeExtraPayment: number | null;
  oneTimeExtraPaymentPeriod: number | null;
  recast: boolean;
}

const REQUIRED_FIELDS: (keyof EstimateRequest)[] = [
  "home_price",
  "down_payment_pct",
  "loan_term_years",
  "note_rate_pct",
];

const PREVIEW_MONTHS = 60; // first 5 years

function isComplete(form: EstimateRequest): boolean {
  return REQUIRED_FIELDS.every(
    (key) => form[key] !== null && form[key] !== undefined
  );
}

function formatCurrency(value: number, language: "en" | "zh"): string {
  return new Intl.NumberFormat(language === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function AmortizationSchedule({
  form,
  extraMonthlyPrincipal,
  oneTimeExtraPayment,
  oneTimeExtraPaymentPeriod,
  recast,
}: AmortizationScheduleProps) {
  const { language } = useLanguage();
  const t = strings[language];
  const fmt = (v: number) => formatCurrency(v, language);

  const [result, setResult] = useState<AmortizationScheduleResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const isArm = form.rate_type === "arm";

  const schedule = result?.schedule ?? null;

  const displayedRows = useMemo(
    () => (schedule ? (showFull ? schedule : schedule.slice(0, PREVIEW_MONTHS)) : []),
    [schedule, showFull]
  );

  const pmiApplicable =
    form.down_payment_pct !== null && form.down_payment_pct < 20;

  // Per FE-18: find the first period where PMI reaches 0 from the actual
  // fetched schedule data, rather than estimating it client-side.
  const pmiEndPeriod = useMemo(() => {
    if (!schedule) return null;
    const zeroIndex = schedule.findIndex((p) => p.pmi === 0);
    if (zeroIndex === -1) return null;
    // If PMI was never charged at all (e.g. not applicable), don't surface a note.
    const anyPmiCharged = schedule.some((p) => p.pmi > 0);
    if (!anyPmiCharged) return null;
    return schedule[zeroIndex].period;
  }, [schedule]);

  const handleFetchSchedule = useCallback(async () => {
    setIsLoading(true);
    setError(false);
    try {
      const payload = {
        ...form,
        property_tax_annual: form.property_tax_annual ?? 0,
        hoa_monthly: form.hoa_monthly ?? 0,
        // Prepayment fields are fixed-rate-only (backend 400s otherwise), so
        // omit them entirely for ARM requests rather than sending zeros.
        ...(isArm
          ? {}
          : {
              extra_monthly_principal: extraMonthlyPrincipal ?? 0,
              one_time_extra_payment: oneTimeExtraPayment ?? 0,
              one_time_extra_payment_period: oneTimeExtraPaymentPeriod,
              recast,
            }),
      };
      const res = await postAmortizationSchedule(payload);
      setResult(res);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }, [
    form,
    isArm,
    extraMonthlyPrincipal,
    oneTimeExtraPayment,
    oneTimeExtraPaymentPeriod,
    recast,
  ]);

  // Auto-load (debounced) whenever the form is complete, matching the main
  // results panel's auto-calculate behavior for consistency — the user
  // shouldn't need to know this schedule requires a separate manual step.
  // Also naturally handles refetching if the loan scenario changes after
  // the schedule was already shown (manual edit or chat-driven update),
  // since this effect re-runs on every relevant field change regardless.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!isComplete(form)) {
      return;
    }
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      handleFetchSchedule();
    }, 500);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
    // `handleFetchSchedule` already changes identity whenever `form` changes
    // (it's a useCallback depending on `form`), so depending on it here is
    // enough to re-run this effect on every relevant field change.
  }, [handleFetchSchedule, form]);

  if (!isComplete(form)) {
    return (
      <div className="flex flex-col gap-1.5">
        <h2 className="text-lg font-semibold">🗓️ {t.amortizationHeading}</h2>
        <p className="text-sm text-muted-foreground">
          {t.amortizationEmptyState}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">🗓️ {t.amortizationHeading}</h2>

      {result && !isArm && result.months_saved !== null && result.interest_saved !== null && (
        <p className="text-sm font-medium text-success">
          {t.prepaymentBenefitEarlyPayoff
            .replace("{months}", String(result.months_saved))
            .replace("{amount}", fmt(result.interest_saved))}
        </p>
      )}

      {result && !isArm && result.new_monthly_payment !== null && (
        <p className="text-sm font-medium text-success">
          {t.prepaymentBenefitRecast.replace(
            "{amount}",
            fmt(result.new_monthly_payment)
          )}
        </p>
      )}

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          {t.amortizationLoading}
        </div>
      )}

      {error && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-destructive">{t.amortizationError}</p>
          <Button variant="outline" onClick={handleFetchSchedule}>
            {t.amortizationExpandButton}
          </Button>
        </div>
      )}

      {schedule && (
        <div className="flex flex-col gap-3">
          {form.rate_type === "arm" && (
            <p className="text-xs text-muted-foreground">
              {t.amortizationArmCaveat}
            </p>
          )}
          {!showFull && (
            <p className="text-xs text-muted-foreground">
              {t.amortizationPreviewNote}
            </p>
          )}

          {pmiApplicable && pmiEndPeriod !== null && (
            <p className="text-xs text-muted-foreground">
              {t.amortizationPmiEndNote
                .replace("{period}", String(pmiEndPeriod))
                .replace("{year}", String(Math.ceil(pmiEndPeriod / 12)))}
            </p>
          )}

          <ScrollArea className="h-72 rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.amortizationPeriodCol}</TableHead>
                  <TableHead className="text-right">
                    {t.amortizationInterestCol}
                  </TableHead>
                  <TableHead className="text-right">
                    {t.amortizationPrincipalCol}
                  </TableHead>
                  <TableHead className="text-right">
                    {t.amortizationPmiCol}
                  </TableHead>
                  <TableHead className="text-right">
                    {t.amortizationBalanceCol}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedRows.map((row) => (
                  <TableRow key={row.period}>
                    <TableCell className="font-medium">{row.period}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmt(row.interest)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-bold text-success">
                      {fmt(row.principal)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmt(row.pmi)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmt(row.balance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>

          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setShowFull((v) => !v)}
          >
            {showFull ? t.amortizationCollapseButton : t.amortizationExpandButton}
          </Button>
        </div>
      )}
    </div>
  );
}
