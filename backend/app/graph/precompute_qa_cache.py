"""
Pre-computes answers for the known, fixed chip questions (see cached_qa.py)
by running each one through the real graph once, and saves the results to a
JSON file. Run at container startup (see entrypoint.sh) so the cache always
reflects the current RAG docs/prompts — same reasoning as the RAG index
itself: regenerated fresh every deploy, so it can never silently go stale.

This is a cost optimization, not a correctness one: every chip click would
otherwise re-run a full classify+retrieve+generate round-trip through OpenAI
for a question whose best answer never actually changes between users.

Run as a script:
    python -m app.graph.precompute_qa_cache
"""
import json
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from app.graph.cached_qa import FIXED_QUESTIONS  # noqa: E402
from app.graph.graph import app_graph  # noqa: E402

CACHE_DATA_DIR = Path(__file__).resolve().parent / "cache_data"
CACHE_FILE = CACHE_DATA_DIR / "qa_cache.json"


def build_cache() -> None:
    cache: dict[str, str] = {}
    for message, language in FIXED_QUESTIONS:
        # A transient failure (e.g. a network blip calling OpenAI) on any
        # single question must not crash the whole startup script — that
        # would take down the entire container over one flaky API call.
        # Worst case here is just a smaller cache (that question falls back
        # to a live LLM call later), not a broken deploy.
        try:
            result = app_graph.invoke({
                "message": message,
                "language": language,
                "current_form_state": {},
            })
        except Exception as e:
            print(f"Skipping (error: {e!r}): {message!r}")
            continue
        # Only cache questions that actually resolved to a plain QA answer —
        # if a fixed question somehow classified as something else, skip it
        # rather than cache a possibly-wrong response type.
        if result["response_type"] != "qa":
            print(f"Skipping (response_type={result['response_type']!r}): {message!r}")
            continue
        cache[f"{language}::{message}"] = result["reply_text"]

    CACHE_DATA_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_FILE.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Cached {len(cache)} fixed Q&A pairs -> {CACHE_FILE}")


if __name__ == "__main__":
    build_cache()
