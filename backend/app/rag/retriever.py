"""
Retrieval function over the local JSON embedding index built by index.py.

Loads the per-language index lazily and caches it in memory per process.
Uses plain cosine similarity (no vector DB dependency needed for a ~6-doc
corpus per language). Falls back gracefully (returns an empty list) if the
index hasn't been built yet, rather than raising, so qa_node can degrade to
general-knowledge answering instead of crashing.
"""
import json
import math
from functools import lru_cache
from pathlib import Path
from typing import Literal

from langchain_openai import OpenAIEmbeddings

INDEX_DATA_DIR = Path(__file__).resolve().parent / "index_data"

Language = Literal["en", "zh"]


@lru_cache(maxsize=None)
def _load_index(language: Language) -> list[dict]:
    path = INDEX_DATA_DIR / f"{language}.json"
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _embedder() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(model="text-embedding-3-small")


def _cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def retrieve(query: str, language: Language, k: int = 2) -> list[dict]:
    """
    Return the top-k most relevant docs for `query` in the given language, as
    a list of {"source": str, "text": str, "score": float}, highest score first.
    Returns [] if the index hasn't been built for that language.
    """
    docs = _load_index(language)
    if not docs:
        return []

    query_vec = _embedder().embed_query(query)
    scored = [
        {"source": d["source"], "text": d["text"], "score": _cosine_similarity(query_vec, d["embedding"])}
        for d in docs
    ]
    scored.sort(key=lambda d: d["score"], reverse=True)
    return scored[:k]
