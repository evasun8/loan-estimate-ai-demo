"""
BE-25: tests for the /api/learn-topics list + detail endpoints.
"""
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_list_topics_returns_all_docs_both_languages():
    for language in ("en", "zh"):
        res = client.get("/api/learn-topics", params={"language": language})
        assert res.status_code == 200
        topics = res.json()["topics"]
        assert len(topics) == 23
        assert all("slug" in t and "title" in t for t in topics)


def test_detail_returns_known_topic():
    res = client.get("/api/learn-topics/pmi", params={"language": "zh"})
    assert res.status_code == 200
    body = res.json()
    assert body["slug"] == "pmi"
    assert "PMI" in body["title"] or "私人房贷保险" in body["title"]
    assert len(body["content_markdown"]) > 100


def test_detail_404_for_unknown_slug():
    res = client.get("/api/learn-topics/not-a-real-topic", params={"language": "zh"})
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "not_found"


def test_detail_blocks_path_traversal():
    res = client.get("/api/learn-topics/..%2F..%2F..%2Fetc%2Fpasswd", params={"language": "zh"})
    assert res.status_code == 404
