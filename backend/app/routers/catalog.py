from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Category, Product, Review, User
from ..security import get_current_user
from ..schemas import (
    CategoryOut,
    ProductDetailOut,
    ProductImageOut,
    ProductOut,
    ReviewCreateRequest,
    ReviewOut,
)
from ..services.preview_svg import render_template_preview_svg

router = APIRouter(prefix="/api", tags=["catalog"])


def serialize_product(product: Product) -> ProductOut:
    whop_matches = (
        product.whop_price_cents is None or product.whop_price_cents == product.price_cents
    )
    return ProductOut(
        id=product.id,
        title=product.title,
        slug=product.slug,
        short_description=product.short_description,
        description=product.description,
        price_cents=product.price_cents,
        original_price_cents=product.original_price_cents,
        whop_checkout_url=product.whop_checkout_url,
        whop_price_cents=product.whop_price_cents,
        whop_price_matches=whop_matches,
        currency="USD",
        category_id=product.category_id,
        category_name=product.category.name,
        category_slug=product.category.slug,
        template_quantity=product.template_quantity,
        included_features=product.included_features or [],
        compatible_platform=product.compatible_platform,
        required_canva_account=product.required_canva_account,
        editing_instructions=product.editing_instructions,
        seo_title=product.seo_title,
        seo_description=product.seo_description,
        is_featured=product.is_featured,
        is_best_seller=product.is_best_seller,
        is_trending=product.is_trending,
        is_bundle=product.is_bundle,
        is_published=product.is_published,
        sales_count=product.sales_count,
        rating_avg=round(product.rating_avg, 2),
        review_count=product.review_count,
        created_at_utc=product.created_at_utc,
        images=[ProductImageOut.model_validate(img) for img in product.images],
    )


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    categories = db.scalars(select(Category).order_by(Category.display_order, Category.id)).all()
    counts = dict(
        db.execute(
            select(Product.category_id, func.count(Product.id))
            .where(Product.is_published.is_(True))
            .group_by(Product.category_id)
        ).all()
    )
    return [
        CategoryOut(
            id=c.id,
            name=c.name,
            slug=c.slug,
            description=c.description,
            icon=c.icon,
            display_order=c.display_order,
            product_count=counts.get(c.id, 0),
        )
        for c in categories
    ]


@router.get("/products", response_model=list[ProductOut])
def list_products(
    search: str | None = None,
    category: str | None = None,
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    featured: bool | None = None,
    best_seller: bool | None = None,
    trending: bool | None = None,
    bundle: bool | None = None,
    on_sale: bool | None = None,
    sort: str = Query(default="popular", pattern="^(popular|newest|best_selling|price_asc|price_desc)$"),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Product)
        .join(Category)
        .options(selectinload(Product.category), selectinload(Product.images))
        .where(Product.is_published.is_(True))
    )

    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Product.title.ilike(pattern),
                Product.short_description.ilike(pattern),
                Product.description.ilike(pattern),
                Category.name.ilike(pattern),
            )
        )
    if category and category != "all":
        stmt = stmt.where(Category.slug == category)
    if min_price is not None:
        stmt = stmt.where(Product.price_cents >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price_cents <= max_price)
    if featured is not None:
        stmt = stmt.where(Product.is_featured.is_(featured))
    if best_seller is not None:
        stmt = stmt.where(Product.is_best_seller.is_(best_seller))
    if trending is not None:
        stmt = stmt.where(Product.is_trending.is_(trending))
    if bundle is not None:
        stmt = stmt.where(Product.is_bundle.is_(bundle))
    if on_sale:
        stmt = stmt.where(Product.original_price_cents.is_not(None))

    if sort == "newest":
        stmt = stmt.order_by(Product.created_at_utc.desc())
    elif sort == "best_selling":
        stmt = stmt.order_by(Product.sales_count.desc())
    elif sort == "price_asc":
        stmt = stmt.order_by(Product.price_cents.asc())
    elif sort == "price_desc":
        stmt = stmt.order_by(Product.price_cents.desc())
    else:
        stmt = stmt.order_by(Product.is_featured.desc(), Product.sales_count.desc())

    products = db.scalars(stmt).all()
    return [serialize_product(p) for p in products]


@router.get("/products/{slug}", response_model=ProductDetailOut)
def get_product_detail(slug: str, db: Session = Depends(get_db)):
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.category), selectinload(Product.images), selectinload(Product.reviews))
        .where(Product.slug == slug, Product.is_published.is_(True))
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Template product not found")

    related = db.scalars(
        select(Product)
        .options(selectinload(Product.category), selectinload(Product.images))
        .where(
            Product.category_id == product.category_id,
            Product.id != product.id,
            Product.is_published.is_(True),
        )
        .order_by(Product.sales_count.desc())
        .limit(3)
    ).all()

    base = serialize_product(product).model_dump()
    approved_reviews = [ReviewOut.model_validate(r) for r in product.reviews if r.is_approved]
    return ProductDetailOut(
        **base,
        reviews=approved_reviews,
        related_products=[serialize_product(r) for r in related],
    )


@router.post("/products/{slug}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def add_product_review(
    slug: str,
    payload: ReviewCreateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.scalar(select(Product).where(Product.slug == slug, Product.is_published.is_(True)))
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    review = Review(
        user_id=user.id,
        author_name=user.name,
        product_id=product.id,
        rating=payload.rating,
        comment=payload.comment.strip(),
        is_approved=True,
    )
    db.add(review)
    db.flush()

    approved = db.scalars(
        select(Review).where(Review.product_id == product.id, Review.is_approved.is_(True))
    ).all()
    if approved:
        product.review_count = len(approved)
        product.rating_avg = sum(r.rating for r in approved) / len(approved)

    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)


@router.get("/previews/{slug}/{idx}.svg")
def get_preview_svg(slug: str, idx: int, db: Session = Depends(get_db)):
    product = db.scalar(
        select(Product).options(selectinload(Product.category)).where(Product.slug == slug)
    )
    title = product.title if product else slug.replace("-", " ").title()
    cat_slug = product.category.slug if product else "social-media"
    svg = render_template_preview_svg(slug, title, cat_slug, idx)
    return Response(content=svg, media_type="image/svg+xml")
