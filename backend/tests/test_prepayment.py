"""
BE-23: unit tests for prepayment (extra monthly principal, one-time lump sum) and
recast support in build_amortization_schedule().

Reuses the $600k/20%down/30yr/6.5% scenario already hand-verified in
test_calculator.py / test_amortization.py (loan_amount=480,000).
"""
import pytest

from app.calculator import EstimateRequest, build_amortization_schedule


def _base_request(**overrides):
    defaults = dict(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    defaults.update(overrides)
    return EstimateRequest(**defaults)


def test_extra_monthly_principal_shortens_payoff_same_payment():
    request = _base_request()
    baseline = build_amortization_schedule(request)
    with_extra = build_amortization_schedule(request, extra_monthly_principal=500)

    assert len(with_extra) < len(baseline)

    # Payment amount is unchanged throughout -- interest + principal (minus the
    # extra) should reconstruct the same scheduled P&I as the baseline's first period.
    baseline_pi = baseline[0].interest + baseline[0].principal
    with_extra_pi = with_extra[0].interest + (with_extra[0].principal - 500)
    assert with_extra_pi == pytest.approx(baseline_pi, abs=0.01)

    total_interest_baseline = sum(p.interest for p in baseline)
    total_interest_extra = sum(p.interest for p in with_extra)
    assert total_interest_extra < total_interest_baseline

    assert abs(with_extra[-1].balance) < 1.0


def test_one_time_extra_payment_no_recast_shortens_payoff():
    request = _base_request()
    baseline = build_amortization_schedule(request)
    with_lump = build_amortization_schedule(
        request, one_time_extra_payment=50_000, one_time_extra_payment_period=60, recast=False
    )

    assert len(with_lump) < len(baseline)
    assert with_lump.new_monthly_payment is None

    # Payment amount unchanged before and after the lump sum period.
    scheduled_pi_before = with_lump[0].interest + with_lump[0].principal
    scheduled_pi_after = with_lump[60].interest + with_lump[60].principal
    assert scheduled_pi_after == pytest.approx(scheduled_pi_before, abs=0.01)

    # Balance drops by ~50,000 extra at period 60 relative to baseline.
    assert baseline[59].balance - with_lump[59].balance == pytest.approx(50_000, abs=1.0)

    assert abs(with_lump[-1].balance) < 1.0


def test_one_time_extra_payment_with_recast_keeps_original_payoff_lowers_payment():
    request = _base_request()
    baseline = build_amortization_schedule(request)
    recast_schedule = build_amortization_schedule(
        request, one_time_extra_payment=50_000, one_time_extra_payment_period=60, recast=True
    )

    # Term is NOT shortened -- same payoff_period as the baseline's own natural term.
    assert len(recast_schedule) == len(baseline)
    assert abs(recast_schedule[-1].balance) < 1.0

    assert recast_schedule.new_monthly_payment is not None

    # Payment amount is lower after the recast than before it.
    pi_before = recast_schedule[0].interest + recast_schedule[0].principal
    pi_after_scheduled = recast_schedule[60].interest + recast_schedule[60].principal
    assert pi_after_scheduled < pi_before
    assert pi_after_scheduled == pytest.approx(recast_schedule.new_monthly_payment, abs=0.01)

    # Verify the new payment is mathematically correct: amortizing the reduced
    # balance (at period 60) over the remaining original term (300 months) at the
    # new_monthly_payment should reach ~$0 by period 360 -- which is exactly what
    # recast_schedule already demonstrates, but re-derive independently here too.
    balance_at_60 = recast_schedule[59].balance
    remaining_months = 30 * 12 - 60
    monthly_rate = request.note_rate_pct / 100 / 12
    bal = balance_at_60
    for _ in range(remaining_months):
        interest = bal * monthly_rate
        principal = recast_schedule.new_monthly_payment - interest
        bal -= principal
    # Loose tolerance: balance_at_60 is the schedule's rounded (2-decimal) figure, and
    # this reconstruction compounds that rounding over 300 more periods.
    assert abs(bal) < 5.0


def test_zero_regression_default_prepayment_args_identical_to_before():
    """Calling with all-default prepayment args must be identical to pre-V1.6 behavior."""
    request = _base_request()
    explicit_defaults = build_amortization_schedule(
        request,
        pmi_cancellation_threshold_pct=78.0,
        extra_monthly_principal=0.0,
        one_time_extra_payment=0.0,
        one_time_extra_payment_period=None,
        recast=False,
    )
    implicit_defaults = build_amortization_schedule(request)

    assert len(explicit_defaults) == len(implicit_defaults) == 30 * 12
    assert explicit_defaults.new_monthly_payment is None
    for a, b in zip(explicit_defaults, implicit_defaults):
        assert a == b
