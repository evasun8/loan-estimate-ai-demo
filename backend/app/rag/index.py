"""
Build a lightweight, local embedding index over the RAG knowledge base docs.

Design (BE-7, resolved 2026-07-22): given the tiny V1 corpus (6 short docs x 2
languages = 12 documents total), a full vector database (Chroma/FAISS) is more
infrastructure than the content needs. Instead we embed each doc once with
OpenAI embeddings (reusing OPENAI_API_KEY already configured for the LLM),
store the resulting vectors + text in a small JSON file per language, and do
plain cosine similarity in pure Python at query time in retriever.py. This
keeps the dependency list unchanged (no chroma/faiss/numpy) and is trivially
fast for a corpus this size.

Each doc is treated as a single chunk (they're already scoped to one topic and
under 500 words), so no text-splitting step is needed for V1.

Run as a script to (re)build the index whenever rag_docs/ changes:
    python -m app.rag.index
"""
import json
import os
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
RAG_DOCS_DIR = BASE_DIR / "rag_docs"
INDEX_DATA_DIR = Path(__file__).resolve().parent / "index_data"

Language = Literal["en", "zh"]


def _load_docs(language: Language) -> list[dict]:
    docs_dir = RAG_DOCS_DIR / language
    docs = []
    for path in sorted(docs_dir.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        docs.append({"source": path.stem, "text": text})
    return docs


def build_index(language: Language) -> None:
    docs = _load_docs(language)
    if not docs:
        raise RuntimeError(f"No RAG docs found for language={language} in {RAG_DOCS_DIR / language}")

    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    vectors = embeddings.embed_documents([d["text"] for d in docs])

    INDEX_DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = INDEX_DATA_DIR / f"{language}.json"
    payload = [
        {"source": d["source"], "text": d["text"], "embedding": vec}
        for d, vec in zip(docs, vectors)
    ]
    out_path.write_text(json.dumps(payload), encoding="utf-8")
    print(f"Indexed {len(docs)} docs for language={language} -> {out_path}")


def build_all() -> None:
    for lang in ("en", "zh"):
        build_index(lang)


if __name__ == "__main__":
    build_all()
