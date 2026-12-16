import os, pytest
import app as A

@pytest.fixture()
def client():
    A.app.config["TESTING"] = True
    A.LIMITER.reset()
    c = A.app.test_client()
    token = c.get("/api/csrf").get_json()["token"]
    c.environ_base["HTTP_X_CSRF_TOKEN"] = token
    return c

def scam(c, msg): return c.post("/api/scam", json={"message": msg}).get_json()

def test_harmless_message_is_low(client):
    assert scam(client, "Meet me for a coffee today, it was a wonderful trip")["risk_level"] == "low"

def test_upi_pin_scam_is_flagged(client):
    d = scam(client, "Refund of Rs 4,999 is pending. Enter your UPI PIN to receive the money.")
    assert d["risk_level"] in ("medium", "high", "critical")
    assert "upi" in d["codes"]

def test_legit_bank_alert_not_high(client):
    d = scam(client, "Rs 12,000 credited to your A/c XX1234 on 03-Dec. Avl bal Rs 45,210. -SBI")
    assert d["risk_level"] not in ("high", "critical")

def test_scam_response_shape(client):
    d = scam(client, "hello")
    for k in ("suspicious", "risk_level", "risk_score", "probability", "category_code", "urls", "codes", "reasons", "warning"):
        assert k in d

def test_feedback_uses_real_newlines(client):
    assert client.post("/api/feedback", json={"feedback": "line one\nline two"}).status_code == 200
    text = open(os.path.join(os.environ["SILVERCLICK_DATA_DIR"], "assistant_feedback.txt"), encoding="utf8").read()
    assert text.endswith("line one line two\n") and "\\n" not in text

def test_origin_mismatch_rejected(client):
    r = client.post("/api/scam", json={"message": "x"}, headers={"Origin": "http://evil.example"})
    assert r.status_code == 403

def test_rate_limit_returns_429(client, monkeypatch):
    monkeypatch.setenv("RATELIMIT_ENABLED", "1")
    monkeypatch.setenv("RATELIMIT_FEEDBACK", "2")
    codes = [client.post("/api/feedback", json={"feedback": "x"}).status_code for _ in range(4)]
    assert codes[:2] == [200, 200] and codes[-1] == 429
    r = client.post("/api/feedback", json={"feedback": "x"})
    assert "Retry-After" in r.headers

def test_register_login_and_progress_merge(client):
    r = client.post("/api/register", json={"username": "merge_user", "password": "password123", "display_name": "M"})
    assert r.status_code == 200
    client.post("/api/progress", json={"progress": {"scores": {"net": 80}, "completed_practices": ["wifi"], "practice_count": 2}})
    # a "new device" with empty local progress must not wipe what is stored
    client.post("/api/logout", json={})
    assert client.post("/api/login", json={"username": "merge_user", "password": "password123"}).status_code == 200
    client.post("/api/progress", json={"progress": {"scores": {}, "completed_practices": [], "practice_count": 0}})
    got = client.get("/api/progress").get_json()["progress"]
    assert got["scores"] == {"net": 80} and got["completed_practices"] == ["wifi"] and got["practice_count"] == 2

def test_wrong_password(client):
    assert client.post("/api/login", json={"username": "merge_user", "password": "nope-nope"}).status_code == 401

def test_security_headers(client):
    h = client.get("/api/status").headers
    assert "script-src 'self'" in h["Content-Security-Policy"]


def test_partial_reputation_failure_is_unknown_not_low(client, monkeypatch):
    monkeypatch.setattr(A.scam_intel, "scan_text", lambda _msg: [{
        "url": "https://example.test/", "host": "example.test", "score": 0,
        "reasons": [], "reason_codes": [],
        "reputation": {
            "checked": ["Google Safe Browsing"],
            "findings": [],
            "errors": ["URLhaus lookup unavailable"],
            "verified_clean": False,
        },
    }])
    result = scam(client, "Please review https://example.test/")
    assert result["risk_level"] == "unknown"
    assert result["suspicious"] is False
    assert "incomplete" in " ".join(result["reasons"]).lower()


def test_login_session_is_permanent(client):
    client.post("/api/register", json={
        "username": "permanent_user", "password": "password123", "display_name": "Tester"
    })
    with client.session_transaction() as sess:
        assert sess.permanent is True


def test_csrf_token_is_required(client):
    fresh = A.app.test_client()
    response = fresh.post("/api/feedback", json={"feedback": "blocked"})
    assert response.status_code == 403


def test_account_export_and_confirmed_deletion(client):
    created = client.post("/api/register", json={
        "username": "privacy_user", "password": "password123", "display_name": "Privacy"
    })
    assert created.status_code == 200
    exported = client.get("/api/account/export")
    assert exported.status_code == 200
    assert exported.get_json()["account"]["username"] == "privacy_user"
    wrong = client.post("/api/account/delete", json={"password": "incorrect-password"})
    assert wrong.status_code == 401
    deleted = client.post("/api/account/delete", json={"password": "password123"})
    assert deleted.status_code == 200
    assert client.get("/api/account").get_json()["user"] is None
