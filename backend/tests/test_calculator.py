"""
BE-5: regression tests formalizing hand-checked reference scenarios.

Scenario 1 and 2 below were manually hand-verified by the project owner
(spreadsheet/hand calc) prior to this file being written; scenarios 3-5 are
additional varied cases (small home + high down payment, larger loan with PMI,
zero-rate edge case) added to broaden coverage per BE-5/PRD success metric of
"3-5 representative scenarios."
"""
import pytest

from app.calculator import (
    DEFAULT_PMI_ANNUAL_RATE_PCT,
    EstimateRequest,
    calculate_estimate,
    monthly_principal_and_interest,
)


def test_scenario_1_twenty_percent_down_no_pmi():
    """$600k home, 20% down, 30yr fixed, 6.5%, $7200/yr tax, no HOA."""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    result = calculate_estimate(request)

    assert result.loan_amount == pytest.approx(480_000)
    assert result.monthly_pi == pytest.approx(3033.87, abs=0.5)
    assert result.monthly_tax == pytest.approx(600.0)
    assert result.monthly_hoa == 0
    assert result.pmi_applicable is False
    assert result.monthly_pmi == 0
    assert result.monthly_piti == pytest.approx(result.monthly_pi + 600.0, abs=0.5)


def test_scenario_1b_home_insurance_included_in_piti():
    """Same as scenario 1, plus $1200/yr home insurance (V1.5 PITI completeness fix)."""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
        home_insurance_annual=1200,
    )
    result = calculate_estimate(request)

    assert result.monthly_insurance == pytest.approx(100.0)
    assert result.monthly_piti == pytest.approx(result.monthly_pi + 600.0 + 100.0, abs=0.5)


def test_home_insurance_defaults_to_zero_when_omitted():
    """Omitting home_insurance_annual must not change monthly_piti vs pre-V1.5 behavior."""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    result = calculate_estimate(request)

    assert result.monthly_insurance == 0
    assert result.monthly_piti == pytest.approx(result.monthly_pi + 600.0, abs=0.5)


def test_scenario_2_ten_percent_down_pmi_applies():
    """$600k home, 10% down, 30yr fixed, 6.5%, $7200/yr tax, no HOA — PMI applies."""
    request = EstimateRequest(
        home_price=600_000,
        down_payment_pct=10,
        loan_term_years=30,
        note_rate_pct=6.5,
        property_tax_annual=7200,
        hoa_monthly=0,
    )
    result = calculate_estimate(request)

    loan_amount = 540_000
    assert result.loan_amount == pytest.approx(loan_amount)
    assert result.pmi_applicable is True
    # Falls back to the 0.5%/yr default PMI rate since none was supplied.
    expected_pmi = loan_amount * (DEFAULT_PMI_ANNUAL_RATE_PCT / 100) / 12
    assert result.monthly_pmi == pytest.approx(expected_pmi)
    assert result.monthly_piti == pytest.approx(
        result.monthly_pi + result.monthly_tax + result.monthly_hoa + result.monthly_pmi
    )


def test_scenario_3_small_home_large_down_payment_no_pmi():
    """$250k home, 50% down, 15yr fixed, 5%, $3000/yr tax, $100/mo HOA."""
    request = EstimateRequest(
        home_price=250_000,
        down_payment_pct=50,
        loan_term_years=15,
        note_rate_pct=5,
        property_tax_annual=3000,
        hoa_monthly=100,
    )
    result = calculate_estimate(request)

    assert result.loan_amount == pytest.approx(125_000)
    assert result.pmi_applicable is False
    assert result.monthly_pmi == 0
    assert result.monthly_hoa == 100
    assert result.monthly_tax == pytest.approx(250.0)
    assert result.monthly_piti == pytest.approx(result.monthly_pi + 250.0 + 100)


def test_scenario_4_five_percent_down_custom_pmi_rate():
    """$800k home, 5% down with an explicit non-default PMI rate (0.8%)."""
    request = EstimateRequest(
        home_price=800_000,
        down_payment_pct=5,
        loan_term_years=30,
        note_rate_pct=7.0,
        property_tax_annual=9600,
        hoa_monthly=50,
        pmi_flat_rate_pct=0.8,
    )
    result = calculate_estimate(request)

    loan_amount = 760_000
    assert result.pmi_applicable is True
    expected_pmi = loan_amount * (0.8 / 100) / 12
    assert result.monthly_pmi == pytest.approx(expected_pmi)
    assert result.monthly_pmi != pytest.approx(loan_amount * (DEFAULT_PMI_ANNUAL_RATE_PCT / 100) / 12)


def test_scenario_5_zero_percent_rate_edge_case():
    """0% note rate: P&I should reduce to a simple loan_amount / n_payments split."""
    request = EstimateRequest(
        home_price=300_000,
        down_payment_pct=20,
        loan_term_years=10,
        note_rate_pct=0,
        property_tax_annual=0,
        hoa_monthly=0,
    )
    result = calculate_estimate(request)

    loan_amount = 240_000
    assert result.monthly_pi == pytest.approx(loan_amount / (10 * 12))
    assert result.monthly_piti == pytest.approx(result.monthly_pi)


def test_monthly_principal_and_interest_matches_standard_formula():
    # $200,000 loan, 6% annual, 30 years -> ~$1,199.10/mo (well-known reference figure).
    pi = monthly_principal_and_interest(200_000, 6, 30)
    assert pi == pytest.approx(1199.10, abs=0.5)


def test_exactly_twenty_percent_down_is_not_pmi_applicable():
    """PMI applies only when down_payment_pct < 20, so exactly 20% must not trigger it."""
    request = EstimateRequest(
        home_price=400_000,
        down_payment_pct=20,
        loan_term_years=30,
        note_rate_pct=6,
        property_tax_annual=4800,
        hoa_monthly=0,
    )
    result = calculate_estimate(request)
    assert result.pmi_applicable is False
    assert result.monthly_pmi == 0
