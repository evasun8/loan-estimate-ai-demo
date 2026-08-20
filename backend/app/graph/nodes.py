from typing import Literal, Optional
from pydantic import BaseModel, Field

from app.graph.llm import llm
from app.graph.state import AgentState
from app.rag.retriever import retrieve


class IntentClassification(BaseModel):
    intent: Literal["form_fill", "qa", "refusal", "advice_redirect", "clarify"] = Field(
        description="The category of the user's message.")


CLASSIFICATION_PROMPT = """
    You are a message classifier for a mortgage loan estimate assistant.
    Classify the user's message into exactly one of these categories:

    - form_fill: the user is describing concrete loan scenario details (home price, down payment, loan term, interest rate, property tax, HOA) that could update a loan estimate form. This INCLUDES short follow-up messages that only provide ONE additional field when the form already has other fields set — e.g. if the form already has home_price/down_payment_pct/loan_term_years, a message like "利率5%" or "rate 5%" is a form_fill continuation, NOT vague, because it's adding the missing piece to an already-in-progress form.
      Example (EN): "$600k home, 20% down, 30 year fixed".
      Example (ZH): "60万美元的房子，首付20%，30年固定利率".
      Example of a valid short continuation when the form already has other fields set (EN): "rate 5%", "actually make it 25% down".
      Example of a valid short continuation when the form already has other fields set (ZH): "利率5%", "首付改成25%".

    - qa: the user is asking a factual, general question about the loan process, mortgage concepts, or application steps. This INCLUDES general educational questions about the trade-offs or pros/cons of a concept, even when phrased with words like "必须/一定/总是/是否" (must/always/is it true that) — these can be answered with objective, general information (e.g. "a higher down payment reduces PMI/interest but ties up more cash") without knowing the user's personal financial details.
      Example (EN): "What is PMI?", "What documents do I need to apply?", "Is a 20% down payment required? Is a bigger down payment always better?", "What are the pros and cons of a fixed rate vs an ARM?".
      Example (ZH): "什么是PMI？", "申请贷款需要哪些材料？", "首付20%必须吗？首付越高一定更好吗？", "固定利率和ARM各有什么优缺点？".

    - advice_redirect: the user is asking for a personalized recommendation or judgment call that depends on THEIR specific situation, finances, or eligibility — not just general trade-offs. Look for phrasing like "should I", "for me", "my situation", or a question about the user's own approval odds.
      Example (EN): "Should I get a 15 or 30 year loan?", "Am I likely to get approved?", "Given my income, is this house affordable for me?".
      Example (ZH): "我应该选择15年还是30年贷款？", "我能获批贷款吗？", "以我的收入来看这个价位合适吗？".

    - refusal: the message is unrelated to loans or mortgages entirely.
      Example (EN): "What's the weather today?", "Tell me a joke".
      Example (ZH): "今天天气怎么样？", "讲个笑话".

    - clarify: the message is loan-related but too vague or incomplete to act on, AND does not fit the "short continuation" case above.
      Example (EN): "I want a loan", "can you help me?".
      Example (ZH): "我想贷款", "你能帮我吗？".

    The user's current form state (fields already set from earlier in the conversation) is: {current_form_state}
    Use this context: a short message that would be vague in isolation (e.g. just a number or rate) may actually be a valid form_fill continuation if it fills in a field the current form state is still missing. Only classify as clarify if the message is genuinely unrelated to any missing field or gives no usable information at all.

    Respond with only the category.
"""


def classify_message(state: AgentState) -> dict:
    structured_llm = llm.with_structured_output(IntentClassification)
    prompt = CLASSIFICATION_PROMPT.format(
        current_form_state=state.get("current_form_state", {})
    )
    result = structured_llm.invoke([
        {
            "role": "system",
            "content": prompt
        },
        {
            "role": "user",
            "content": state["message"]
        }
    ])

    return {"response_type": result.intent}


class FormFillExtraction(BaseModel):
    home_price: Optional[float] = Field(default=None, description="Home purchase price in dollars, e.g. 600000.")
    down_payment_pct: Optional[float] = Field(default=None, description="Down payment percentage, e.g. 20 for 20%.")
    loan_term_years: Optional[int] = Field(default=None, description="Loan term in years, e.g. 30 for 30 years.")
    note_rate_pct: Optional[float] = Field(default=None, description="Interest rate percentage, e.g. 6 for 6%.")
    property_tax_annual: Optional[float] = Field(default=None, description="Annual property tax in dollars, e.g. 7200.")
    hoa_monthly: Optional[float] = Field(default=None, description="HOA fee in dollars, e.g. 50.")
    pmi_flat_rate_pct: Optional[float] = Field(default=None, description="PMI annual rate as a percentage, if mentioned.")
    confirmation_message: str = Field(
        description=(
            "A short, natural confirmation message to show the user, written in the "
            "specified language, summarizing what was just set (e.g. 'Got it — I've set "
            "home price to $600,000, 20% down, 30-year fixed term.'). If nothing could be "
            "extracted from the message, write a brief message asking the user to clarify "
            "or provide loan details instead."
        )
    )


FORM_FILL_PROMPT = """
You extract loan scenario details from a user's message for a mortgage calculator.
    Extract only fields the user actually mentioned or clearly implied — leave everything
    else as null. Understand both English and Chinese number formats
    (e.g. "60万" means 600,000; "20%" or "20个点" means 20 percent).

    The user's current form state is: {current_form_state}
    If the user is correcting or updating a value (e.g. "actually make it 25% down"),
    extract ONLY the changed field(s) and leave every other field null — even
    fields already present in the current form state above. Do not re-emit
    values from the current form state unless the user's message explicitly
    restates or changes them in this turn.

    Write the confirmation_message in {language_name}.
"""


