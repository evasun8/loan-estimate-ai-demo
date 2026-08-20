from pathlib import Path
from typing import Literal

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.schemas import ErrorDetail, ErrorResponse

router = APIRouter()

RAG_DOCS_DIR = Path(__file__).resolve().parent.parent.parent / "rag_docs"

Language = Literal["en", "zh"]


class LearnTopicSummary(BaseModel):
    slug: str
    title: str


class LearnTopicListResponse(BaseModel):
    topics: list[LearnTopicSummary]


class LearnTopicDetailResponse(BaseModel):
    slug: str
    title: str
    content_markdown: str


def _extract_title(content: str) -> str:
    first_line = content.strip().splitlines()[0] if content.strip() else ""
    return first_line.lstrip("#").strip() or first_line


@router.get("/api/learn-topics", response_model=LearnTopicListResponse)
def list_learn_topics(language: Language = "zh"):
    docs_dir = RAG_DOCS_DIR / language
    topics = []
    for path in sorted(docs_dir.glob("*.md")):
        content = path.read_text(encoding="utf-8")
        topics.append(LearnTopicSummary(slug=path.stem, title=_extract_title(content)))
    return LearnTopicListResponse(topics=topics)


@router.get(
    "/api/learn-topics/{slug}",
    response_model=LearnTopicDetailResponse,
    responses={404: {"model": ErrorResponse}},
)
def get_learn_topic(slug: str, language: Language = "zh"):
    docs_dir = (RAG_DOCS_DIR / language).resolve()
    doc_path = (docs_dir / f"{slug}.md").resolve()
    # Defense against path traversal via a crafted slug (e.g. "../../.env")
    # — confirm the resolved path is still actually inside docs_dir before
    # ever touching the filesystem based on user input.
    if docs_dir not in doc_path.parents or not doc_path.exists():
        return JSONResponse(
            status_code=404,
            content=ErrorResponse(
                error=ErrorDetail(
                    code="not_found",
                    message=f"No topic found for slug={slug!r}, language={language!r}.",
                )
            ).model_dump(),
        )
    content = doc_path.read_text(encoding="utf-8")
    return LearnTopicDetailResponse(slug=slug, title=_extract_title(content), content_markdown=content)
