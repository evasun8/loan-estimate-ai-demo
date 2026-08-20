from typing import Literal, Optional

from pydantic import BaseModel, Field


class EstimateRequest(BaseModel):
    home_price: float = Field(gt=0)
    down_payment_pct: float = Field(ge=0, le=100)
    loan_term_years: int = Field(gt=0)
    rate_type: Literal["fixed", "arm"] = "fixed"
    note_rate_pct: float = Field(ge=0)
    property_tax_annual: float = Field(ge=0)
    hoa_monthly: float = Field(ge=0)
    pmi_flat_rate_pct: Optional[float] = None
    home_insurance_annual: Optional[float] = 0.0
    arm_initial_period_years: Optional[int] = None
    arm_periodic_cap_pct: Optional[float] = 2.0
    arm_lifetime_cap_pct: Optional[float] = 5.0


class EstimateResponse(BaseModel):
    loan_amount: float
    monthly_pi: float
    monthly_tax: float
    monthly_hoa: float
    monthly_pmi: float
    monthly_insurance: float
    monthly_piti: float
    pmi_applicable: bool
    arm_worst_case_rate_pct: Optional[float] = None
    arm_worst_case_monthly_pi: Optional[float] = None


class ChatFormState(BaseModel):
    """Partial form state — same shape as EstimateRequest, all fields optional."""

    home_price: Optional[float] = None
    down_payment_pct: Optional[float] = None
    loan_term_years: Optional[int] = None
    rate_type: Optional[Literal["fixed", "arm"]] = None
    note_rate_pct: Optional[float] = None
    property_tax_annual: Optional[float] = None
    hoa_monthly: Optional[float] = None
    pmi_flat_rate_pct: Optional[float] = None
    home_insurance_annual: Optional[float] = None
    arm_initial_period_years: Optional[int] = None
    arm_periodic_cap_pct: Optional[float] = None
    arm_lifetime_cap_pct: Optional[float] = None


class ChatRequest(BaseModel):
    session_id: str
    message: str
    language: Literal["en", "zh"]
    current_form_state: ChatFormState = Field(default_factory=ChatFormState)


class ChatResponse(BaseModel):
    reply_text: str
    form_delta: Optional[dict] = None
    estimate: Optional[EstimateResponse] = None
    response_type: Literal["form_fill", "qa", "refusal", "advice_redirect", "clarify"]
    language: Literal["en", "zh"]


class AmortizationScheduleRequest(BaseModel):
    home_price: float = Field(gt=0)
    down_payment_pct: float = Field(ge=0, le=100)
    loan_term_years: int = Field(gt=0)
    rate_type: Literal["fixed", "arm"] = "fixed"
    note_rate_pct: float = Field(ge=0)
    property_tax_annual: float = Field(ge=0)
    hoa_monthly: float = Field(ge=0)
    pmi_flat_rate_pct: Optional[float] = None
    pmi_cancellation_threshold_pct: Optional[float] = 78.0
    extra_monthly_principal: Optional[float] = 0.0
    one_time_extra_payment: Optional[float] = 0.0
    one_time_extra_payment_period: Optional[int] = None
    recast: Optional[bool] = False


class AmortizationPeriod(BaseModel):
    period: int
    interest: float
    principal: float
    balance: float
    pmi: float


class AmortizationScheduleResponse(BaseModel):
    schedule: list[AmortizationPeriod]
    payoff_period: int
    total_interest_paid: float
    baseline_payoff_period: Optional[int] = None
    baseline_total_interest: Optional[float] = None
    months_saved: Optional[int] = None
    interest_saved: Optional[float] = None
    new_monthly_payment: Optional[float] = None


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
