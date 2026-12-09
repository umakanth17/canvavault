from datetime import datetime
from pydantic import BaseModel, Field


class UserRegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=6, max_length=128)


class UserLoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class ProfileUpdateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(min_length=1)
    new_password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at_utc: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str
    icon: str
    display_order: int
    product_count: int = 0

    model_config = {"from_attributes": True}


class CategoryCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str = Field(min_length=2, max_length=120)
    description: str = ""
    icon: str = "Layers"
    display_order: int = 0


class ProductImageOut(BaseModel):
    id: int
    image_url: str
    alt_text: str
    sort_order: int

    model_config = {"from_attributes": True}


class ReviewOut(BaseModel):
    id: int
    author_name: str
    product_id: int
    rating: int
    comment: str
    is_approved: bool
    created_at_utc: datetime

    model_config = {"from_attributes": True}


class ReviewCreateRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=4, max_length=2000)


class ProductOut(BaseModel):
    id: int
    title: str
    slug: str
    short_description: str
    description: str
    price_cents: int
    original_price_cents: int | None
    whop_checkout_url: str | None = None
    whop_price_cents: int | None = None
    whop_price_matches: bool = True
    currency: str = "USD"
    category_id: int
    category_name: str
    category_slug: str
    template_quantity: int
    included_features: list[str]
    compatible_platform: str
    required_canva_account: str
    editing_instructions: str
    seo_title: str
    seo_description: str
    is_featured: bool
    is_best_seller: bool
    is_trending: bool
    is_bundle: bool
    is_published: bool
    sales_count: int
    rating_avg: float
    review_count: int
    created_at_utc: datetime
    images: list[ProductImageOut] = []


class ProductDetailOut(ProductOut):
    reviews: list[ReviewOut] = []
    related_products: list[ProductOut] = []


class AdminProductOut(ProductOut):
    canva_template_url: str


class ProductUpsertRequest(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=200)
    short_description: str = Field(min_length=4, max_length=300)
    description: str = Field(min_length=10)
    price_cents: int = Field(ge=0)
    original_price_cents: int | None = Field(default=None, ge=0)
    category_id: int
    canva_template_url: str = Field(min_length=8, max_length=500)
    whop_checkout_url: str | None = Field(default=None, max_length=500)
    whop_price_cents: int | None = Field(default=None, ge=0)
    template_quantity: int = Field(default=1, ge=1)
    included_features: list[str] = Field(default_factory=list)
    compatible_platform: str = "Canva (Web, iOS, Android)"
    required_canva_account: str = "Free or Pro Canva Account"
    editing_instructions: str = Field(min_length=5)
    seo_title: str = ""
    seo_description: str = ""
    is_featured: bool = False
    is_best_seller: bool = False
    is_trending: bool = False
    is_bundle: bool = False
    is_published: bool = True
    image_urls: list[str] = Field(default_factory=list)


class CouponValidateRequest(BaseModel):
    code: str = Field(min_length=1, max_length=60)
    subtotal_cents: int = Field(ge=0)


class CouponValidateResponse(BaseModel):
    valid: bool
    code: str
    discount_percent: int
    discount_cents: int
    message: str


class CouponCreateRequest(BaseModel):
    code: str = Field(min_length=2, max_length=60)
    discount_percent: int = Field(ge=1, le=90)
    expiry_utc: datetime | None = None
    is_active: bool = True


class CouponOut(BaseModel):
    id: int
    code: str
    discount_percent: int
    expiry_utc: datetime | None
    is_active: bool
    usage_count: int
    created_at_utc: datetime

    model_config = {"from_attributes": True}


class CartItemInput(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=20)


class CheckoutSessionRequest(BaseModel):
    customer_email: str = Field(min_length=5, max_length=255)
    customer_name: str = Field(min_length=2, max_length=120)
    billing_country: str = Field(default="United States", min_length=2, max_length=80)
    coupon_code: str | None = None
    items: list[CartItemInput] = Field(min_length=1)


class CheckoutSessionResponse(BaseModel):
    order_id: int
    order_number: str
    subtotal_cents: int
    discount_cents: int
    total_cents: int
    payment_status: str
    checkout_mode: str
    checkout_url: str
    stripe_session_id: str


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_title: str
    price_cents: int
    quantity: int

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_email: str
    customer_name: str
    billing_country: str
    subtotal_cents: int
    discount_cents: int
    total_cents: int
    coupon_code: str | None
    payment_status: str
    created_at_utc: datetime
    paid_at_utc: datetime | None
    items: list[OrderItemOut] = []

    model_config = {"from_attributes": True}


class PurchaseOut(BaseModel):
    id: int
    order_id: int
    order_number: str
    product_id: int
    product_title: str
    product_slug: str
    thumbnail_url: str
    canva_access_url: str
    editing_instructions: str
    template_quantity: int
    granted_at_utc: datetime


class SupportTicketRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    subject: str = Field(min_length=3, max_length=200)
    order_number: str | None = None
    message: str = Field(min_length=10, max_length=4000)


class NewsletterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)


class SiteSettingUpdateRequest(BaseModel):
    settings: dict[str, str]


class ProductPricingUpdateRequest(BaseModel):
    price_cents: int = Field(ge=0)
    original_price_cents: int | None = Field(default=None, ge=0)
    whop_price_cents: int | None = Field(default=None, ge=0)
    whop_checkout_url: str | None = Field(default=None, max_length=500)

