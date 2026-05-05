"""Diwans Wrapping Studio backend API tests."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://wrap-masters-8.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
ADMIN_USER = "admin"
ADMIN_PASS = "wrapper172610!"


@pytest.fixture(scope="session")
def s():
    return requests.Session()


@pytest.fixture(scope="session")
def token(s):
    r = s.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 20
    return data["token"]


@pytest.fixture(scope="session")
def auth_h(token):
    return {"Authorization": f"Bearer {token}"}


# -------- Health --------
def test_health(s):
    r = s.get(f"{API}/", timeout=15)
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# -------- Auth --------
def test_login_wrong_pw(s):
    r = s.post(f"{API}/auth/login", json={"username": "admin", "password": "wrong"}, timeout=15)
    assert r.status_code == 401


def test_auth_me(s, auth_h):
    r = s.get(f"{API}/auth/me", headers=auth_h, timeout=15)
    assert r.status_code == 200
    assert r.json().get("username") == "admin"


# -------- Content --------
def test_content(s):
    r = s.get(f"{API}/content", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert "logo_url" in d and d["logo_url"]
    assert "hero_image_url" in d and d["hero_image_url"]
    for k in ("nl", "en", "fr"):
        assert k in d["hero_title"]
    c = d["contact"]
    for k in ("address", "email", "phone", "whatsapp", "hours_nl", "hours_en", "hours_fr"):
        assert k in c


def test_content_put_unauth():
    r = requests.put(f"{API}/content", json={"logo_url": "x"}, timeout=15)
    assert r.status_code == 401


def test_content_update_persist(s, auth_h):
    # Get current
    cur = s.get(f"{API}/content", timeout=15).json()
    cur["hero_title"]["en"] = "TEST_HERO_TITLE"
    r = s.put(f"{API}/content", headers=auth_h, json=cur, timeout=15)
    assert r.status_code == 200
    # Verify
    r2 = s.get(f"{API}/content", timeout=15)
    assert r2.json()["hero_title"]["en"] == "TEST_HERO_TITLE"
    # Restore
    cur["hero_title"]["en"] = "UNIQUE. BOLD. UNMATCHED."
    s.put(f"{API}/content", headers=auth_h, json=cur, timeout=15)


# -------- Services --------
def test_services_seeded(s):
    r = s.get(f"{API}/services", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert isinstance(d, list) and len(d) >= 5
    slugs = {x["slug"] for x in d}
    for required in ("full-wraps", "partial-wraps", "tinting", "dechroming", "wrap-removal"):
        assert required in slugs
    # i18n + image_url
    s0 = d[0]
    assert "image_url" in s0
    for k in ("nl", "en", "fr"):
        assert k in s0["title"] and k in s0["description"]


def test_services_crud(s, auth_h):
    payload = {
        "slug": f"TEST_{uuid.uuid4().hex[:6]}",
        "image_url": "https://example.com/img.jpg",
        "title": {"nl": "T", "en": "T", "fr": "T"},
        "description": {"nl": "D", "en": "D", "fr": "D"},
        "order": 99,
    }
    # Unauth create
    r = requests.post(f"{API}/services", json=payload, timeout=15)
    assert r.status_code == 401
    # Create
    r = s.post(f"{API}/services", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200
    sid = r.json()["id"]
    # Verify
    listed = s.get(f"{API}/services", timeout=15).json()
    assert any(x["id"] == sid for x in listed)
    # Update
    payload["title"]["en"] = "TEST_UPDATED"
    r = s.put(f"{API}/services/{sid}", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200 and r.json()["title"]["en"] == "TEST_UPDATED"
    # Delete
    r = s.delete(f"{API}/services/{sid}", headers=auth_h, timeout=15)
    assert r.status_code == 200


# -------- Pricing --------
def test_pricing(s):
    r = s.get(f"{API}/pricing", timeout=15)
    assert r.status_code == 200
    d = r.json()
    for size in ("small", "medium", "large"):
        for fin in ("basic", "premium", "specialty"):
            assert "€" in d[size][fin]
    for k in ("label_size", "label_basic", "label_premium", "label_specialty"):
        assert all(lang in d[k] for lang in ("nl", "en", "fr"))


def test_pricing_put_unauth():
    r = requests.put(f"{API}/pricing", json={}, timeout=15)
    assert r.status_code == 401


def test_pricing_update(s, auth_h):
    cur = s.get(f"{API}/pricing", timeout=15).json()
    cur["small"]["basic"] = "€999 - €1000"
    r = s.put(f"{API}/pricing", headers=auth_h, json=cur, timeout=15)
    assert r.status_code == 200
    assert s.get(f"{API}/pricing", timeout=15).json()["small"]["basic"] == "€999 - €1000"
    cur["small"]["basic"] = "€1500 - €2000"
    s.put(f"{API}/pricing", headers=auth_h, json=cur, timeout=15)


# -------- Gallery --------
def test_gallery_seeded(s):
    r = s.get(f"{API}/gallery", timeout=15)
    assert r.status_code == 200 and len(r.json()) >= 1


def test_gallery_crud(s, auth_h):
    r = requests.post(f"{API}/gallery", json={"image_url": "https://example.com/g.jpg", "caption": "TEST_g", "order": 100}, timeout=15)
    assert r.status_code == 401
    r = s.post(f"{API}/gallery", headers=auth_h, json={"image_url": "https://example.com/g.jpg", "caption": "TEST_g", "order": 100}, timeout=15)
    assert r.status_code == 200
    gid = r.json()["id"]
    r = s.delete(f"{API}/gallery/{gid}", headers=auth_h, timeout=15)
    assert r.status_code == 200


# -------- Contact / Messages --------
@pytest.fixture(scope="session")
def submitted_msg_id(s):
    r = s.post(f"{API}/contact", json={
        "name": "TEST_User", "email": "test_user@example.com",
        "phone": "+32000", "message": "TEST_message_body"
    }, timeout=15)
    assert r.status_code == 200
    return r.json()["id"]


def test_messages_unauth():
    assert requests.get(f"{API}/messages", timeout=15).status_code == 401
    assert requests.get(f"{API}/messages/unread-count", timeout=15).status_code == 401


def test_messages_flow(s, auth_h, submitted_msg_id):
    msgs = s.get(f"{API}/messages", headers=auth_h, timeout=15).json()
    assert any(m["id"] == submitted_msg_id for m in msgs)
    # unread count
    cnt = s.get(f"{API}/messages/unread-count", headers=auth_h, timeout=15).json()["count"]
    assert cnt >= 1
    # mark read
    r = s.patch(f"{API}/messages/{submitted_msg_id}", headers=auth_h, json={"read": True}, timeout=15)
    assert r.status_code == 200
    # delete
    r = s.delete(f"{API}/messages/{submitted_msg_id}", headers=auth_h, timeout=15)
    assert r.status_code == 200


def test_contact_invalid_email(s):
    r = s.post(f"{API}/contact", json={"name": "x", "email": "notanemail", "message": "m"}, timeout=15)
    assert r.status_code == 422
