export type RateType = 'fixed' | 'arm';

export interface EstimateRequest {
    home_price: number | null;
    down_payment_pct: number | null;
    loan_term_years: number | null;
    rate_type: RateType | null;
    note_rate_pct: number | null;
    property_tax_annual: number | null;
    hoa_monthly: number | null;
    pmi_flat_rate_pct: number | null;
    home_insurance_annual: number | null;
    arm_initial_period_years: number | null;
    arm_periodic_cap_pct: number | null;
    arm_lifetime_cap_pct: number | null;
    pmi_cancellation_threshold_pct: number | null;
}

export interface EstimateResponse {
    loan_amount: number;
    monthly_pi: number;
    monthly_tax: number;
    monthly_hoa: number;
    monthly_pmi: number;
    monthly_insurance: number;
    monthly_piti: number;
    pmi_applicable: boolean;
    arm_worst_case_rate_pct: number | null;
    arm_worst_case_monthly_pi: number | null;
}

export type Language = 'en' | 'zh';

export interface ChatRequest {
    session_id: string;
    message: string;
    language: Language;
    current_form_state: Partial<EstimateRequest>;
}

export type ChatResponseType = 'form_fill' | 'qa' | 'refusal' | 'clarify' | 'advice_redirect';

export interface ChatResponse {
    reply_text: string;
    form_delta: Partial<EstimateRequest> | null;
    estimate: EstimateResponse | null;
    response_type: ChatResponseType;
    language: Language;
}

export interface AmortizationPeriod {
    period: number;
    interest: number;
    principal: number;
    balance: number;
    pmi: number;
}

// FE-20: prepayment/recast inputs, sent alongside the core EstimateRequest
// fields to `/api/amortization-schedule` only (not part of the shared
// EstimateRequest/useLoanFormState form — see AmortizationSchedule.tsx).
export interface PrepaymentFields {
    extra_monthly_principal: number;
    one_time_extra_payment: number;
    one_time_extra_payment_period: number | null;
    recast: boolean;
}

export type AmortizationScheduleRequest = EstimateRequest & Partial<PrepaymentFields>;

export interface AmortizationScheduleResponse {
    schedule: AmortizationPeriod[];
    payoff_period: number;
    total_interest_paid: number;
    baseline_payoff_period: number | null;
    baseline_total_interest: number | null;
    months_saved: number | null;
    interest_saved: number | null;
    new_monthly_payment: number | null;
}

export interface  ApiError {
    error: {
        code: string;
        message: string;
    }
}

export interface LearnTopicSummary {
    slug: string;
    title: string;
}

export interface LearnTopicListResponse {
    topics: LearnTopicSummary[];
}

export interface LearnTopicDetailResponse {
    slug: string;
    title: string;
    content_markdown: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export interface FaqListResponse {
    items: FaqItem[];
}