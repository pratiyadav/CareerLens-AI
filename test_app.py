import os, tempfile
from unittest.mock import patch
from fastapi.testclient import TestClient
import httpx

temp = tempfile.TemporaryDirectory()
os.environ["LOCAL_DB"] = temp.name + "/test.db"
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL", "")
os.environ["GEMINI_API_KEY"] = ""
os.environ["EMBEDDINGS"] = "0"
os.environ["DATA_DIR"] = ""
import app

client = TestClient(app.app)


def post(path, **data):
    return client.post("/api/" + path, json=data)


weights = dict(Skills=10, Growth=0, Mentorship=0, Balance=0, Global=0)


def test_health():
    assert client.get("/api/health").json()["ready"]
    assert client.get("/").status_code == 200
    assert client.get("/app.js").status_code == 200


def test_profile():
    result = post("rank", profile="AWS Docker Linux Terraform", weights=weights).json()
    assert result[0]["id"] == "tide"
    assert not result[0]["missing"]
    assert all(0 <= r["score"] <= 100 for r in result)
    assert "SQL" in next(r for r in result if r["id"] == "orbit")["missing"]


def test_weights():
    assert (
        post("rank", profile="Python", weights=dict.fromkeys(weights, 0)).status_code
        == 422
    )
    assert post("rank", profile=" ", weights=weights).status_code == 422
    assert (
        post("rank", profile="SQL", weights={**weights, "Global": -1}).status_code
        == 422
    )


def test_conflict_and_absence():
    result = post(
        "rank", profile="Python", weights={**weights, "Global": 10, "Skills": 0}
    ).json()
    rows = {r["id"]: r for r in result}
    assert rows["orbit"]["metrics"]["Balance"]["status"] == "Mixed"
    assert rows["arc"]["metrics"]["Global"]["score"] is None
    assert rows["arc"]["score"] == 50


def test_evidence():
    ans = post("ask", company="orbit", question="Work-life balance?").json()
    assert len(ans["sources"]) == 2
    assert all(
        r["company"] == "orbit" and r["text"] == app.e.sources[r["id"]]["text"]
        for r in ans["sources"]
    )
    assert not post("ask", company="orbit", question="Salary?").json()["sources"]
    assert post("ask", company="unknown", question="Salary?").status_code == 404


def test_generation(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    for citation, ok in [("[R001]", True), ("[R999]", False), ("", False)]:
        with patch(
            "app.httpx.post",
            return_value=httpx.Response(
                200,
                request=httpx.Request("POST", "https://example.org"),
                json={
                    "candidates": [
                        {"content": {"parts": [{"text": "Good feedback " + citation}]}}
                    ]
                },
            ),
        ):
            ans = post("ask", company="orbit", question="mentor?", gemini=True).json()
            assert ans["mode"].startswith("Gemini ·") == ok


def test_analytics():
    for a in ["visit", "compare", "save", "save"]:
        assert post("event", visitor="browser-123", action=a, company="fern").is_success
    data = client.get("/api/stats").json()
    assert data["converted"] == data["compared"] == 1
    assert data["counts"]["save"]["users"] == 1
