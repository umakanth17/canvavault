from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Order, Product, Purchase, User, Wishlist
from ..schemas import (
    OrderOut,
    PasswordChangeRequest,
    ProductOut,
    ProfileUpdateRequest,
    PurchaseOut,
    UserOut,
)
from ..security import get_current_user, hash_password, verify_password
from .catalog import serialize_product

router = APIRouter(prefix="/api/account", tags=["account"])


@router.patch("/profile", response_model=UserOut)
def update_profile(
    payload: ProfileUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user.name = payload.name.strip()
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/password")
def change_password(
    payload: PasswordChangeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


@router.get("/orders", response_model=list[OrderOut])
def my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    orders = db.scalars(
        select(Order)
        .options(selectinload(Order.items))
        .where((Order.user_id == user.id) | (Order.customer_email == user.email))
        .order_by(Order.created_at_utc.desc())
    ).all()
    return [OrderOut.model_validate(o) for o in orders]


@router.get("/purchases", response_model=list[PurchaseOut])
def my_purchases(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    purchases = db.scalars(
        select(Purchase)
        .options(
            selectinload(Purchase.product).selectinload(Product.images),
            selectinload(Purchase.order),
        )
        .where((Purchase.user_id == user.id) | (Purchase.customer_email == user.email))
        .order_by(Purchase.granted_at_utc.desc())
    ).all()
    results: list[PurchaseOut] = []
    for p in purchases:
        thumb = p.product.images[0].image_url if p.product.images else f"/api/previews/{p.product.slug}/0.svg"
        results.append(
            PurchaseOut(
                id=p.id,
                order_id=p.order_id,
                order_number=p.order.order_number,
                product_id=p.product_id,
                product_title=p.product.title,
                product_slug=p.product.slug,
                thumbnail_url=thumb,
                canva_access_url=p.canva_access_url,
                editing_instructions=p.product.editing_instructions,
                template_quantity=p.product.template_quantity,
                granted_at_utc=p.granted_at_utc,
            )
        )
    return results


@router.get("/wishlist", response_model=list[ProductOut])
def get_wishlist(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.scalars(
        select(Wishlist)
        .options(
            selectinload(Wishlist.product).selectinload(Product.category),
            selectinload(Wishlist.product).selectinload(Product.images),
        )
        .where(Wishlist.user_id == user.id)
        .order_by(Wishlist.created_at_utc.desc())
    ).all()
    return [serialize_product(w.product) for w in items if w.product and w.product.is_published]


@router.post("/wishlist/{product_id}")
def add_to_wishlist(product_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    existing = db.scalar(
        select(Wishlist).where(Wishlist.user_id == user.id, Wishlist.product_id == product_id)
    )
    if existing is None:
        db.add(Wishlist(user_id=user.id, product_id=product_id))
        db.commit()
    return {"saved": True, "product_id": product_id}


@router.delete("/wishlist/{product_id}")
def remove_from_wishlist(product_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.scalar(
        select(Wishlist).where(Wishlist.user_id == user.id, Wishlist.product_id == product_id)
    )
    if existing is not None:
        db.delete(existing)
        db.commit()
    return {"saved": False, "product_id": product_id}
