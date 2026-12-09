from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import (
    Category,
    Coupon,
    Order,
    OrderItem,
    Product,
    ProductImage,
    Review,
    SiteSetting,
    SupportTicket,
    User,
    utc_now,
)
from ..schemas import (
    AdminProductOut,
    CategoryCreateRequest,
    CategoryOut,
    CouponCreateRequest,
    CouponOut,
    OrderOut,
    ProductPricingUpdateRequest,
    ProductUpsertRequest,
    ReviewOut,
    SiteSettingUpdateRequest,
    UserOut,
)
from ..security import require_admin
from .catalog import serialize_product

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


def _admin_product_out(product: Product) -> AdminProductOut:
    return AdminProductOut(**serialize_product(product).model_dump(), canva_template_url=product.canva_template_url)


def _normalize_whop_url(url: str | None) -> str | None:
    if url is None:
        return None
    cleaned = url.strip()
    if not cleaned:
        return None
    if not cleaned.startswith("https://"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Whop checkout URL must be a valid https:// URL.",
        )
    return cleaned


@router.get("/overview")
def get_admin_overview(db: Session = Depends(get_db)):
    total_revenue = db.scalar(
        select(func.coalesce(func.sum(Order.total_cents), 0)).where(Order.payment_status == "paid")
    )
    total_orders = db.scalar(select(func.count(Order.id))) or 0
    paid_orders = db.scalar(select(func.count(Order.id)).where(Order.payment_status == "paid")) or 0
    total_customers = db.scalar(select(func.count(User.id)).where(User.role == "customer")) or 0
    total_products = db.scalar(select(func.count(Product.id))) or 0

    category_stats = db.execute(
        select(
            Category.name,
            func.coalesce(func.sum(OrderItem.price_cents * OrderItem.quantity), 0).label("revenue_cents"),
            func.coalesce(func.sum(OrderItem.quantity), 0).label("units"),
        )
        .join(Product, Product.category_id == Category.id)
        .join(OrderItem, OrderItem.product_id == Product.id)
        .join(Order, Order.id == OrderItem.order_id)
        .where(Order.payment_status == "paid")
        .group_by(Category.id, Category.name)
    ).all()

    top_products = db.scalars(
        select(Product).order_by(Product.sales_count.desc()).limit(5)
    ).all()

    return {
        "total_revenue_cents": int(total_revenue or 0),
        "total_orders": total_orders,
        "paid_orders": paid_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "revenue_by_category": [
            {"category": row[0], "revenue_cents": int(row[1]), "units": int(row[2])}
            for row in category_stats
        ],
        "top_products": [
            {"id": p.id, "title": p.title, "sales_count": p.sales_count, "price_cents": p.price_cents}
            for p in top_products
        ],
    }


@router.get("/products", response_model=list[AdminProductOut])
def admin_list_products(db: Session = Depends(get_db)):
    products = db.scalars(
        select(Product)
        .options(selectinload(Product.category), selectinload(Product.images))
        .order_by(Product.created_at_utc.desc())
    ).all()
    return [_admin_product_out(p) for p in products]


