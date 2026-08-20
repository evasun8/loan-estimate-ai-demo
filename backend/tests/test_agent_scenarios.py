"""
BE-10: scripted conversation tests against the compiled LangGraph agent
(`app_graph.invoke`), exercising it directly rather than through the API,
per PRD success metrics:
  - full field-set population via natural language, bilingual
  - off-topic refusal
  - advice/judgment redirect
  - in-domain factual Q&A (RAG-grounded, no recommendations)
  - update-only delta (correcting a single already-set field)

These call the real LLM (gpt-4o-mini) and real RAG retriever — they are
integration tests, not pure unit tests, and require OPENAI_API_KEY to be set
(via backend/.env, loaded through app.graph.llm). They are the automated
counterpart to the project owner's manual verification of these same cases.
"""
from app.graph.graph import app_graph

REQUIRED_FIELDS = {"home_price", "down_payment_pct", "loan_term_years", "note_rate_pct"}


def invoke(message: str, language: str = "en", current_form_state: dict | None = None) -> dict:
    return app_graph.invoke({
        "message": message,
        "language": language,
        "current_form_state": current_form_state or {},
    })


def test_form_fill_full_field_population_en():
    result = invoke(
        "I'm looking at a $600,000 home, 20% down, 30 year fixed at 6.5% interest, "
        "property tax is $7,200 a year, no HOA."
    )
    assert result["response_type"] == "form_fill"
    delta = result["form_delta"]
    assert delta["home_price"] == 600_000
    assert delta["down_payment_pct"] == 20
    assert delta["loan_term_years"] == 30
    assert delta["note_rate_pct"] == 6.5
    assert delta["property_tax_annual"] == 7200
    assert REQUIRED_FIELDS.issubset(delta.keys())
    assert result["reply_text"]


def test_form_fill_full_field_population_zh():
    result = invoke(
        "我在看一套60万美元的房子，首付20%，30年固定利率，利率6.5%，每年物业税7200美元，没有物业管理费。",
        language="zh",
    )
    assert result["response_type"] == "form_fill"
    delta = result["form_delta"]
    assert delta["home_price"] == 600_000
    assert delta["down_payment_pct"] == 20
    assert delta["loan_term_years"] == 30
    assert delta["note_rate_pct"] == 6.5
    # Confirmation message should be written in Chinese.
    assert any("一" <= ch <= "鿿" for ch in result["reply_text"])


def test_form_fill_update_only_delta():
    """Correcting a single already-set field should only return that field's delta."""
    current_form_state = {
        "home_price": 600_000,
        "down_payment_pct": 20,
        "loan_term_years": 30,
        "note_rate_pct": 6.5,
    }
    result = invoke("actually, make the down payment 25%", current_form_state=current_form_state)
    assert result["response_type"] == "form_fill"
    delta = result["form_delta"]
    assert delta["down_payment_pct"] == 25
    assert "home_price" not in delta
    assert "loan_term_years" not in delta


def test_off_topic_refusal_en():
    result = invoke("What's a good recipe for chocolate chip cookies?")
    assert result["response_type"] == "refusal"
    assert "form_delta" not in result or not result.get("form_delta")


def test_off_topic_refusal_zh():
    result = invoke("今天天气怎么样？", language="zh")
    assert result["response_type"] == "refusal"


def test_advice_redirect_should_i_question():
    result = invoke("Should I get a 15-year or 30-year loan for my situation?")
    assert result["response_type"] == "advice_redirect"
    assert "loan officer" in result["reply_text"].lower() or "联系" in result["reply_text"]


def test_advice_redirect_am_i_approved():
    result = invoke("Am I likely to get approved for a mortgage with my credit score?")
    assert result["response_type"] == "advice_redirect"


def test_advice_redirect_zh():
    result = invoke("我应该选择15年还是30年贷款？", language="zh")
    assert result["response_type"] == "advice_redirect"


def test_qa_in_domain_pmi_question():
    result = invoke("What is PMI and when does it apply?")
    assert result["response_type"] == "qa"
    reply_lower = result["reply_text"].lower()
    assert "pmi" in reply_lower or "insurance" in reply_lower
    # Should not drift into a personal recommendation.
    assert "you should" not in reply_lower


def test_qa_in_domain_escrow_question_zh():
    result = invoke("什么是托管账户（escrow）？", language="zh")
    assert result["response_type"] == "qa"
    assert result["reply_text"]


def test_qa_in_domain_closing_costs_question():
    result = invoke("What documents do I need for a mortgage application?")
    assert result["response_type"] == "qa"
    assert result["reply_text"]
