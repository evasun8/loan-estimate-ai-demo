from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.calculator import EstimateRequest as CalcEstimateRequest
from app.calculator import build_amortization_schedule
from app.schemas import (
    AmortizationPeriod,
    AmortizationScheduleRequest,
    AmortizationScheduleResponse,
    ErrorDetail,
    ErrorResponse,
)

router = APIRouter()


@router.post(
    "/api/amortization-schedule",
    response_model=AmortizationScheduleResponse,
    responses={400: {"model": ErrorResponse}},
)
def amortization_schedule(request: AmortizationScheduleRequest):
    prepayment_requested = bool(
        request.extra_monthly_principal
        or request.one_time_extra_payment
        or request.recast
    )

    # V1.6 (BE-24) scope-guard: prepayment/recast is fixed-rate-only per the PRD
    # decision -- ARM worst-case math doesn't compose with an extra-payment loop.
    if request.rate_type == "arm" and prepayment_requested:
        return JSONResponse(
            status_code=400,
            content=ErrorResponse(
                error=ErrorDetail(
                    code="invalid_request",
                    message="Prepayment/recast is only supported for fixed-rate loans.",
                )
            ).model_dump(),
        )

    calc_request = CalcEstimateRequest(
        home_price=request.home_price,
        down_payment_pct=request.down_payment_pct,
        loan_term_years=request.loan_term_years,
        note_rate_pct=request.note_rate_pct,
        property_tax_annual=request.property_tax_annual,
        hoa_monthly=request.hoa_monthly,
        pmi_flat_rate_pct=request.pmi_flat_rate_pct,
    )
    threshold = request.pmi_cancellation_threshold_pct
    threshold = threshold if threshold is not None else 78.0

    schedule = build_amortization_schedule(
        calc_request,
        pmi_cancellation_threshold_pct=threshold,
        extra_monthly_principal=request.extra_monthly_principal or 0.0,
        one_time_extra_payment=request.one_time_extra_payment or 0.0,
        one_time_extra_payment_period=request.one_time_extra_payment_period,
        recast=bool(request.recast),
    )

    payoff_period = len(schedule)
    total_interest_paid = round(sum(p.interest for p in schedule), 2)

    baseline_payoff_period = None
    baseline_total_interest = None
    months_saved = None
    interest_saved = None

    if prepayment_requested:
        baseline_schedule = build_amortization_schedule(
            calc_request,
            pmi_cancellation_threshold_pct=threshold,
        )
        baseline_payoff_period = len(baseline_schedule)
        baseline_total_interest = round(sum(p.interest for p in baseline_schedule), 2)
        # Not simply "0 when recast" — recast only preserves the original term
        # with respect to the lump-sum event itself. If extra_monthly_principal
        # is also nonzero, the loan can still finish early regardless of recast,
        # since that reduction happens independently every period. payoff_period
        # already reflects reality correctly, so the difference is always accurate.
        months_saved = baseline_payoff_period - payoff_period
        interest_saved = round(baseline_total_interest - total_interest_paid, 2)

    return AmortizationScheduleResponse(
        schedule=[
            AmortizationPeriod(
                period=p.period,
                interest=p.interest,
                principal=p.principal,
                balance=p.balance,
                pmi=p.pmi,
            )
            for p in schedule
        ],
        payoff_period=payoff_period,
        total_interest_paid=total_interest_paid,
        baseline_payoff_period=baseline_payoff_period,
        baseline_total_interest=baseline_total_interest,
        months_saved=months_saved,
        interest_saved=interest_saved,
        new_monthly_payment=schedule.new_monthly_payment,
    )
