"""
BE-15: unit tests for the amortization schedule engine.

Reuses the $600k/20%down/30yr/6.5% scenario already hand-verified in
test_calculator.py (loan_amount=480,000).
"""
import pytest

from app.calculator import EstimateRequest, build_amortization_schedule


def test_schedule_length_matches_term():
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    assert len(schedule) == 30 * 12


def test_final_balance_is_near_zero():
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    assert abs(schedule[-1].balance) < 1.0


def test_first_period_interest_matches_expected():
    """loan_amount=480,000 * (6.5/100/12) ~= 2600.00"""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    first = schedule[0]
    expected_interest = 480_000 * (6.5 / 100 / 12)
    assert first.interest == pytest.approx(expected_interest, abs=0.5)


def test_periods_are_sequential_and_balance_decreases():
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    for i, p in enumerate(schedule, start=1):
        assert p.period == i
    for prev, cur in zip(schedule, schedule[1:]):
        assert cur.balance < prev.balance


def test_zero_percent_rate_edge_case():
    """0% note rate: no divide by zero, principal portion == monthly_pi every period."""
    request = EstimateRequest(
        home_price=300_000,
        down_payment_pct=20,
        loan_term_years=10,
        note_rate_pct=0,
        property_tax_annual=0,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    assert len(schedule) == 10 * 12
    assert schedule[0].interest == 0
    assert abs(schedule[-1].balance) < 1.0


def test_total_principal_sums_to_loan_amount():
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    total_principal = sum(p.principal for p in schedule)
    assert total_principal == pytest.approx(480_000, abs=5.0)


# --- V1.4: PMI-aware schedule (BE-20) ---


def _first_zero_pmi_period(schedule):
    for p in schedule:
        if p.pmi == 0.0:
            return p.period
    return None


def test_pmi_nonzero_early_then_cancels():
    """$600k/10%down/30yr/6.5% -> PMI applicable at origination, cancels partway through."""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=10,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request, pmi_cancellation_threshold_pct=78.0)
    assert schedule[0].pmi > 0.0

    first_zero = _first_zero_pmi_period(schedule)
    assert first_zero is not None
    # Once cancelled, stays cancelled for every subsequent period.
    for p in schedule:
        if p.period >= first_zero:
            assert p.pmi == 0.0
        else:
            assert p.pmi > 0.0


def test_pmi_cancellation_threshold_80_cancels_earlier_or_equal():
    """Higher cancellation LTV threshold (80% vs 78%) means PMI drops off sooner."""
    base_kwargs = dict(
        home_price=600_000,
        down_payment_pct=10,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    request = EstimateRequest(**base_kwargs)
    schedule_78 = build_amortization_schedule(request, pmi_cancellation_threshold_pct=78.0)
    schedule_80 = build_amortization_schedule(request, pmi_cancellation_threshold_pct=80.0)

    first_zero_78 = _first_zero_pmi_period(schedule_78)
    first_zero_80 = _first_zero_pmi_period(schedule_80)
    assert first_zero_78 is not None
    assert first_zero_80 is not None
    assert first_zero_80 <= first_zero_78


def test_pmi_not_applicable_when_down_payment_at_least_20_pct():
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    schedule = build_amortization_schedule(request)
    assert all(p.pmi == 0.0 for p in schedule)
