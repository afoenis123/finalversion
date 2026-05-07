"""Diwans Wrapping Studio — iteration 2 backend tests (videos, pages, change-credentials)."""
import os
import uuid
import pytest
import requests

def _load_url():
    url = os.environ.get('REACT_APP_BACKEND_URL')
    if not url:
        # fall back to frontend/.env
        try:
            with open('/app/frontend/.env') as f:
                for line in f:
                    if line.startswith('REACT_APP_BACKEND_URL='):
                        return line.split('=', 1)[1].strip()
        except FileNotFoundError:
            pass
    return url


BASE_URL = _load_url().rstrip('/')
API = f"{BASE_URL}/api"
ADMIN_USER = "admin"
ADMIN_PASS = "wrapper172610!"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def token(s):
    r = s.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth_h(token):
    return {"Authorization": f"Bearer {token}"}


# ========== VIDEOS ==========
def test_videos_seeded(s):
    r = s.get(f"{API}/videos", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    urls = [v["youtube_url"] for v in data]
    joined = " ".join(urls)
    assert "zIdgmAjaKbU" in joined, f"missing first seed: {urls}"
    assert "eLcqhEO4vyU" in joined, f"missing second seed: {urls}"
    # i18n / fields
    for v in data:
        assert "id" in v and "youtube_url" in v
        assert "_id" not in v


def test_videos_post_unauth():
    r = requests.post(f"{API}/videos", json={"youtube_url": "x"}, timeout=15)
    assert r.status_code == 401


def test_videos_put_unauth():
    r = requests.put(f"{API}/videos/somethingrandom", json={"youtube_url": "x"}, timeout=15)
    assert r.status_code == 401


def test_videos_delete_unauth():
    r = requests.delete(f"{API}/videos/somethingrandom", timeout=15)
    assert r.status_code == 401


def test_videos_crud(s, auth_h):
    payload = {"youtube_url": "https://www.youtube.com/watch?v=TEST_video", "title": "TEST_v", "order": 99}
    r = s.post(f"{API}/videos", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200
    vid = r.json()["id"]
    # Update
    payload["title"] = "TEST_v_updated"
    r = s.put(f"{API}/videos/{vid}", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200 and r.json()["title"] == "TEST_v_updated"
    # Delete
    r = s.delete(f"{API}/videos/{vid}", headers=auth_h, timeout=15)
    assert r.status_code == 200


# ========== PAGES ==========
def test_pages_list_public(s):
    r = s.get(f"{API}/pages", timeout=15)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_pages_get_missing(s):
    r = s.get(f"{API}/pages/wrap-masters-8-missing-{uuid.uuid4().hex[:6]}", timeout=15)
    assert r.status_code == 404


def test_pages_post_unauth():
    r = requests.post(f"{API}/pages", json={"slug": "x", "title": {"nl": "x", "en": "x", "fr": "x"}}, timeout=15)
    assert r.status_code == 401


def test_pages_full_crud(s, auth_h):
    slug = f"test-page-{uuid.uuid4().hex[:6]}"
    payload = {
        "slug": slug,
        "title": {"nl": "Testpagina", "en": "Test Page", "fr": "Page Test"},
        "show_in_nav": True,
        "order": 5,
        "seo_description": {"nl": "d-nl", "en": "d-en", "fr": "d-fr"},
        "blocks": [
            {"type": "heading", "heading": {"nl": "H-NL", "en": "H-EN", "fr": "H-FR"}},
            {"type": "paragraph", "text": {"nl": "P-NL", "en": "P-EN", "fr": "P-FR"}},
        ],
    }
    r = s.post(f"{API}/pages", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200, r.text
    pid = r.json()["id"]
    assert r.json()["slug"] == slug
    assert len(r.json()["blocks"]) == 2

    # GET by slug
    g = s.get(f"{API}/pages/{slug}", timeout=15)
    assert g.status_code == 200
    assert g.json()["title"]["en"] == "Test Page"

    # Duplicate slug rejected
    dup = s.post(f"{API}/pages", json=payload, headers=auth_h, timeout=15)
    assert dup.status_code == 400

    # Update
    payload["title"]["en"] = "Test Page Updated"
    r = s.put(f"{API}/pages/{pid}", json=payload, headers=auth_h, timeout=15)
    assert r.status_code == 200
    assert r.json()["title"]["en"] == "Test Page Updated"

    # Delete
    r = s.delete(f"{API}/pages/{pid}", headers=auth_h, timeout=15)
    assert r.status_code == 200
    # Confirm gone
    g = s.get(f"{API}/pages/{slug}", timeout=15)
    assert g.status_code == 404


# ========== CHANGE CREDENTIALS ==========
def test_change_credentials_wrong_pw(s, auth_h):
    r = s.post(
        f"{API}/auth/change-credentials",
        json={"current_password": "wrongpw"},
        headers=auth_h, timeout=15,
    )
    assert r.status_code == 401


def test_change_credentials_unauth():
    r = requests.post(f"{API}/auth/change-credentials",
                      json={"current_password": ADMIN_PASS, "new_username": "x"}, timeout=15)
    assert r.status_code == 401


def test_change_credentials_username_then_restore():
    """Change username admin→admin2, log in as admin2, then restore back to admin/wrapper172610!."""
    s1 = requests.Session()
    # Login as admin
    r = s1.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=15)
    assert r.status_code == 200
    tok = r.json()["token"]

    # Change username to admin2
    r = s1.post(
        f"{API}/auth/change-credentials",
        json={"current_password": ADMIN_PASS, "new_username": "admin2"},
        headers={"Authorization": f"Bearer {tok}"}, timeout=15,
    )
    assert r.status_code == 200, r.text
    assert r.json()["username"] == "admin2"

    try:
        # Verify can login as admin2 (same password)
        s2 = requests.Session()
        r = s2.post(f"{API}/auth/login", json={"username": "admin2", "password": ADMIN_PASS}, timeout=15)
        assert r.status_code == 200, f"login as admin2 failed: {r.text}"
        tok2 = r.json()["token"]

        # Verify old username admin no longer works
        s3 = requests.Session()
        r = s3.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=15)
        assert r.status_code == 401
    finally:
        # Restore: login as admin2 then change back to admin
        s4 = requests.Session()
        r = s4.post(f"{API}/auth/login", json={"username": "admin2", "password": ADMIN_PASS}, timeout=15)
        assert r.status_code == 200, f"could not login as admin2 to restore: {r.text}"
        tok2 = r.json()["token"]
        r = s4.post(
            f"{API}/auth/change-credentials",
            json={"current_password": ADMIN_PASS, "new_username": ADMIN_USER},
            headers={"Authorization": f"Bearer {tok2}"}, timeout=15,
        )
        assert r.status_code == 200
        # Verify admin/wrapper172610! works again
        s5 = requests.Session()
        r = s5.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=15)
        assert r.status_code == 200, f"original credentials not restored: {r.text}"


# ========== robots/sitemap ==========
def test_robots_txt():
    r = requests.get(f"{BASE_URL}/robots.txt", timeout=15)
    assert r.status_code == 200
    assert "User-agent" in r.text or "Sitemap" in r.text


def test_sitemap_xml():
    r = requests.get(f"{BASE_URL}/sitemap.xml", timeout=15)
    assert r.status_code == 200
    assert "<urlset" in r.text or "<sitemapindex" in r.text
