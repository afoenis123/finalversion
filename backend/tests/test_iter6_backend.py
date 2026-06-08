"""
Iteration 6 backend tests:
- Gallery: created_at sort DESC, new item appears at top
- Auth: change-credentials persists across backend restart, NOT reverted by seed
- SiteContent.analytics persistence (ga_measurement_id, etc.)
"""
import os
import subprocess
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://wrap-masters-8.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_USER = "admin"
ADMIN_PASS = "wrapper172610!"


# --------------------------------------------------------------------------- #
# Fixtures
# --------------------------------------------------------------------------- #
@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def _login(session, username, password):
    r = session.post(f"{API}/auth/login", json={"username": username, "password": password}, timeout=15)
    return r


@pytest.fixture(scope="module")
def admin_token(session):
    r = _login(session, ADMIN_USER, ADMIN_PASS)
    if r.status_code != 200:
        pytest.skip(f"admin login failed: {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# --------------------------------------------------------------------------- #
# Health
# --------------------------------------------------------------------------- #
def test_health_root(session):
    r = session.get(f"{API}/", timeout=10)
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# --------------------------------------------------------------------------- #
# Gallery sort & created_at
# --------------------------------------------------------------------------- #
class TestGallerySort:
    def test_get_gallery_sorted_by_created_at_desc(self, session):
        r = session.get(f"{API}/gallery", timeout=10)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        # all must have created_at after backfill
        for it in items:
            assert "created_at" in it, f"missing created_at on {it}"
        # verify sort DESC
        created_ats = [it["created_at"] for it in items]
        assert created_ats == sorted(created_ats, reverse=True), "gallery not sorted DESC by created_at"

    def test_new_gallery_item_appears_first(self, session, auth_headers):
        payload = {
            "image_url": "https://example.com/TEST_iter6_top.jpg",
            "caption": "TEST_iter6",
            "order": 999,
        }
        r = session.post(f"{API}/gallery", json=payload, headers=auth_headers, timeout=10)
        assert r.status_code == 200, r.text
        new = r.json()
        assert new["image_url"] == payload["image_url"]
        assert "created_at" in new
        new_id = new["id"]

        # next GET should put it at index 0
        r2 = session.get(f"{API}/gallery", timeout=10)
        assert r2.status_code == 200
        items = r2.json()
        assert items[0]["id"] == new_id, "newly created gallery item is not at the top"

        # cleanup
        d = session.delete(f"{API}/gallery/{new_id}", headers=auth_headers, timeout=10)
        assert d.status_code == 200, f"delete should work now: {d.status_code} {d.text}"


# --------------------------------------------------------------------------- #
# Auth: change credentials persistence
# --------------------------------------------------------------------------- #
class TestChangeCredentialsPersistence:
    def test_change_password_login_and_restart_persistence(self, session):
        # 1) Start with the known admin creds
        r = _login(session, ADMIN_USER, ADMIN_PASS)
        assert r.status_code == 200, f"baseline login failed: {r.text}"
        token = r.json()["token"]
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

        new_pwd = "NewTestPwd_88!"
        # 2) change credentials
        r = session.post(
            f"{API}/auth/change-credentials",
            json={"current_password": ADMIN_PASS, "new_password": new_pwd},
            headers=headers,
            timeout=15,
        )
        assert r.status_code == 200, f"change-credentials failed: {r.text}"
        body = r.json()
        assert body.get("ok") is True
        assert "token" in body

        # 3) login with new password works
        r = _login(session, ADMIN_USER, new_pwd)
        assert r.status_code == 200, f"login with new pwd failed: {r.text}"

        # 4) login with old password returns 401
        r = _login(session, ADMIN_USER, ADMIN_PASS)
        assert r.status_code == 401, f"old password should be rejected; got {r.status_code}"

        # 5) Restart backend and ensure new password still works (not reverted)
        subprocess.run(["sudo", "supervisorctl", "restart", "backend"], check=True)
        time.sleep(5)
        # wait for backend to be up
        for _ in range(20):
            try:
                hr = requests.get(f"{API}/", timeout=3)
                if hr.status_code == 200:
                    break
            except Exception:
                pass
            time.sleep(1)

        r = _login(session, ADMIN_USER, new_pwd)
        assert r.status_code == 200, f"after restart, new pwd login failed: {r.status_code} {r.text}"

        r = _login(session, ADMIN_USER, ADMIN_PASS)
        assert r.status_code == 401, f"after restart old pwd should still be rejected; got {r.status_code}"

        # 6) RESTORE original password
        token2 = _login(session, ADMIN_USER, new_pwd).json()["token"]
        h2 = {"Authorization": f"Bearer {token2}", "Content-Type": "application/json"}
        r = session.post(
            f"{API}/auth/change-credentials",
            json={"current_password": new_pwd, "new_password": ADMIN_PASS},
            headers=h2,
            timeout=15,
        )
        assert r.status_code == 200, f"restore credentials failed: {r.text}"

        # final sanity: login with original works again
        r = _login(session, ADMIN_USER, ADMIN_PASS)
        assert r.status_code == 200, f"final restore login failed: {r.text}"


# --------------------------------------------------------------------------- #
# SiteContent analytics
# --------------------------------------------------------------------------- #
class TestSiteContentAnalytics:
    def test_put_and_get_analytics_persists(self, session, auth_headers):
        # GET current content (note: legacy docs may not have analytics until first PUT)
        r = session.get(f"{API}/content", timeout=10)
        assert r.status_code == 200
        content = r.json()
        prev = content.get("analytics", {"ga_measurement_id": "", "meta_pixel_id": "", "custom_head_html": "", "custom_body_html": ""}).copy()
        content["analytics"] = dict(prev)
        content["analytics"]["ga_measurement_id"] = "G-TEST123"
        content["analytics"]["meta_pixel_id"] = "PIX-TEST-456"
        content["analytics"]["custom_head_html"] = "<!-- TEST_HEAD -->"
        content["analytics"]["custom_body_html"] = "<!-- TEST_BODY -->"

        r = session.put(f"{API}/content", json=content, headers=auth_headers, timeout=15)
        assert r.status_code == 200, r.text

        # GET again, verify persisted
        r2 = session.get(f"{API}/content", timeout=10)
        assert r2.status_code == 200
        body = r2.json()
        a = body["analytics"]
        assert a["ga_measurement_id"] == "G-TEST123"
        assert a["meta_pixel_id"] == "PIX-TEST-456"
        assert a["custom_head_html"] == "<!-- TEST_HEAD -->"
        assert a["custom_body_html"] == "<!-- TEST_BODY -->"

        # Restore previous analytics
        body["analytics"] = prev
        r3 = session.put(f"{API}/content", json=body, headers=auth_headers, timeout=15)
        assert r3.status_code == 200


# --------------------------------------------------------------------------- #
# Regression: critical public endpoints
# --------------------------------------------------------------------------- #
class TestRegression:
    @pytest.mark.parametrize("path", ["/services", "/pricing", "/gallery", "/videos", "/pages", "/content"])
    def test_public_endpoints_200(self, session, path):
        r = session.get(f"{API}{path}", timeout=10)
        assert r.status_code == 200, f"{path} -> {r.status_code}"
