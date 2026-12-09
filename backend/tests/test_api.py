import json
import os
import tempfile

import pytest
from fastapi.testclient import TestClient

# Point DATABASE_URL to an isolated temporary SQLite file before importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"

from app.config import get_settings  # noqa: E402
from app.main import app  # noqa: E402
from app.security import sign_stripe_payload  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c
    if os.path.exists(_tmp_db.name):
        os.unlink(_tmp_db.name)


def test_health_and_seeded_catalog(client: TestClient):
    assert client.get("/api/health").status_code == 200
    cats = client.get("/api/categories").json()
    assert len(cats) == 6
    products = client.get("/api/products").json()
    assert len(products) == 25
    main_bundle = next((p for p in products if p["slug"] == "canva-template-complete-bundle"), None)
    assert main_bundle is not None
    assert main_bundle["price_cents"] == 10000
    assert main_bundle["whop_price_cents"] == 10000
    assert main_bundle["whop_checkout_url"] == "https://whop.com/visco-169d/premium-canva-templates-collection/"
    assert main_bundle["whop_price_matches"] is True
    # Public product payload must never expose Canva template URL
    assert "canva_template_url" not in products[0]

    detail = client.get(f"/api/products/{products[0]['slug']}").json()
    assert "canva_template_url" not in detail
    assert len(detail["images"]) >= 2

    svg_resp = client.get(detail["images"][0]["image_url"])
    assert svg_resp.status_code == 200
    assert "image/svg+xml" in svg_resp.headers["content-type"]


def test_auth_and_rbac(client: TestClient):
    reg = client.post(
        "/api/auth/register",
        json={"name": "Alex Rivera", "email": "alex@example.com", "password": "Password123!"},
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]

    # Customer cannot access admin overview
    forbidden = client.get("/api/admin/overview", headers={"Authorization": f"Bearer {token}"})
    assert forbidden.status_code == 403

    # Admin login succeeds
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@canvavault.io", "password": "Admin123!"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["access_token"]
    overview = client.get("/api/admin/overview", headers={"Authorization": f"Bearer {admin_token}"})
    assert overview.status_code == 200
    assert overview.json()["total_products"] == 25


