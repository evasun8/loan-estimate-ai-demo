from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.graph.cached_qa import load_qa_cache

router = APIRouter()

Language = Literal["en", "zh"]


class FaqItem(BaseModel):
    question: str
    answer: str


class FaqListResponse(BaseModel):
    items: list[FaqItem]


@router.get("/api/faq", response_model=FaqListResponse)
def list_faq(language: Language = "zh"):
    cache = load_qa_cache()
    prefix = f"{language}::"
    items = [
        FaqItem(question=key[len(prefix):], answer=answer)
        for key, answer in cache.items()
        if key.startswith(prefix)
    ]
    return FaqListResponse(items=items)
