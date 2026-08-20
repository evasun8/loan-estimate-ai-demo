"""
Known, fixed questions surfaced as clickable chips in the frontend (chat
suggestion chips, misconception chips, and the PMI/loan-type "?" buttons).

These exact strings are duplicated from frontend/lib/strings.ts — there is no
shared build step between the Python backend and TypeScript frontend, so this
list must be kept in sync BY HAND whenever a chip's question text changes on
the frontend. If a frontend chip's wording drifts out of sync with this list,
the cache simply won't match (falls back to a live LLM call) — a safe, silent
miss, not a broken one.
"""
import json
from functools import lru_cache
from pathlib import Path
from typing import Literal

Language = Literal["en", "zh"]

CACHE_FILE = Path(__file__).resolve().parent / "cache_data" / "qa_cache.json"


@lru_cache(maxsize=1)
def load_qa_cache() -> dict[str, str]:
    """Keys are '{language}::{question}', values are the cached answer."""
    if not CACHE_FILE.exists():
        return {}
    return json.loads(CACHE_FILE.read_text(encoding="utf-8"))

FIXED_QUESTIONS: list[tuple[str, Language]] = [
    # formPmiQuestion / formRateTypeQuestion ("?" hint buttons)
    ("What is PMI?", "en"),
    ("什么是PMI？", "zh"),
    ("What loan types are available?", "en"),
    ("有哪些贷款种类可以选择？", "zh"),
    # chatSuggestions
    ("How does my credit score affect my mortgage rate?", "en"),
    ("信用分数会如何影响我的贷款利率？", "zh"),
    ("What are closing costs?", "en"),
    ("交割费用（closing costs）包括哪些？", "zh"),
    ("What documents do I need to apply for a mortgage?", "en"),
    ("申请贷款需要准备哪些材料？", "zh"),
    ("I'm self-employed, how can I qualify for a mortgage?", "en"),
    ("我是自雇人士，没有W-2，怎么申请房贷？", "zh"),
    ("Can I qualify for an investment property loan based on rental income alone? What is a DSCR loan?", "en"),
    ("投资房贷款可以只靠租金收入获批吗？DSCR贷款是什么？", "zh"),
    # chatMisconceptions
    ("My family is wiring me money from overseas for my down payment, what do I need to know?", "en"),
    ("家人从国内汇钱给我付首付，需要注意什么？", "zh"),
    ("Is it possible to get a mortgage with no U.S. credit history yet?", "en"),
    ("没有美国信用记录，是否还能申请房贷？", "zh"),
    ("Do tax deductions affect mortgage eligibility for self-employed borrowers?", "en"),
    ("自雇人士报税抵扣较多，是否会影响贷款申请资格？", "zh"),
]
