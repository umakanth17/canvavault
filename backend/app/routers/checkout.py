from datetime import datetime, timezone
import json
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..config import get_settings
from ..database import get_db
from ..models import Coupon, Order, OrderItem, Product, User
from ..schemas import (
    CheckoutSessionRequest,
    CheckoutSessionResponse,
    CouponValidateRequest,
    CouponValidateResponse,
    OrderOut,
)
from ..security import get_optional_user, sign_stripe_payload, verify_stripe_signature
from ..services.fulfillment import (
    build_sandbox_webhook_event,
    create_stripe_checkout_session,
    fulfill_paid_order,
)

router = APIRouter(prefix="/api", tags=["checkout"])


def _evaluate_coupon(db: Session, code: str, subtotal_cents: int) -> tuple[Coupon | None, int, str]:
    normalized = code.strip().upper()
    coupon = db.scalar(select(Coupon).where(Coupon.code == normalized))
    if coupon is None or not coupon.is_active:
        return None, 0, "Invalid or inactive coupon code."
    if coupon.expiry_utc is not None:
        exp = coupon.expiry_utc
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp < datetime.now(timezone.utc):
            return None, 0, "This coupon code has expired."
    discount_cents = round(subtotal_cents * (coupon.discount_percent / 100.0))
    return coupon, discount_cents, f"{coupon.discount_percent}% discount applied."


@router.post("/coupons/validate", response_model=CouponValidateResponse)
def validate_coupon(payload: CouponValidateRequest, db: Session = Depends(get_db)):
    coupon, discount_cents, msg = _evaluate_coupon(db, payload.code, payload.subtotal_cents)
    if coupon is None:
        return CouponValidateResponse(
            valid=False,
            code=payload.code.strip().upper(),
            discount_percent=0,
            discount_cents=0,
            message=msg,
        )
    return CouponValidateResponse(
        valid=True,
        code=coupon.code,
        discount_percent=coupon.discount_percent,
        discount_cents=discount_cents,
        message=msg,
    )


@router.post("/checkout/session", response_model=CheckoutSessionResponse, status_code=status.HTTP_201_CREATED)
def create_checkout(
    payload: CheckoutSessionRequest,
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    product_ids = [item.product_id for item in payload.items]
    products = {
        p.id: p
        for p in db.scalars(
            select(Product).where(Product.id.in_(product_ids), Product.is_published.is_(True))
        ).all()
    }
    if len(products) != len(set(product_ids)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="One or more products are unavailable")

    for p in products.values():
        if p.whop_price_cents is not None and p.whop_price_cents != p.price_cents:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Pricing mismatch detected for '{p.title}' between website and Whop. Purchases are disabled until synchronized.",
            )

    subtotal_cents = sum(products[item.product_id].price_cents * item.quantity for item in payload.items)
    discount_cents = 0
    applied_code: str | None = None
    if payload.coupon_code and payload.coupon_code.strip():
        coupon, discount_cents, msg = _evaluate_coupon(db, payload.coupon_code, subtotal_cents)
        if coupon is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)
        applied_code = coupon.code

    total_cents = max(0, subtotal_cents - discount_cents)
    order_number = f"CV-{datetime.now(timezone.utc).year}-{uuid.uuid4().hex[:6].upper()}"

    order = Order(
        order_number=order_number,
        user_id=user.id if user else None,
        customer_email=payload.customer_email.strip().lower(),
        customer_name=payload.customer_name.strip(),
        billing_country=payload.billing_country.strip(),
        subtotal_cents=subtotal_cents,
        discount_cents=discount_cents,
        total_cents=total_cents,
        coupon_code=applied_code,
        payment_status="pending",
    )
    db.add(order)
    db.flush()

    for item in payload.items:
        p = products[item.product_id]
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=p.id,
                product_title=p.title,
                price_cents=p.price_cents,
                quantity=item.quantity,
            )
        )
    db.flush()

    checkout_mode, session_id, checkout_url = create_stripe_checkout_session(order)
    order.stripe_session_id = session_id
    db.commit()
    db.refresh(order)

    return CheckoutSessionResponse(
        order_id=order.id,
        order_number=order.order_number,
        subtotal_cents=order.subtotal_cents,
        discount_cents=order.discount_cents,
        total_cents=order.total_cents,
        payment_status=order.payment_status,
        checkout_mode=checkout_mode,
        checkout_url=checkout_url,
        stripe_session_id=session_id,
    )


