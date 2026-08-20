"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EstimateRequest, EstimateResponse } from "@/lib/types";
import { postEstimate } from "@/lib/api-client";

const EMPTY_FORM: EstimateRequest = {
    home_price: null,
    down_payment_pct: null,
    loan_term_years: null,
    rate_type: "fixed",
    note_rate_pct: null,
    property_tax_annual: null,
    hoa_monthly: null,
    pmi_flat_rate_pct: null,
    home_insurance_annual: null,
    arm_initial_period_years: null,
    arm_periodic_cap_pct: null,
    arm_lifetime_cap_pct: null,
    pmi_cancellation_threshold_pct: 78,
};

const REQUIRED_FIELDS: (keyof EstimateRequest)[] = [
    'home_price',
    'down_payment_pct',
    'loan_term_years',
    'note_rate_pct',
];

function isComplete(form: EstimateRequest): boolean {
    return REQUIRED_FIELDS.every((key) => form[key] !== null && form[key] !== undefined);
}

export function useLoanFormState() {
    const  debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [formState, setFormState] = useState<EstimateRequest>(EMPTY_FORM);
    const [estimate, setEstimate] = useState<EstimateResponse |null>(null);
    const [isCalculating, setIsCalculating] = useState(false);

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }
        if(!isComplete(formState)) {
            return;
        }
        debounceRef.current = setTimeout(() => {
            setIsCalculating(true);
            // property_tax_annual/hoa_monthly/home_insurance_annual are nullable in
            // stored state (so the input can be cleared while typing), but the
            // backend requires real numbers for all three — substitute 0 only in
            // the outgoing payload, not in formState itself.
            const payload: EstimateRequest = {
                ...formState,
                property_tax_annual: formState.property_tax_annual ?? 0,
                hoa_monthly: formState.hoa_monthly ?? 0,
                home_insurance_annual: formState.home_insurance_annual ?? 0,
            };
            postEstimate(payload).then(setEstimate).catch(() => setEstimate(null)).finally(() => setIsCalculating(false));
        }, 400)
        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        }
    },[formState]);
    

    const setField = useCallback(
        <K extends keyof EstimateRequest>(key: K, value: EstimateRequest[K]) => {
            setFormState((prev) => ({
                ...prev, [key]: value
            }))
        }, []
    );

    const mergeDelta = useCallback((delta: Partial<EstimateRequest>) => {
        setFormState((prev) => ({
            ...prev,
            ...delta
        }))
    }, []);

    const resetForm = useCallback(() => {
        setFormState(EMPTY_FORM);
        setEstimate(null);
    }, []);

  return {
    form: formState,
    setField,
    mergeDelta,
    resetForm,
    estimate: isComplete(formState) ? estimate : null,
    isCalculating,
  };
}
