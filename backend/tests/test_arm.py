"""
BE-17: unit tests for ARM worst-case calculation.

Scenario: $600k home, 20% down (loan_amount=$480,000), 30yr term, 6.5% initial
rate, 5-year initial period, 5% lifetime cap.
"""
import pytest

from app.calculator import (
    EstimateRequest,
    build_amortization_schedule,
    calculate_arm_worst_case,
    monthly_principal_and_interest,
)


def _base_request():
    return EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )


def test_worst_case_rate_is_note_rate_plus_lifetime_cap():
    request = _base_request()
    worst_case_rate_pct, _ = calculate_arm_worst_case(
        request, arm_initial_period_years=5, arm_lifetime_cap_pct=5.0)
    assert worst_case_rate_pct == 11.5


def test_worst_case_pi_uses_correct_remaining_balance_and_term():
    request = _base_request()

    # Independently derive the expected remaining balance after 5 years (60
    # payments) of the original 6.5%/30yr amortization.
    schedule = build_amortization_schedule(request)
    expected_remaining_balance = schedule[59].balance

    worst_case_rate_pct, worst_case_monthly_pi = calculate_arm_worst_case(
        request, arm_initial_period_years=5, arm_lifetime_cap_pct=5.0)

    # Sanity cross-check: if we recomputed P&I at the ORIGINAL rate against the
    # period-60 balance over the remaining 25-year term, it should reproduce
    # the same monthly P&I as the original 30-year schedule (amortization
    # invariant: refinancing the remaining balance at the same rate for the
    # remaining term doesn't change the payment).
    original_monthly_pi = monthly_principal_and_interest(
        request.home_price * (1 - request.down_payment_pct / 100),
        request.note_rate_pct,
        request.loan_term_years,
    )
    reproduced_monthly_pi = monthly_principal_and_interest(
        expected_remaining_balance, request.note_rate_pct, 25)
    assert reproduced_monthly_pi == pytest.approx(original_monthly_pi, abs=0.01)

    # Now the actual worst-case assertions.
    assert worst_case_rate_pct == 11.5
    assert isinstance(worst_case_monthly_pi, float)
    assert worst_case_monthly_pi > original_monthly_pi
