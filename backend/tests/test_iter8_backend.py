"""
Iteration 8 backend tests:
- Testimonials: GET public >=3 seeded; POST/PUT/DELETE admin
- Quotes: POST public (no auth), GET/PATCH/DELETE admin, unread-count
- Subscribers: POST /subscribe dedupe, GET subscribers, CSV export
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
    if r.status_code != 200:
        pytest.skip(f"admin login failed: {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}",
            "Content-Type": "application/json"}


# --------------------------------------------------------------------- #
# Health
# --------------------------------------------------------------------- #
def test_health(session):
    r = session.get(f"{API}/", timeout=10)
    assert r.status_code == 200


# --------------------------------------------------------------------- #
# Testimonials seeded + CRUD
# --------------------------------------------------------------------- #
class TestTestimonials:
    def test_public_list_seeded(self, session):
        r = session.get(f"{API}/testimonials", timeout=10)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert len(items) >= 3, f"expected >=3 seeded testimonials, got {len(items)}"
        sample = items[0]
        for key in ("name", "car", "content", "rating"):
            assert key in sample, f"missing key {key} in testimonial"
        assert isinstance(sample["rating"], int)

    def test_crud_admin(self, session, auth_headers):
        marker = f"TEST_iter8_{uuid.uuid4().hex[:6]}"
        # create
        cr = session.post(f"{API}/testimonials",
                         json={"name": marker, "car": "BMW M3",
                               "content": "Great work", "rating": 5,
                               "image_url": "", "order": 99},
                         headers=auth_headers, timeout=10)
        assert cr.status_code == 200, cr.text
        created = cr.json()
        assert created["name"] == marker
        tid = created["id"]
        # update
        ur = session.put(f"{API}/testimonials/{tid}",
                        json={"name": marker, "car": "Audi RS6",
                              "content": "Updated content", "rating": 4,
                              "image_url": "", "order": 99},
                        headers=auth_headers, timeout=10)
        assert ur.status_code == 200, ur.text
        assert ur.json()["car"] == "Audi RS6"
        assert ur.json()["rating"] == 4
        # verify in list
        lr = session.get(f"{API}/testimonials", timeout=10)
        assert any(t["id"] == tid and t["car"] == "Audi RS6"
                   for t in lr.json())
        # delete
        dr = session.delete(f"{API}/testimonials/{tid}",
                           headers=auth_headers, timeout=10)
        assert dr.status_code == 200
        # gone
        lr2 = session.get(f"{API}/testimonials", timeout=10)
        assert not any(t["id"] == tid for t in lr2.json())

    def test_admin_required_for_create(self):
        # fresh session -> no cookies
        r = requests.post(f"{API}/testimonials",
                          json={"name": "noauth", "content": "x"},
                          timeout=10)
        assert r.status_code == 401


# --------------------------------------------------------------------- #
# Quotes
# --------------------------------------------------------------------- #
class TestQuotes:
    created_id = None

    def test_post_public_no_auth(self, session):
        marker_email = f"TEST_quote_{uuid.uuid4().hex[:6]}@example.com"
        payload = {
            "name": "TEST_QuoteUser",
            "email": marker_email,
            "phone": "+31123456",
            "vehicle_size": "large",
            "finish": "premium",
            "extras": ["chrome_delete", "window_tint"],
            "indicative_price": "EUR 3500-4200",
            "message": "Looking for full wrap",
        }
        r = session.post(f"{API}/quotes", json=payload, timeout=10)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body.get("ok") is True
        assert "id" in body
        # uuid format
        uuid.UUID(body["id"])
        TestQuotes.created_id = body["id"]
        TestQuotes.created_email = marker_email

    def test_get_admin_list_includes_new_at_top(self, session, auth_headers):
        assert TestQuotes.created_id, "previous test must pass first"
        r = session.get(f"{API}/quotes", headers=auth_headers, timeout=10)
        assert r.status_code == 200, r.text
        items = r.json()
        assert isinstance(items, list)
        assert len(items) >= 1
        # newest first → our just-created quote must be at index 0
        assert items[0]["id"] == TestQuotes.created_id, \
            f"created quote not at index 0: top id={items[0]['id']}"
        assert items[0]["email"] == TestQuotes.created_email
        assert items[0]["status"] == "new"
        assert items[0]["vehicle_size"] == "large"
        assert items[0]["finish"] == "premium"
        assert "chrome_delete" in items[0]["extras"]

    def test_get_quotes_requires_admin(self):
        r = requests.get(f"{API}/quotes", timeout=10)
        assert r.status_code == 401

    def test_unread_count(self, session, auth_headers):
        r = session.get(f"{API}/quotes/unread-count",
                       headers=auth_headers, timeout=10)
        assert r.status_code == 200
        assert isinstance(r.json().get("count"), int)
        assert r.json()["count"] >= 1

    def test_patch_status(self, session, auth_headers):
        qid = TestQuotes.created_id
        r = session.patch(f"{API}/quotes/{qid}",
                         json={"status": "read"},
                         headers=auth_headers, timeout=10)
        assert r.status_code == 200, r.text
        assert r.json().get("ok") is True
        # verify persisted
        listing = session.get(f"{API}/quotes",
                              headers=auth_headers, timeout=10).json()
        match = [q for q in listing if q["id"] == qid]
        assert match and match[0]["status"] == "read"

    def test_delete(self, session, auth_headers):
        qid = TestQuotes.created_id
        r = session.delete(f"{API}/quotes/{qid}",
                          headers=auth_headers, timeout=10)
        assert r.status_code == 200
        listing = session.get(f"{API}/quotes",
                              headers=auth_headers, timeout=10).json()
        assert not any(q["id"] == qid for q in listing)


# --------------------------------------------------------------------- #
# Subscribers
# --------------------------------------------------------------------- #
class TestSubscribers:
    def test_subscribe_and_dedupe(self, session, auth_headers):
        email = f"TEST_sub_{uuid.uuid4().hex[:6]}@example.com"
        r1 = session.post(f"{API}/subscribe", json={"email": email},
                          timeout=10)
        assert r1.status_code == 200, r1.text
        body1 = r1.json()
        assert body1.get("ok") is True
        assert body1.get("already") in (None, False)

        # same email again -> already True, no duplicate
        r2 = session.post(f"{API}/subscribe", json={"email": email},
                          timeout=10)
        assert r2.status_code == 200, r2.text
        body2 = r2.json()
        assert body2.get("ok") is True
        assert body2.get("already") is True

        # listing has it exactly once
        lr = session.get(f"{API}/subscribers",
                        headers=auth_headers, timeout=10)
        assert lr.status_code == 200
        matches = [s for s in lr.json() if s["email"] == email.lower()]
        assert len(matches) == 1, f"expected 1 subscriber for {email}, got {len(matches)}"
        sid = matches[0]["id"]

        # csv export
        cr = session.get(f"{API}/subscribers.csv",
                       headers=auth_headers, timeout=15)
        assert cr.status_code == 200, cr.text
        # media type
        ct = cr.headers.get("content-type", "")
        assert "text/csv" in ct, f"unexpected content-type: {ct}"
        cd = cr.headers.get("content-disposition", "")
        assert "attachment" in cd and ".csv" in cd
        text = cr.text
        first_line = text.splitlines()[0]
        assert first_line == "email,first_name,created_at", \
            f"unexpected header: {first_line!r}"
        assert email.lower() in text

        # cleanup
        dr = session.delete(f"{API}/subscribers/{sid}",
                          headers=auth_headers, timeout=10)
        assert dr.status_code == 200

    def test_subscribers_admin_required(self):
        r = requests.get(f"{API}/subscribers", timeout=10)
        assert r.status_code == 401
        r2 = requests.get(f"{API}/subscribers.csv", timeout=10)
        assert r2.status_code == 401


# --------------------------------------------------------------------- #
# Regression sanity: existing endpoints still work
# --------------------------------------------------------------------- #
class TestRegression:
    def test_content_get(self, session):
        r = session.get(f"{API}/content", timeout=10)
        assert r.status_code == 200

    def test_pricing_get(self, session):
        r = session.get(f"{API}/pricing", timeout=10)
        assert r.status_code == 200

    def test_gallery_get(self, session):
        r = session.get(f"{API}/gallery", timeout=10)
        assert r.status_code == 200
