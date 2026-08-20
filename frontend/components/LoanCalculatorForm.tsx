"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import type { EstimateRequest } from "@/lib/types";

interface LoanCalculatorFormProps {
  form: EstimateRequest;
  setField: <K extends keyof EstimateRequest>(
    key: K,
    value: EstimateRequest[K]
  ) => void;
  // Optional: wires a "?" hint button (e.g. next to PMI) to ask the chatbot
  // a fixed question directly, reusing the existing RAG/guardrail path.
  onAskChatQuestion?: (question: string) => void;
}

function numberOrNull(raw: string): number | null {
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

// HTML number inputs natively allow "e"/"E" (scientific notation) and "+"/"-"
// as valid intermediate keystrokes, even though none of our fields need them.
// Block them at the keydown level rather than relying on parsing, since the
// browser considers "e" a valid partial number and won't be corrected by
// controlled-value re-rendering.
function blockInvalidNumberKeys(e: React.KeyboardEvent<HTMLInputElement>) {
  if (["e", "E", "+", "-"].includes(e.key)) {
    e.preventDefault();
  }
}

// V1 fixed PMI constant, mirrors the backend default (BE-3). Read-only in the
// UI — applied automatically by the backend when down payment < 20%.
const PMI_FLAT_RATE_PCT = 0.5;

// Marks a required field's label — matches REQUIRED_FIELDS in useLoanFormState.ts.
function RequiredMark() {
  return (
    <span className="text-destructive" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

const REQUIRED_FIELDS: (keyof EstimateRequest)[] = [
  "home_price",
  "down_payment_pct",
  "loan_term_years",
  "note_rate_pct",
];

export function LoanCalculatorForm({
  form,
  setField,
  onAskChatQuestion,
}: LoanCalculatorFormProps) {
  const { language } = useLanguage();
  const t = strings[language];

  const downPaymentPct = form.down_payment_pct;
  const pmiApplicable = downPaymentPct !== null && downPaymentPct < 20;

  // Only highlight missing required fields once the user has actually started
  // filling in the form (e.g. via chat partially completing it) — don't show
  // every required field as an error on a completely blank, untouched form.
  // aria-invalid also triggers the destructive border styling already built
  // into Input/NativeSelect, so this doubles as an accessibility signal.
  const anyRequiredFilled = REQUIRED_FIELDS.some((key) => form[key] !== null);
  const isMissing = (key: keyof EstimateRequest) =>
    anyRequiredFilled && form[key] === null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="home_price">
          {t.formHomePrice}
          <RequiredMark />
        </Label>
        <Input
          id="home_price"
          type="number"
          min={0}
          inputMode="decimal"
          aria-invalid={isMissing("home_price")}
          value={form.home_price ?? ""}
          onChange={(e) => setField("home_price", numberOrNull(e.target.value))}
          onKeyDown={blockInvalidNumberKeys}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="down_payment_pct">
          {t.formDownPaymentPct}
          <RequiredMark />
        </Label>
        <Input
          id="down_payment_pct"
          type="number"
          min={0}
          max={100}
          step="0.1"
          inputMode="decimal"
          aria-invalid={isMissing("down_payment_pct")}
          value={form.down_payment_pct ?? ""}
          onChange={(e) => {
            const value = numberOrNull(e.target.value);
            setField("down_payment_pct", value);
            if (value !== null && value < 20 && form.pmi_flat_rate_pct === null) {
              setField("pmi_flat_rate_pct", PMI_FLAT_RATE_PCT);
            }
          }}
          onKeyDown={blockInvalidNumberKeys}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="loan_term_years">
          {t.formLoanTerm}
          <RequiredMark />
        </Label>
        <NativeSelect
          id="loan_term_years"
          aria-invalid={isMissing("loan_term_years")}
          value={form.loan_term_years ?? ""}
          onChange={(e) =>
            setField(
              "loan_term_years",
              e.target.value === "" ? null : Number(e.target.value)
            )
          }
        >
          <NativeSelectOption value="" disabled>
            —
          </NativeSelectOption>
          <NativeSelectOption value={15}>{t.formLoanTerm15}</NativeSelectOption>
          <NativeSelectOption value={20}>{t.formLoanTerm20}</NativeSelectOption>
          <NativeSelectOption value={30}>{t.formLoanTerm30}</NativeSelectOption>
        </NativeSelect>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1">
          <Label htmlFor="rate_type">{t.formRateType}</Label>
          {onAskChatQuestion && (
            <button
              type="button"
              onClick={() => onAskChatQuestion(t.formRateTypeQuestion)}
              aria-label={t.formRateTypeQuestionAriaLabel}
              className="flex size-4 items-center justify-center rounded-full border border-muted-foreground/50 text-[10px] leading-none text-muted-foreground hover:border-primary hover:text-primary"
            >
              ?
            </button>
          )}
        </div>
        <NativeSelect
          id="rate_type"
          value={form.rate_type ?? "fixed"}
          onChange={(e) => {
            const value = e.target.value as EstimateRequest["rate_type"];
            setField("rate_type", value);
            if (value === "arm") {
              if (form.arm_periodic_cap_pct === null) {
                setField("arm_periodic_cap_pct", 2.0);
              }
              if (form.arm_lifetime_cap_pct === null) {
                setField("arm_lifetime_cap_pct", 5.0);
              }
            }
          }}
        >
          <NativeSelectOption value="fixed">{t.formRateTypeFixed}</NativeSelectOption>
          <NativeSelectOption value="arm">{t.formRateTypeArm}</NativeSelectOption>
        </NativeSelect>
        <p className="text-xs text-muted-foreground">{t.formConventionalOnlyNote}</p>
      </div>

      {form.rate_type === "arm" && (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="arm_initial_period_years">{t.formArmInitialPeriod}</Label>
            <NativeSelect
              id="arm_initial_period_years"
              value={form.arm_initial_period_years ?? ""}
              onChange={(e) =>
                setField(
                  "arm_initial_period_years",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
            >
              <NativeSelectOption value="" disabled>
                —
              </NativeSelectOption>
              <NativeSelectOption value={5}>{t.formArmInitialPeriod5}</NativeSelectOption>
              <NativeSelectOption value={7}>{t.formArmInitialPeriod7}</NativeSelectOption>
              <NativeSelectOption value={10}>{t.formArmInitialPeriod10}</NativeSelectOption>
            </NativeSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="arm_periodic_cap_pct">{t.formArmPeriodicCap}</Label>
            <Input
              id="arm_periodic_cap_pct"
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              value={form.arm_periodic_cap_pct ?? ""}
              onChange={(e) =>
                setField("arm_periodic_cap_pct", numberOrNull(e.target.value))
              }
              onKeyDown={blockInvalidNumberKeys}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="arm_lifetime_cap_pct">{t.formArmLifetimeCap}</Label>
            <Input
              id="arm_lifetime_cap_pct"
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              value={form.arm_lifetime_cap_pct ?? ""}
              onChange={(e) =>
                setField("arm_lifetime_cap_pct", numberOrNull(e.target.value))
              }
              onKeyDown={blockInvalidNumberKeys}
            />
          </div>
        </>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note_rate_pct">
          {t.formNoteRate}
          <RequiredMark />
        </Label>
        <Input
          id="note_rate_pct"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          aria-invalid={isMissing("note_rate_pct")}
          value={form.note_rate_pct ?? ""}
          onChange={(e) =>
            setField("note_rate_pct", numberOrNull(e.target.value))
          }
          onKeyDown={blockInvalidNumberKeys}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="property_tax_annual">{t.formPropertyTax}</Label>
        <Input
          id="property_tax_annual"
          type="number"
          min={0}
          inputMode="decimal"
          placeholder="0"
          value={form.property_tax_annual ?? ""}
          onChange={(e) =>
            setField("property_tax_annual", numberOrNull(e.target.value))
          }
          onKeyDown={blockInvalidNumberKeys}
        />
        <p className="text-xs text-muted-foreground">{t.formPropertyTaxHelp}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="home_insurance_annual">{t.formHomeInsurance}</Label>
        <Input
          id="home_insurance_annual"
          type="number"
          min={0}
          inputMode="decimal"
          placeholder="0"
          value={form.home_insurance_annual ?? ""}
          onChange={(e) =>
            setField("home_insurance_annual", numberOrNull(e.target.value))
          }
          onKeyDown={blockInvalidNumberKeys}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="hoa_monthly">{t.formHoa}</Label>
        <Input
          id="hoa_monthly"
          type="number"
          min={0}
          inputMode="decimal"
          placeholder="0"
          value={form.hoa_monthly ?? ""}
          onChange={(e) =>
            setField("hoa_monthly", numberOrNull(e.target.value))
          }
          onKeyDown={blockInvalidNumberKeys}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1">
          <Label htmlFor="pmi_flat_rate_pct">{t.formPmi}</Label>
          {onAskChatQuestion && (
            <button
              type="button"
              onClick={() => onAskChatQuestion(t.formPmiQuestion)}
              aria-label={t.formPmiQuestionAriaLabel}
              className="flex size-4 items-center justify-center rounded-full border border-muted-foreground/50 text-[10px] leading-none text-muted-foreground hover:border-primary hover:text-primary"
            >
              ?
            </button>
          )}
        </div>
        <Input
          id="pmi_flat_rate_pct"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          disabled={!pmiApplicable}
          value={
            pmiApplicable
              ? form.pmi_flat_rate_pct ?? ""
              : form.pmi_flat_rate_pct ?? PMI_FLAT_RATE_PCT
          }
          onChange={(e) =>
            setField("pmi_flat_rate_pct", numberOrNull(e.target.value))
          }
          onKeyDown={blockInvalidNumberKeys}
        />
        <p className="text-xs text-muted-foreground">
          {pmiApplicable ? t.formPmiHelp : t.formPmiNotApplicable}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="pmi_cancellation_threshold_pct">
          {t.formPmiCancellationThreshold}
        </Label>
        <NativeSelect
          id="pmi_cancellation_threshold_pct"
          disabled={!pmiApplicable}
          value={form.pmi_cancellation_threshold_pct ?? 78}
          onChange={(e) =>
            setField("pmi_cancellation_threshold_pct", Number(e.target.value))
          }
        >
          <NativeSelectOption value={78}>
            {t.formPmiCancellationThreshold78}
          </NativeSelectOption>
          <NativeSelectOption value={80}>
            {t.formPmiCancellationThreshold80}
          </NativeSelectOption>
        </NativeSelect>
        <p className="text-xs text-muted-foreground">
          {t.formPmiCancellationThresholdHelp}
        </p>
      </div>
    </div>
  );
}
