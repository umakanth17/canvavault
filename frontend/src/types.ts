export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  display_order: number;
  product_count: number;
}

export interface ProductImage {
  id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
}

export interface Review {
  id: number;
  author_name: string;
  product_id: number;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at_utc: string;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price_cents: number;
  original_price_cents: number | null;
  whop_checkout_url: string | null;
  whop_price_cents: number | null;
  whop_price_matches: boolean;
  currency: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  template_quantity: number;
  included_features: string[];
  compatible_platform: string;
  required_canva_account: string;
  editing_instructions: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_best_seller: boolean;
  is_trending: boolean;
  is_bundle: boolean;
  is_published: boolean;
  sales_count: number;
  rating_avg: number;
  review_count: number;
  created_at_utc: string;
  images: ProductImage[];
}

export interface ProductDetail extends Product {
  reviews: Review[];
  related_products: Product[];
}

export interface AdminProduct extends Product {
  canva_template_url: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  created_at_utc: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_title: string;
  price_cents: number;
  quantity: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_email: string;
  customer_name: string;
  billing_country: string;
  subtotal_cents: number;
  discount_cents: number;
  total_cents: number;
  coupon_code: string | null;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  created_at_utc: string;
  paid_at_utc: string | null;
  items: OrderItem[];
}

export interface Purchase {
  id: number;
  order_id: number;
  order_number: string;
  product_id: number;
  product_title: string;
  product_slug: string;
  thumbnail_url: string;
  canva_access_url: string;
  editing_instructions: string;
  template_quantity: number;
  granted_at_utc: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_percent: number;
  expiry_utc: string | null;
  is_active: boolean;
  usage_count: number;
  created_at_utc: string;
}

export interface CouponValidation {
  valid: boolean;
  code: string;
  discount_percent: number;
  discount_cents: number;
  message: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AdminOverview {
  total_revenue_cents: number;
  total_orders: number;
  paid_orders: number;
  total_customers: number;
  total_products: number;
  revenue_by_category: { category: string; revenue_cents: number; units: number }[];
  top_products: { id: number; title: string; sales_count: number; price_cents: number }[];
}

export interface SupportTicket {
  id: number;
  name: string;
  email: string;
  subject: string;
  order_number: string | null;
  message: string;
  status: string;
  created_at_utc: string;
}
