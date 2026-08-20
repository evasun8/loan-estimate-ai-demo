from fastapi import APIRouter

from app.calculator import EstimateRequest as CalcEstimateRequest
from app.calculator import calculate_arm_worst_case, calculate_estimate
from app.graph.cached_qa import load_qa_cache
from app.graph.graph import app_graph
from app.schemas import ChatRequest, ChatResponse, EstimateResponse

router = APIRouter()

REQUIRED_ESTIMATE_FIELDS = ("home_price", "down_payment_pct", "loan_term_years", "note_rate_pct")


def _try_build_estimate(merged_form_state: dict) -> EstimateResponse | None:
    if any(merged_form_state.get(f) is None for f in REQUIRED_ESTIMATE_FIELDS):
        return None

    rate_type = merged_form_state.get("rate_type") or "fixed"
    arm_initial_period_years = merged_form_state.get("arm_initial_period_years")

    if rate_type == "arm" and arm_initial_period_years is None:
        return None

    calc_request = CalcEstimateRequest(
        home_price=merged_form_state["home_price"],
        down_payment_pct=merged_form_state["down_payment_pct"],
        loan_term_years=merged_form_state["loan_term_years"],
        note_rate_pct=merged_form_state["note_rate_pct"],
        property_tax_annual=merged_form_state.get("property_tax_annual") or 0,
        hoa_monthly=merged_form_state.get("hoa_monthly") or 0,
        pmi_flat_rate_pct=merged_form_state.get("pmi_flat_rate_pct"),
        home_insurance_annual=merged_form_state.get("home_insurance_annual") or 0,
    )
    result = calculate_estimate(calc_request)

    arm_worst_case_rate_pct = None
    arm_worst_case_monthly_pi = None
    if rate_type == "arm":
        arm_lifetime_cap_pct = merged_form_state.get("arm_lifetime_cap_pct")
        if arm_lifetime_cap_pct is None:
            arm_lifetime_cap_pct = 5.0
        arm_worst_case_rate_pct, arm_worst_case_monthly_pi = calculate_arm_worst_case(
            calc_request, arm_initial_period_years, arm_lifetime_cap_pct,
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


@router.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    current_form_state = request.current_form_state.model_dump(exclude_none=True)

    cache_key = f"{request.language}::{request.message.strip()}"
    cached_reply = load_qa_cache().get(cache_key)
    if cached_reply is not None:
        return ChatResponse(
            reply_text=cached_reply,
            form_delta=None,
            estimate=None,
            response_type="qa",
            language=request.language,
        )

    result = app_graph.invoke({
        "message": request.message,
        "language": request.language,
        "current_form_state": current_form_state,
    })

    response_type = result["response_type"]
    form_delta = result.get("form_delta") if response_type == "form_fill" else None

    estimate = None
    if response_type == "form_fill":
        merged = {**current_form_state, **(form_delta or {})}
        estimate = _try_build_estimate(merged)

    return ChatResponse(
        reply_text=result["reply_text"],
        form_delta=form_delta if form_delta else None,
        estimate=estimate,
        response_type=response_type,
        language=request.language,
    )