@router.post("/checkout/sandbox-confirm/{order_number}", response_model=OrderOut)
def confirm_sandbox_checkout(order_number: str, db: Session = Depends(get_db)):
    """
    Dev/sandbox helper when STRIPE_SECRET_KEY is not configured.
    Constructs a real HMAC-signed webhook payload and invokes the exact same
    webhook verification + idempotent fulfillment pipeline.
    """
    settings = get_settings()
    if settings.stripe_secret_key:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Sandbox shortcut disabled when live Stripe key is configured.",
        )

    order = db.scalar(
        select(Order).options(selectinload(Order.items)).where(Order.order_number == order_number)
    )
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    session_id = order.stripe_session_id or f"cs_test_{order.order_number}"
    raw_bytes = build_sandbox_webhook_event(order, session_id)
    sig_header = sign_stripe_payload(raw_bytes, settings.stripe_webhook_secret)
    if not verify_stripe_signature(raw_bytes, sig_header, settings.stripe_webhook_secret):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Webhook signature verification failed")

    event = json.loads(raw_bytes.decode("utf-8"))
    obj = event["data"]["object"]
    fulfill_paid_order(
        db,
        order=order,
        provider_reference=obj["payment_intent"],
        event_id=event["id"],
        provider="stripe",
    )
    db.commit()
    db.refresh(order)
    return OrderOut.model_validate(order)


@router.post("/webhooks/stripe")
async def stripe_webhook(
    request: Request,
    stripe_signature: str | None = Header(default=None, alias="Stripe-Signature"),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    raw_bytes = await request.body()
    if not verify_stripe_signature(raw_bytes, stripe_signature, settings.stripe_webhook_secret):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Stripe webhook signature")

    event = json.loads(raw_bytes.decode("utf-8"))
    if event.get("type") == "checkout.session.completed":
        obj = event["data"]["object"]
        session_id = obj.get("id")
        metadata = obj.get("metadata") or {}
        order_id = metadata.get("order_id")

        stmt = select(Order).options(selectinload(Order.items))
        if order_id:
            stmt = stmt.where(Order.id == int(order_id))
        else:
            stmt = stmt.where(Order.stripe_session_id == session_id)

        order = db.scalar(stmt)
        if order is not None:
            provider_ref = obj.get("payment_intent") or session_id
            fulfill_paid_order(
                db,
                order=order,
                provider_reference=provider_ref,
                event_id=event.get("id"),
                provider="stripe",
            )
            db.commit()

    return {"received": True}


@router.post("/webhooks/whop")
async def whop_webhook(
    request: Request,
    x_whop_signature: str | None = Header(default=None, alias="X-Whop-Signature"),
    db: Session = Depends(get_db),
):
    """Verify signed Whop webhook events before unlocking digital Canva template access."""
    settings = get_settings()
    raw_bytes = await request.body()
    if not verify_stripe_signature(raw_bytes, x_whop_signature, settings.whop_webhook_secret):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Whop webhook signature")

    event = json.loads(raw_bytes.decode("utf-8"))
    if event.get("action") in {"payment.succeeded", "membership.went_valid"}:
        data = event.get("data") or {}
        metadata = data.get("metadata") or {}
        order_number = metadata.get("order_number")
        if order_number:
            order = db.scalar(
                select(Order).options(selectinload(Order.items)).where(Order.order_number == order_number)
            )
            if order is not None:
                fulfill_paid_order(
                    db,
                    order=order,
                    provider_reference=data.get("id") or f"whop_{order.order_number}",
                    event_id=event.get("id"),
                    provider="whop",
                )
                db.commit()

    return {"received": True}


@router.get("/orders/{order_number}", response_model=OrderOut)
def get_order_status(order_number: str, db: Session = Depends(get_db)):
    order = db.scalar(
        select(Order).options(selectinload(Order.items)).where(Order.order_number == order_number)
    )
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return OrderOut.model_validate(order)