def test_checkout_webhook_and_idempotent_delivery(client: TestClient):
    login = client.post(
        "/api/auth/login",
        json={"email": "alex@example.com", "password": "Password123!"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    products = client.get("/api/products").json()
    target = products[0]

    # Validate coupon
    coupon_res = client.post("/api/coupons/validate", json={"code": "WELCOME20", "subtotal_cents": target["price_cents"]})
    assert coupon_res.status_code == 200
    assert coupon_res.json()["valid"] is True
    assert coupon_res.json()["discount_percent"] == 20

    # Create pending order
    checkout_res = client.post(
        "/api/checkout/session",
        headers=headers,
        json={
            "customer_email": "alex@example.com",
            "customer_name": "Alex Rivera",
            "billing_country": "Canada",
            "coupon_code": "WELCOME20",
            "items": [{"product_id": target["id"], "quantity": 1}],
        },
    )
    assert checkout_res.status_code == 201
    checkout_data = checkout_res.json()
    assert checkout_data["payment_status"] == "pending"
    assert checkout_data["discount_cents"] > 0

    # Before webhook, My Purchases must be empty for Alex
    purchases_before = client.get("/api/account/purchases", headers=headers).json()
    assert len(purchases_before) == 0

    # Invalid webhook signature is rejected
    bad_wh = client.post(
        "/api/webhooks/stripe",
        content=b"{}",
        headers={"Stripe-Signature": "t=123,v1=bad"},
    )
    assert bad_wh.status_code == 400

    # Valid signed webhook unlocks digital purchase
    settings = get_settings()
    event_bytes = json.dumps(
        {
            "id": "evt_test_001",
            "type": "checkout.session.completed",
            "data": {
                "object": {
                    "id": checkout_data["stripe_session_id"],
                    "payment_intent": "pi_test_001",
                    "metadata": {"order_id": str(checkout_data["order_id"])},
                }
            },
        }
    ).encode("utf-8")
    sig = sign_stripe_payload(event_bytes, settings.stripe_webhook_secret)
    good_wh = client.post(
        "/api/webhooks/stripe",
        content=event_bytes,
        headers={"Stripe-Signature": sig},
    )
    assert good_wh.status_code == 200

    # Duplicate webhook must remain idempotent
    dup_wh = client.post(
        "/api/webhooks/stripe",
        content=event_bytes,
        headers={"Stripe-Signature": sig},
    )
    assert dup_wh.status_code == 200

    purchases_after = client.get("/api/account/purchases", headers=headers).json()
    assert len(purchases_after) == 1
    assert purchases_after[0]["product_id"] == target["id"]
    assert purchases_after[0]["canva_access_url"].startswith("https://www.canva.com/")


def test_wishlist_admin_product_and_support(client: TestClient):
    cust_token = client.post(
        "/api/auth/login",
        json={"email": "alex@example.com", "password": "Password123!"},
    ).json()["access_token"]
    admin_token = client.post(
        "/api/auth/login",
        json={"email": "admin@canvavault.io", "password": "Admin123!"},
    ).json()["access_token"]

    products = client.get("/api/products").json()
    pid = products[1]["id"]

    assert client.post(f"/api/account/wishlist/{pid}", headers={"Authorization": f"Bearer {cust_token}"}).status_code == 200
    wl = client.get("/api/account/wishlist", headers={"Authorization": f"Bearer {cust_token}"}).json()
    assert any(p["id"] == pid for p in wl)

    cats = client.get("/api/categories").json()
    new_prod = client.post(
        "/api/admin/products",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "title": "Q4 Launch Kit",
            "slug": "q4-launch-kit",
            "short_description": "Clean Q4 launch template pack.",
            "description": "Full Q4 launch template pack for Canva creators.",
            "price_cents": 2000,
            "original_price_cents": 2900,
            "category_id": cats[0]["id"],
            "canva_template_url": "https://www.canva.com/design/DAG_q4_launch/view?mode=template",
            "template_quantity": 25,
            "included_features": ["25 Templates"],
            "editing_instructions": "Click Use Template in Canva.",
            "is_featured": True,
            "is_published": True,
        },
    )
    assert new_prod.status_code == 201
    assert new_prod.json()["canva_template_url"].startswith("https://www.canva.com/")

    ticket = client.post(
        "/api/support/tickets",
        json={
            "name": "Alex Rivera",
            "email": "alex@example.com",
            "subject": "Template Copy Question",
            "message": "How do I duplicate a template into my workspace?",
        },
    )
    assert ticket.status_code == 201


def test_whop_pricing_sync_and_mismatch_guard(client: TestClient):
    admin_token = client.post(
        "/api/auth/login",
        json={"email": "admin@canvavault.io", "password": "Admin123!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    bundle = client.get("/api/products/canva-template-complete-bundle").json()
    assert bundle["price_cents"] == 10000

    # Configure Whop URL + mismatched Whop price ($120 vs $100)
    mismatch_res = client.patch(
        f"/api/admin/products/{bundle['id']}/pricing",
        headers=admin_headers,
        json={
            "price_cents": 10000,
            "original_price_cents": None,
            "whop_price_cents": 12000,
            "whop_checkout_url": "https://whop.com/checkout/test-real-bundle",
        },
    )
    assert mismatch_res.status_code == 200
    assert mismatch_res.json()["whop_price_matches"] is False

    # Checkout must block purchase with 409 Conflict when prices mismatch
    blocked_checkout = client.post(
        "/api/checkout/session",
        json={
            "customer_email": "buyer@example.com",
            "customer_name": "Test Buyer",
            "billing_country": "United States",
            "items": [{"product_id": bundle["id"], "quantity": 1}],
        },
    )
    assert blocked_checkout.status_code == 409

    # Synchronize Whop price back to $100.00 USD
    sync_res = client.patch(
        f"/api/admin/products/{bundle['id']}/pricing",
        headers=admin_headers,
        json={
            "price_cents": 10000,
            "original_price_cents": None,
            "whop_price_cents": 10000,
            "whop_checkout_url": "https://whop.com/checkout/test-real-bundle",
        },
    )
    assert sync_res.status_code == 200
    assert sync_res.json()["whop_price_matches"] is True
    assert sync_res.json()["whop_checkout_url"] == "https://whop.com/checkout/test-real-bundle"
