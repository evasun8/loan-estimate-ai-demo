"""
BE-26: tests for the /api/faq endpoint, which reads from the same QA cache
built by precompute_qa_cache.py (see app/graph/cache_data/qa_cache.json).
"""
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_faq_returns_cached_items_for_language():
    res = client.get("/api/faq", params={"language": "zh"})
    assert res.status_code == 200
    items = res.json()["items"]
    assert len(items) > 0
    assert all("question" in item and "answer" in item for item in items)
    # Question keys are stored as "zh::<question>" — confirm the language
    # prefix was actually stripped, not leaked into the response.
    assert not any(item["question"].startswith("zh::") for item in items)


def test_faq_only_returns_requested_language():
    zh_items = client.get("/api/faq", params={"language": "zh"}).json()["items"]
    en_items = client.get("/api/faq", params={"language": "en"}).json()["items"]
    zh_questions = {item["question"] for item in zh_items}
    en_questions = {item["question"] for item in en_items}
    assert zh_questions.isdisjoint(en_questions)


def test_faq_gracefully_returns_empty_if_cache_missing(monkeypatch, tmp_path):
    from app.graph import cached_qa

    cached_qa.load_qa_cache.cache_clear()
    monkeypatch.setattr(cached_qa, "CACHE_FILE", tmp_path / "does_not_exist.json")
    res = client.get("/api/faq", params={"language": "zh"})
    assert res.status_code == 200
    assert res.json() == {"items": []}
    cached_qa.load_qa_cache.cache_clear()
