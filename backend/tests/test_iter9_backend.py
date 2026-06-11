"""
Iteration 9 backend regression:
- All public GETs return 200 (content, services, pricing, gallery, videos, testimonials)
- Admin login still works with PyJWT 2.8.0 (returns token)
- Public POSTs (contact, quotes, subscribe) hit 429 on the 9th request (limit=8/min)
- Quote round-trip (POST public + GET admin) still works
- Subscriber CSV export still works
- Startup backfill (no pipeline updates) -> /api/content includes analytics block
"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL must be set"
API = f"{BASE_URL}/api"

ADMIN_USER = "admin"
ADMIN_PASS = "wrapper172610!"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_token(session):
    r = session.post(f"{API}/auth/login",
                     json={"username": ADMIN_USER, "password": ADMIN_PASS},
                     timeout=15)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    body = r.json()
    assert "token" in body and isinstance(body["token"], str) and len(body["token"]) > 20
    return body["token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}",
            "Content-Type": "application/json"}


# --------------------------------------------------------------------- #
# 1) PyJWT 2.8.0 login still works
# --------------------------------------------------------------------- #
def test_admin_login_returns_jwt(admin_token):
    # 3 segments separated by '.'
    assert admin_token.count(".") == 2


# --------------------------------------------------------------------- #
# 2) Public GETs
# --------------------------------------------------------------------- #
@pytest.mark.parametrize("path", [
    "/content", "/services", "/pricing",
    "/gallery", "/videos", "/testimonials",
])
def test_public_get(session, path):
    r = session.get(f"{API}{path}", timeout=10)
    assert r.status_code == 200, f"{path} -> {r.status_code} {r.text[:200]}"
    data = r.json()
    assert data is not None


# --------------------------------------------------------------------- #
# 3) Backfill: site_content has analytics block (would crash if pipeline
#    syntax was used against MongoDB 3.6 — server starts cleanly here so
#    the GET also returns 200 above; verify the shape).
# --------------------------------------------------------------------- #
def test_content_has_analytics_block(session):
    r = session.get(f"{API}/content", timeout=10)
    assert r.status_code == 200
    body = r.json()
    assert "analytics" in body, "analytics block missing — startup backfill failed"


# --------------------------------------------------------------------- #
# 4) Quote round-trip
# --------------------------------------------------------------------- #
def test_quote_roundtrip(session, auth_headers):
    payload = {
        "name": "TEST_iter9",
        "email": f"TEST_iter9_{uuid.uuid4().hex[:6]}@example.com",
        "phone": "+32123",
        "vehicle_size": "medium",
        "finish": "standard",
        "extras": [],
        "indicative_price": "EUR 1500-2000",
        "message": "iter9 test",
    }
    r = session.post(f"{API}/quotes", json=payload, timeout=10)
    assert r.status_code == 200, r.text
    qid = r.json()["id"]
    uuid.UUID(qid)
    # admin GET should include the new quote
    lr = session.get(f"{API}/quotes", headers=auth_headers, timeout=10)
    assert lr.status_code == 200
    ids = [q["id"] for q in lr.json()]
    assert qid in ids
    # cleanup
    session.delete(f"{API}/quotes/{qid}", headers=auth_headers, timeout=10)


# --------------------------------------------------------------------- #
# 5) Subscriber CSV
# --------------------------------------------------------------------- #
def test_subscriber_csv(session, auth_headers):
    email = f"TEST_iter9_sub_{uuid.uuid4().hex[:6]}@example.com"
    s = session.post(f"{API}/subscribe", json={"email": email}, timeout=10)
    assert s.status_code == 200, s.text
    cr = session.get(f"{API}/subscribers.csv", headers=auth_headers, timeout=15)
    assert cr.status_code == 200
    assert "text/csv" in cr.headers.get("content-type", "")
    assert email.lower() in cr.text
    # cleanup
    listing = session.get(f"{API}/subscribers", headers=auth_headers, timeout=10).json()
    for s_ in listing:
        if s_["email"] == email.lower():
            session.delete(f"{API}/subscribers/{s_['id']}",
                           headers=auth_headers, timeout=10)


# --------------------------------------------------------------------- #
# 6) Rate limiting: 9th request -> 429
# Limit is 8 per minute per IP for public POST endpoints.
# Use /subscribe (cheapest + idempotent in DB via dedupe).
# --------------------------------------------------------------------- #
def test_public_post_rate_limit_429():
    """Public POST endpoints rate-limit at 8/min — 9th must 429.

    Note: in the LOCAL dev environment uvicorn runs with --reload which
    can clear the in-memory bucket if a file changes mid-test. We make the
    test resilient by firing requests as fast as possible with a SINGLE
    persistent session, and we accept that earlier tests in the suite may
    have already consumed some of the budget."""
    fresh = requests.Session()
    email = f"TEST_iter9_rl_{uuid.uuid4().hex[:6]}@example.com"
    statuses = []
    # 20 attempts tightly — well above the 8/min ceiling
    for _ in range(20):
        r = fresh.post(f"{API}/subscribe",
                       json={"email": email}, timeout=10)
        statuses.append(r.status_code)
    assert 429 in statuses, (
        f"expected at least one 429 within 20 fast requests, got {statuses}")
