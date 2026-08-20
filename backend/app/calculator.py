from dataclasses import dataclass
from typing import Optional

LOAN_TERM_MONTHS_PER_YEAR = 12
DEFAULT_PMI_ANNUAL_RATE_PCT = 0.5
PMI_LTV_THRESHOLD_PCT = 20


def monthly_principal_and_interest_months(loan_amount: float, annual_rate_pct: float, n_months: int) -> float:
    """
    Calculate the monthly principal and interest payment for a loan, given a term in
    whole months rather than whole years.

    Added in V1.6 (BE-23) so a mid-schedule recast can recompute the payment over the
    *remaining* original term, which is not guaranteed to be a whole number of years
    (e.g. a lump-sum prepayment at period 60 of a 360-month loan leaves 300 months
    remaining — still a whole number of years in that example, but not in general,
    e.g. a lump sum at period 61 leaves 299 months / ~24.9 years).

    :param loan_amount: The total amount of the loan (or remaining balance).
    :param annual_rate_pct: The annual interest rate as a percentage (e.g., 5 for 5%).
    :param n_months: The number of remaining monthly payments.
    :return: The monthly principal and interest payment.
    """
    monthly_rate = annual_rate_pct / 100 / 12

    if monthly_rate == 0:
        return loan_amount / n_months

    return loan_amount * (monthly_rate * (1 + monthly_rate) ** n_months) / ((1 + monthly_rate) ** n_months - 1)


def monthly_principal_and_interest(loan_amount: float, annual_rate_pct: float, term_years: int) -> float:
    """
    Calculate the monthly principal and interest payment for a loan.

    :param loan_amount: The total amount of the loan.
    :param annual_interest_rate_pct: The annual interest rate as a percentage (e.g., 5 for 5%).
    :param loan_term_years: The term of the loan in years.
    :return: The monthly principal and interest payment.
    """
    return monthly_principal_and_interest_months(loan_amount, annual_rate_pct, term_years * 12)


@dataclass
class EstimateRequest:
    home_price: float
    down_payment_pct: float
    loan_term_years: int
    note_rate_pct: float
    property_tax_annual: float
    hoa_monthly: float
    pmi_flat_rate_pct: Optional[float] = None
    home_insurance_annual: Optional[float] = 0.0


@dataclass
class EstimateResponse:
    loan_amount: float
    monthly_pi: float
    monthly_tax: float
    monthly_hoa: float
    monthly_pmi: float
    monthly_insurance: float
    monthly_piti: float
    pmi_applicable: bool


def calculate_estimate(request: EstimateRequest) -> EstimateResponse:
    loan_amount = request.home_price * (1 - (request.down_payment_pct / 100))
    monthly_pi = monthly_principal_and_interest(
        loan_amount, request.note_rate_pct, request.loan_term_years)
    monthly_tax = request.property_tax_annual / 12
    monthly_hoa = request.hoa_monthly
    monthly_insurance = (request.home_insurance_annual or 0) / 12

    pmi_applicable = request.down_payment_pct < PMI_LTV_THRESHOLD_PCT
    pmi_rate = request.pmi_flat_rate_pct if request.pmi_flat_rate_pct is not None else DEFAULT_PMI_ANNUAL_RATE_PCT
    monthly_pmi = (loan_amount * (pmi_rate / 100)) / \
        12 if pmi_applicable else 0.0

    monthly_piti = monthly_pi + monthly_tax + monthly_hoa + monthly_pmi + monthly_insurance
    return EstimateResponse(loan_amount, monthly_pi, monthly_tax, monthly_hoa, monthly_pmi, monthly_insurance, monthly_piti, pmi_applicable)


@dataclass
class AmortizationPeriod:
    period: int
    interest: float
    principal: float
    balance: float
    pmi: float


class AmortizationSchedule(list):
    """
    list[AmortizationPeriod] subclass (V1.6, BE-23) that also carries the recomputed
    post-recast monthly payment, when applicable.

    Kept as a list subclass (rather than a wrapping dataclass) so existing callers that
    treat build_amortization_schedule()'s return value as a plain list (len(), indexing,
    iteration — calculate_arm_worst_case(), the pre-V1.6 test suite) continue to work
    completely unchanged; new_monthly_payment is just an extra attribute bolted on.
    """

    new_monthly_payment: Optional[float] = None


