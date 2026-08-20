from fastapi import APIRouter, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.calculator import EstimateRequest as CalcEstimateRequest
from app.calculator import calculate_arm_worst_case, calculate_estimate
from app.schemas import ErrorDetail, ErrorResponse, EstimateRequest, EstimateResponse

router = APIRouter()


@router.post("/api/estimate", response_model=EstimateResponse, responses={400: {"model": ErrorResponse}})
def estimate(request: EstimateRequest):
    if request.rate_type == "arm" and request.arm_initial_period_years is None:
        return JSONResponse(
            status_code=400,
            content=ErrorResponse(
                error=ErrorDetail(
                    code="missing_arm_initial_period_years",
                    message="arm_initial_period_years is required when rate_type is 'arm'.",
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
        home_insurance_annual=request.home_insurance_annual,
    )
    result = calculate_estimate(calc_request)

    arm_worst_case_rate_pct = None
    arm_worst_case_monthly_pi = None
    if request.rate_type == "arm":
        arm_worst_case_rate_pct, arm_worst_case_monthly_pi = calculate_arm_worst_case(
            calc_request,
            request.arm_initial_period_years,
            request.arm_lifetime_cap_pct if request.arm_lifetime_cap_pct is not None else 5.0,
        )

    return EstimateResponse(
        loan_amount=result.loan_amount,
        monthly_pi=result.monthly_pi,
        monthly_tax=result.monthly_tax,
        monthly_hoa=result.monthly_hoa,
        monthly_pmi=result.monthly_pmi,
        monthly_insurance=result.monthly_insurance,
        monthly_piti=result.monthly_piti,
        pmi_applicable=result.pmi_applicable,
        arm_worst_case_rate_pct=arm_worst_case_rate_pct,
        arm_worst_case_monthly_pi=arm_worst_case_monthly_pi,
    )