@router.post("/products", response_model=AdminProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(payload: ProductUpsertRequest, db: Session = Depends(get_db)):
    if db.scalar(select(Product).where(Product.slug == payload.slug)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already exists")
    if db.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid category")

    product = Product(
        title=payload.title.strip(),
        slug=payload.slug.strip(),
        short_description=payload.short_description.strip(),
        description=payload.description.strip(),
        price_cents=payload.price_cents,
        original_price_cents=payload.original_price_cents,
        category_id=payload.category_id,
        canva_template_url=payload.canva_template_url.strip(),
        whop_checkout_url=_normalize_whop_url(payload.whop_checkout_url),
        whop_price_cents=payload.whop_price_cents if payload.whop_price_cents is not None else payload.price_cents,
        template_quantity=payload.template_quantity,
        included_features=payload.included_features,
        compatible_platform=payload.compatible_platform,
        required_canva_account=payload.required_canva_account,
        editing_instructions=payload.editing_instructions,
        seo_title=payload.seo_title or f"{payload.title} | CanvaVault",
        seo_description=payload.seo_description or payload.short_description,
        is_featured=payload.is_featured,
        is_best_seller=payload.is_best_seller,
        is_trending=payload.is_trending,
        is_bundle=payload.is_bundle,
        is_published=payload.is_published,
    )
    db.add(product)
    db.flush()

    urls = payload.image_urls or [f"/api/previews/{product.slug}/0.svg", f"/api/previews/{product.slug}/1.svg"]
    for idx, url in enumerate(urls):
        db.add(ProductImage(product_id=product.id, image_url=url, alt_text=f"{product.title} preview {idx + 1}", sort_order=idx))

    db.commit()
    product = db.scalar(
        select(Product).options(selectinload(Product.category), selectinload(Product.images)).where(Product.id == product.id)
    )
    return _admin_product_out(product)


@router.put("/products/{product_id}", response_model=AdminProductOut)
def admin_update_product(product_id: int, payload: ProductUpsertRequest, db: Session = Depends(get_db)):
    product = db.scalar(
        select(Product).options(selectinload(Product.category), selectinload(Product.images)).where(Product.id == product_id)
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    for field in (
        "title",
        "slug",
        "short_description",
        "description",
        "price_cents",
        "original_price_cents",
        "category_id",
        "canva_template_url",
        "whop_price_cents",
        "template_quantity",
        "included_features",
        "compatible_platform",
        "required_canva_account",
        "editing_instructions",
        "seo_title",
        "seo_description",
        "is_featured",
        "is_best_seller",
        "is_trending",
        "is_bundle",
        "is_published",
    ):
        setattr(product, field, getattr(payload, field))
    product.whop_checkout_url = _normalize_whop_url(payload.whop_checkout_url)

    if payload.image_urls:
        product.images.clear()
        for idx, url in enumerate(payload.image_urls):
            product.images.append(
                ProductImage(image_url=url, alt_text=f"{product.title} preview {idx + 1}", sort_order=idx)
            )

    db.commit()
    db.refresh(product)
    return _admin_product_out(product)


@router.patch("/products/{product_id}/pricing", response_model=AdminProductOut)
def admin_update_product_pricing(
    product_id: int,
    payload: ProductPricingUpdateRequest,
    db: Session = Depends(get_db),
):
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.category), selectinload(Product.images))
        .where(Product.id == product_id)
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    product.price_cents = payload.price_cents
    product.original_price_cents = payload.original_price_cents
    product.whop_price_cents = payload.whop_price_cents
    product.whop_checkout_url = _normalize_whop_url(payload.whop_checkout_url)
    db.commit()
    db.refresh(product)
    return _admin_product_out(product)


@router.delete("/products/{product_id}")
def admin_delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    # If already ordered, archive/unpublish instead of breaking historical order FK
    has_orders = db.scalar(select(OrderItem.id).where(OrderItem.product_id == product_id).limit(1))
    if has_orders is not None:
        product.is_published = False
        db.commit()
        return {"deleted": False, "archived": True, "message": "Product has existing orders and was unpublished."}
    db.delete(product)
    db.commit()
    return {"deleted": True, "archived": False}


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(payload: CategoryCreateRequest, db: Session = Depends(get_db)):
    if db.scalar(select(Category).where(Category.slug == payload.slug)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category slug already exists")
    cat = Category(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryOut(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        description=cat.description,
        icon=cat.icon,
        display_order=cat.display_order,
        product_count=0,
    )


@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders(db: Session = Depends(get_db)):
    orders = db.scalars(
        select(Order).options(selectinload(Order.items)).order_by(Order.created_at_utc.desc())
    ).all()
    return [OrderOut.model_validate(o) for o in orders]


@router.get("/customers", response_model=list[UserOut])
def admin_list_customers(db: Session = Depends(get_db)):
    users = db.scalars(select(User).order_by(User.created_at_utc.desc())).all()
    return [UserOut.model_validate(u) for u in users]


@router.get("/coupons", response_model=list[CouponOut])
def admin_list_coupons(db: Session = Depends(get_db)):
    coupons = db.scalars(select(Coupon).order_by(Coupon.created_at_utc.desc())).all()
    return [CouponOut.model_validate(c) for c in coupons]


@router.post("/coupons", response_model=CouponOut, status_code=status.HTTP_201_CREATED)
def admin_create_coupon(payload: CouponCreateRequest, db: Session = Depends(get_db)):
    code = payload.code.strip().upper()
    if db.scalar(select(Coupon).where(Coupon.code == code)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Coupon code already exists")
    coupon = Coupon(
        code=code,
        discount_percent=payload.discount_percent,
        expiry_utc=payload.expiry_utc,
        is_active=payload.is_active,
    )
    db.add(coupon)
    db.commit()
    db.refresh(coupon)
    return CouponOut.model_validate(coupon)


@router.patch("/coupons/{coupon_id}/toggle", response_model=CouponOut)
def admin_toggle_coupon(coupon_id: int, db: Session = Depends(get_db)):
    coupon = db.get(Coupon, coupon_id)
    if coupon is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coupon not found")
    coupon.is_active = not coupon.is_active
    db.commit()
    db.refresh(coupon)
    return CouponOut.model_validate(coupon)


@router.get("/reviews", response_model=list[ReviewOut])
def admin_list_reviews(db: Session = Depends(get_db)):
    reviews = db.scalars(select(Review).order_by(Review.created_at_utc.desc())).all()
    return [ReviewOut.model_validate(r) for r in reviews]


@router.patch("/reviews/{review_id}/toggle", response_model=ReviewOut)
def admin_toggle_review(review_id: int, db: Session = Depends(get_db)):
    review = db.get(Review, review_id)
    if review is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    review.is_approved = not review.is_approved
    db.flush()

    approved = db.scalars(
        select(Review).where(Review.product_id == review.product_id, Review.is_approved.is_(True))
    ).all()
    product = db.get(Product, review.product_id)
    if product:
        product.review_count = len(approved)
        product.rating_avg = (sum(r.rating for r in approved) / len(approved)) if approved else 5.0

    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)


@router.get("/tickets")
def admin_list_tickets(db: Session = Depends(get_db)):
    tickets = db.scalars(select(SupportTicket).order_by(SupportTicket.created_at_utc.desc())).all()
    return [
        {
            "id": t.id,
            "name": t.name,
            "email": t.email,
            "subject": t.subject,
            "order_number": t.order_number,
            "message": t.message,
            "status": t.status,
            "created_at_utc": t.created_at_utc,
        }
        for t in tickets
    ]


@router.get("/settings")
def admin_get_settings(db: Session = Depends(get_db)):
    rows = db.scalars(select(SiteSetting)).all()
    return {row.key: row.value for row in rows}


@router.put("/settings")
def admin_update_settings(payload: SiteSettingUpdateRequest, db: Session = Depends(get_db)):
    now = utc_now()
    for key, val in payload.settings.items():
        row = db.get(SiteSetting, key)
        if row is None:
            db.add(SiteSetting(key=key, value=val, updated_at_utc=now))
        else:
            row.value = val
            row.updated_at_utc = now
    db.commit()
    rows = db.scalars(select(SiteSetting)).all()
    return {row.key: row.value for row in rows}