def build_amortization_schedule(
    request: EstimateRequest,
    pmi_cancellation_threshold_pct: float = 78.0,
    extra_monthly_principal: float = 0.0,
    one_time_extra_payment: float = 0.0,
    one_time_extra_payment_period: Optional[int] = None,
    recast: bool = False,
) -> AmortizationSchedule:
    """
    Compute the full period-by-period amortization schedule for a fixed-rate loan.

    Pure function, no framework dependency (same philosophy as calculate_estimate()).
    Remaining balance is kept at full float precision through the loop and only
    rounded when building each period's returned figures, to avoid compounding
    rounding errors across up to 360 periods.

    PMI (V1.4): reuses the exact applicability/rate logic from calculate_estimate() —
    applicable only if down_payment_pct < PMI_LTV_THRESHOLD_PCT (20) at origination,
    and the flat monthly amount is based on the original loan amount (not the
    declining balance), matching calculate_estimate()'s monthly_pmi formula. Once a
    period's ending balance/home_price ratio drops to or below
    pmi_cancellation_threshold_pct/100, PMI is cancelled permanently (tracked via a
    flag, not recomputed from balance each period, to avoid float-wobble flip-flopping
    near the threshold).

    Prepayment/recast (V1.6, BE-23): `extra_monthly_principal` is added to principal
    every period, ongoing. `one_time_extra_payment` applies once, at
    `one_time_extra_payment_period`. Both clamp so the period's principal never exceeds
    the remaining balance (no overpaying past $0). The loop terminates early (fewer than
    loan_term_years*12 rows) once the balance reaches ~$0 — expected behavior, not a bug.
    If `recast=True` and the lump-sum period leaves balance > 0, the monthly payment is
    recomputed immediately afterward using the reduced balance and the remaining
    *original* term in months (via monthly_principal_and_interest_months(), since the
    remaining term is not guaranteed to be a whole number of years) — the recomputed
    payment is surfaced as `schedule.new_monthly_payment`, not just applied silently.

    IMPORTANT — zero regression: when extra_monthly_principal, one_time_extra_payment,
    and one_time_extra_payment_period are all left at their defaults, no clamping or
    early-break logic is exercised at all; the loop is byte-for-byte the same as the
    pre-V1.6 implementation.
    """
    loan_amount = request.home_price * (1 - (request.down_payment_pct / 100))
    monthly_pi = monthly_principal_and_interest(
        loan_amount, request.note_rate_pct, request.loan_term_years)
    monthly_rate = request.note_rate_pct / 100 / 12
    n_payments = request.loan_term_years * LOAN_TERM_MONTHS_PER_YEAR

    pmi_applicable = request.down_payment_pct < PMI_LTV_THRESHOLD_PCT
    pmi_rate = request.pmi_flat_rate_pct if request.pmi_flat_rate_pct is not None else DEFAULT_PMI_ANNUAL_RATE_PCT
    monthly_pmi_amount = (loan_amount * (pmi_rate / 100)) / \
        12 if pmi_applicable else 0.0
    pmi_cancelled = not pmi_applicable

    prepayment_active = bool(extra_monthly_principal) or bool(one_time_extra_payment)

    schedule = AmortizationSchedule()
    balance = loan_amount
    for period in range(1, n_payments + 1):
        interest_portion = balance * monthly_rate
        principal_portion = monthly_pi - interest_portion

        if extra_monthly_principal:
            principal_portion += extra_monthly_principal
        if one_time_extra_payment_period is not None and period == one_time_extra_payment_period:
            principal_portion += one_time_extra_payment

        if prepayment_active and principal_portion > balance:
            principal_portion = balance

        balance -= principal_portion

        if not pmi_cancelled and (balance / request.home_price) <= pmi_cancellation_threshold_pct / 100:
            pmi_cancelled = True
        period_pmi = 0.0 if pmi_cancelled else monthly_pmi_amount

        schedule.append(AmortizationPeriod(
            period=period,
            interest=round(interest_portion, 2),
            principal=round(principal_portion, 2),
            balance=round(balance, 2),
            pmi=round(period_pmi, 2),
        ))

        if (
            recast
            and one_time_extra_payment_period is not None
            and period == one_time_extra_payment_period
            and balance > 0
        ):
            remaining_months = n_payments - period
            monthly_pi = monthly_principal_and_interest_months(
                balance, request.note_rate_pct, remaining_months)
            schedule.new_monthly_payment = round(monthly_pi, 2)

        if prepayment_active and balance <= 1e-8:
            break

    return schedule


def calculate_arm_worst_case(
    request: EstimateRequest,
    arm_initial_period_years: int,
    arm_lifetime_cap_pct: float,
) -> tuple[float, float]:
    """
    Compute the Truth-in-Lending-style "worst-case" post-adjustment payment for an ARM.

    Uses the existing fixed-rate amortization engine (with the request's note_rate_pct
    as the initial rate) to find the remaining balance at the end of the initial
    fixed period, then reprices that balance at note_rate_pct + arm_lifetime_cap_pct
    over the remaining term.

    Returns (worst_case_rate_pct, worst_case_monthly_pi).
    """
    schedule = build_amortization_schedule(request)
    period_index = arm_initial_period_years * LOAN_TERM_MONTHS_PER_YEAR
    remaining_balance = schedule[period_index - 1].balance

    worst_case_rate_pct = request.note_rate_pct + arm_lifetime_cap_pct
    remaining_term_years = request.loan_term_years - arm_initial_period_years

    worst_case_monthly_pi = monthly_principal_and_interest(
        remaining_balance, worst_case_rate_pct, remaining_term_years)

    return worst_case_rate_pct, worst_case_monthly_pi
