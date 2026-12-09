from datetime import datetime, timezone
import json
import uuid

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import Coupon, EmailLog, Order, Payment, Product, Purchase


def send_transactional_email(db: Session, to_email: str, subject: str, html_body: str, preview_text: str) -> None:
    """Send email via Resend if configured, and always log an audit row in email_logs."""
    settings = get_settings()
    status = "sent_dev"
    if settings.resend_api_key:
        try:
            resp = httpx.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {settings.resend_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "from": f"CanvaVault <{settings.support_email}>",
                    "to": [to_email],
                    "subject": subject,
                    "html": html_body,
                },
                timeout=8.0,
            )
            status = "sent_resend" if resp.status_code < 300 else f"resend_error_{resp.status_code}"
        except httpx.HTTPError:
            status = "resend_failed"

    db.add(
        EmailLog(
            to_email=to_email,
            subject=subject,
            body_preview=preview_text[:500],
            status=status,
        )
    )


def fulfill_paid_order(
    db: Session,
    order: Order,
    provider_reference: str,
    event_id: str | None = None,
    provider: str = "stripe",
) -> bool:
    """
    Idempotently transition an order to `paid`, record payment, generate Purchase
    access rows with Canva template links, increment product sales, and log email.
    Returns True if fulfilled during this call, False if already fulfilled.
    """
    if event_id:
        existing_event = db.scalar(select(Payment).where(Payment.raw_event_id == event_id))
        if existing_event is not None:
            return False

    existing_ref = db.scalar(select(Payment).where(Payment.provider_reference == provider_reference))
    if existing_ref is not None and order.payment_status == "paid":
        return False

    now = datetime.now(timezone.utc)
    if order.payment_status != "paid":
        order.payment_status = "paid"
        order.paid_at_utc = now

    if existing_ref is None:
        db.add(
            Payment(
                order_id=order.id,
                provider=provider,
                provider_reference=provider_reference,
                amount_cents=order.total_cents,
                currency="USD",
                status="succeeded",
                raw_event_id=event_id,
            )
        )

    unlocked_titles: list[str] = []
    for item in order.items:
        product = db.get(Product, item.product_id)
        if product is None:
            continue
        existing_purchase = db.scalar(
            select(Purchase).where(Purchase.order_id == order.id, Purchase.product_id == product.id)
        )
        if existing_purchase is None:
            db.add(
                Purchase(
                    user_id=order.user_id,
                    customer_email=order.customer_email,
                    product_id=product.id,
                    order_id=order.id,
                    canva_access_url=product.canva_template_url,
                )
            )
            product.sales_count += item.quantity
            unlocked_titles.append(product.title)

    if order.coupon_code:
        coupon = db.scalar(select(Coupon).where(Coupon.code == order.coupon_code))
        if coupon is not None:
            coupon.usage_count += 1

    if unlocked_titles:
        summary = ", ".join(unlocked_titles)
        send_transactional_email(
            db,
            to_email=order.customer_email,
            subject=f"Your CanvaVault Templates Are Ready ({order.order_number})",
            html_body=(
                f"<p>Hi {order.customer_name},</p>"
                f"<p>Thank you for your order <strong>{order.order_number}</strong>.</p>"
                f"<p>Unlocked templates: {summary}</p>"
                f"<p>Open <strong>My Purchases</strong> in your CanvaVault account to launch your editable Canva template links.</p>"
            ),
            preview_text=f"Order {order.order_number} confirmed. Unlocked: {summary}",
        )

    return True


def create_stripe_checkout_session(order: Order) -> tuple[str, str, str]:
    """
    Create a Stripe Checkout Session when STRIPE_SECRET_KEY is configured,
    otherwise return a sandboxed local session ID & URL that verifies via signed webhook.
    Returns (checkout_mode, session_id, checkout_url).
    """
    settings = get_settings()
    if settings.stripe_secret_key:
        form_data: dict[str, str] = {
            "mode": "payment",
            "customer_email": order.customer_email,
            "success_url": f"{settings.frontend_url}/checkout/success?order={order.order_number}&session_id={{CHECKOUT_SESSION_ID}}",
            "cancel_url": f"{settings.frontend_url}/checkout?cancelled=1",
            "metadata[order_id]": str(order.id),
            "metadata[order_number]": order.order_number,
        }
        for idx, item in enumerate(order.items):
            unit_cents = max(0, item.price_cents)
            if order.discount_cents > 0 and order.subtotal_cents > 0:
                ratio = order.total_cents / order.subtotal_cents
                unit_cents = max(50, round(item.price_cents * ratio))
            form_data[f"line_items[{idx}][price_data][currency]"] = "usd"
            form_data[f"line_items[{idx}][price_data][product_data][name]"] = item.product_title
            form_data[f"line_items[{idx}][price_data][unit_amount]"] = str(unit_cents)
            form_data[f"line_items[{idx}][quantity]"] = str(item.quantity)

        resp = httpx.post(
            "https://api.stripe.com/v1/checkout/sessions",
            auth=(settings.stripe_secret_key, ""),
            data=form_data,
            timeout=10.0,
        )
        resp.raise_for_status()
        payload = resp.json()
        return "stripe_live", payload["id"], payload["url"]

    session_id = f"cs_test_{uuid.uuid4().hex[:20]}"
    checkout_url = f"{settings.frontend_url}/checkout/pay?order={order.order_number}&session_id={session_id}"
    return "stripe_sandbox", session_id, checkout_url


def build_sandbox_webhook_event(order: Order, session_id: str) -> bytes:
    event = {
        "id": f"evt_sandbox_{uuid.uuid4().hex[:16]}",
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": session_id,
                "payment_intent": f"pi_sandbox_{uuid.uuid4().hex[:16]}",
                "payment_status": "paid",
                "metadata": {
                    "order_id": str(order.id),
                    "order_number": order.order_number,
                },
            }
        },
    }
    return json.dumps(event).encode("utf-8")
