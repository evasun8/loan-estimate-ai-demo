"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";

function numberOrNull(raw: string): number | null {
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

// See LoanCalculatorForm.tsx for the original rationale — HTML number inputs
// natively allow "e"/"E"/"+"/"-" as valid intermediate keystrokes; block them
// at the keydown level since controlled re-rendering won't correct them.
function blockInvalidNumberKeys(e: React.KeyboardEvent<HTMLInputElement>) {
  if (["e", "E", "+", "-"].includes(e.key)) {
    e.preventDefault();
  }
}

interface PrepaymentControlsProps {
  isArm: boolean;
  extraMonthlyPrincipal: number | null;
  setExtraMonthlyPrincipal: (value: number | null) => void;
  oneTimeExtraPayment: number | null;
  setOneTimeExtraPayment: (value: number | null) => void;
  oneTimeExtraPaymentPeriod: number | null;
  setOneTimeExtraPaymentPeriod: (value: number | null) => void;
  recast: boolean;
  setRecast: (value: boolean) => void;
}

// Prepayment/recast inputs, rendered inside the calculator card since they're
// scenario inputs like the rest of the form — their effect (payoff timeline,
// interest saved) is only visible in AmortizationSchedule further down the
// page, which reads this same lifted state via props from page.tsx.
export function PrepaymentControls({
  isArm,
  extraMonthlyPrincipal,
  setExtraMonthlyPrincipal,
  oneTimeExtraPayment,
  setOneTimeExtraPayment,
  oneTimeExtraPaymentPeriod,
  setOneTimeExtraPaymentPeriod,
  recast,
  setRecast,
}: PrepaymentControlsProps) {
  const { language } = useLanguage();
  const t = strings[language];

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">🎯 {t.prepaymentHeading}</h2>
      <div className="flex flex-col gap-3 rounded-md border p-3">
      {isArm ? (
        <p className="text-xs text-muted-foreground">
          {t.prepaymentArmDisabledNote}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="extra_monthly_principal">
              {t.prepaymentExtraMonthly}
            </Label>
            <Input
              id="extra_monthly_principal"
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="0"
              value={extraMonthlyPrincipal ?? ""}
              onChange={(e) =>
                setExtraMonthlyPrincipal(numberOrNull(e.target.value))
              }
              onKeyDown={blockInvalidNumberKeys}
            />
            <p className="text-xs text-muted-foreground">
              {t.prepaymentExtraMonthlyHelp}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="recast">{t.prepaymentRecast}</Label>
            <NativeSelect
              id="recast"
              value={recast ? "true" : "false"}
              onChange={(e) => setRecast(e.target.value === "true")}
            >
              <NativeSelectOption value="false">
                {t.prepaymentRecastNo}
              </NativeSelectOption>
              <NativeSelectOption value="true">
                {t.prepaymentRecastYes}
              </NativeSelectOption>
            </NativeSelect>
            <p className="text-xs text-muted-foreground">
              {t.prepaymentRecastHelp}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="one_time_extra_payment">{t.prepaymentOneTime}</Label>
            <Input
              id="one_time_extra_payment"
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="0"
              value={oneTimeExtraPayment ?? ""}
              onChange={(e) => {
                const value = numberOrNull(e.target.value);
                setOneTimeExtraPayment(value);
                // The lump sum is silently ignored by the backend unless a
                // period is also set (it only applies in the exact period
                // that matches). Default to month 12 so entering an amount
                // here never has zero effect without the user realizing why.
                if (
                  value !== null &&
                  value > 0 &&
                  oneTimeExtraPaymentPeriod === null
                ) {
                  setOneTimeExtraPaymentPeriod(12);
                }
              }}
              onKeyDown={blockInvalidNumberKeys}
            />
            <p className="text-xs text-muted-foreground">
              {t.prepaymentOneTimeHelp}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="one_time_extra_payment_period">
              {t.prepaymentOneTimePeriod}
            </Label>
            <Input
              id="one_time_extra_payment_period"
              type="number"
              min={1}
              inputMode="numeric"
              value={oneTimeExtraPaymentPeriod ?? ""}
              onChange={(e) =>
                setOneTimeExtraPaymentPeriod(numberOrNull(e.target.value))
              }
              onKeyDown={blockInvalidNumberKeys}
            />
            <p className="text-xs text-muted-foreground">
              {t.prepaymentOneTimePeriodHelp}
            </p>
            {oneTimeExtraPayment !== null &&
              oneTimeExtraPayment > 0 &&
              oneTimeExtraPaymentPeriod === null && (
                <p className="text-xs text-destructive">
                  {t.prepaymentOneTimeMissingPeriodWarning}
                </p>
              )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