REQUIRED_ESTIMATE_FIELDS = ("home_price", "down_payment_pct", "loan_term_years", "note_rate_pct")

FIELD_LABELS = {
    "en": {
        "home_price": "home price",
        "down_payment_pct": "down payment %",
        "loan_term_years": "loan term",
        "note_rate_pct": "interest rate",
    },
    "zh": {
        "home_price": "房屋价格",
        "down_payment_pct": "首付比例",
        "loan_term_years": "贷款期限",
        "note_rate_pct": "利率",
    },
}

MISSING_FIELDS_REMINDER = {
    "en": "To calculate your estimate, please also provide: {fields}.",
    "zh": "为计算您的估算结果，请补充提供：{fields}。",
}


def parse_form_fill(state: AgentState) -> dict:
    structured_llm = llm.with_structured_output(FormFillExtraction)
    lang = state.get("language", "en")
    prompt = FORM_FILL_PROMPT.format(
        current_form_state=state["current_form_state"],
        language_name=LANGUAGE_NAMES[lang],
    )
    result = structured_llm.invoke([
        {
            "role": "system",
            "content": prompt
        },
        {
            "role": "user",
            "content": state["message"]
        }
    ])

    delta = result.model_dump(exclude_none=True, exclude={"confirmation_message"})
    reply_text = result.confirmation_message

    # Deterministic check (not left to the LLM) — merge the delta into the
    # existing form state and see which required fields are still missing,
    # so the user knows exactly what to provide next to get a full estimate.
    merged = {**state["current_form_state"], **delta}
    missing = [f for f in REQUIRED_ESTIMATE_FIELDS if merged.get(f) is None]
    if missing:
        labels = [FIELD_LABELS[lang][f] for f in missing]
        separator = ", " if lang == "en" else "、"
        reply_text = f"{reply_text} {MISSING_FIELDS_REMINDER[lang].format(fields=separator.join(labels))}"

    return {"form_delta": delta, "reply_text": reply_text}

RESPONSE_TEXT = {
    "refusal": {
        "en": "Hi there! I can only help with questions about the loan process and mortgage application. Please ask something related to that, or contact us directly for other inquiries.",
        "zh": "您好！我只能回答与贷款流程和房贷申请相关的问题。请提出相关问题，或直接联系我们咨询其他事项。",
    },
    "advice_redirect": {
        "en": "That's a great question, but it depends on your personal financial situation — I can't make that judgment call for you. Please contact our loan officer directly for personalized guidance.",
        "zh": "这是一个很好的问题，但它取决于您的个人财务状况——我无法为您做出这样的判断。请直接联系我们的贷款专员获取个性化指导。",
    },
    "clarify": {
        "en": "Could you tell me a bit more? For example, the home price, down payment, loan term, or interest rate you're considering.",
        "zh": "能否请您提供更多信息？例如您考虑的房屋价格、首付、贷款年限或利率。",
    },
}

def refusal_node(state: AgentState) -> dict:
    lang = state.get("language", "en")
    return {"reply_text": RESPONSE_TEXT["refusal"][lang]}

def advice_redirect_node(state: AgentState) -> dict:
    lang = state.get("language", "en")
    return {"reply_text": RESPONSE_TEXT["advice_redirect"][lang]}

def clarify_node(state: AgentState) -> dict:
    lang = state.get("language", "en")
    return {"reply_text": RESPONSE_TEXT["clarify"][lang]}


LANGUAGE_NAMES = {
    "en": "English",
    "zh": "Chinese"
}

QA_SYSTEM_PROMPT = """
You are a helpful assistant answering general questions about the mortgage loan
process and application for a licensed loan officer's website. Answer factually
and concisely, in {language_name}. Do not give personalized financial or legal
advice, and do not make eligibility/approval judgments — if the question drifts
into advice, say you can only provide general information and suggest contacting
the loan officer directly.

Base your answer strictly on the following retrieved reference material. If the
material doesn't cover the question, say you don't have information on that
specific topic and suggest contacting the loan officer directly, rather than
answering from outside knowledge.

When the reference material describes specific numeric thresholds, legal
requirements, or procedural distinctions (e.g. "automatic" vs. "requires the
borrower to request it", different rules for different loan types), preserve
those distinctions precisely and attribute each condition to its correct
trigger. Do not blend or simplify separate conditions together in a way that
could make one sound like the other (e.g. do not say a borrower "can request"
something that actually happens automatically with no action required).

Reference material:
{context}
"""

NO_CONTEXT_PLACEHOLDER = {
    "en": "(no matching reference material found)",
    "zh": "（未找到相关参考资料）",
}


def qa_node(state: AgentState) -> dict:
    lang = state.get("language", "en")
    retrieved = retrieve(state["message"], lang, k=2)
    context = (
        "\n\n---\n\n".join(f"[{d['source']}]\n{d['text']}" for d in retrieved)
        if retrieved
        else NO_CONTEXT_PLACEHOLDER[lang]
    )
    prompt = QA_SYSTEM_PROMPT.format(language_name=LANGUAGE_NAMES[lang], context=context)
    response = llm.invoke([
        {
            "role": "system",
            "content": prompt
        },
        {
            "role": "user",
            "content": state["message"]
        }
    ])
    return {"reply_text": response.content}