# Requirements — CanvaVault v1.0

## Functional Requirements (PRD Section 8)

- **FR01:** User registration and login (email/password hashed with bcrypt, JWT sessions, role-based access for `customer` and `admin`)
- **FR02:** Browse 6 initial template categories (Social Media Templates, Presentation Templates, Resume Templates, Digital Planners, Branding Templates, Marketing Templates)
- **FR03:** Full-text product search across title, description, features, and category
- **FR04:** Product filtering (category, price range, sale/featured) and sorting (popular, newest, best-selling, price)
- **FR05:** Product detail pages with multi-image previews, template quantity, included features, compatible platform, required Canva account info, editing instructions, price/discount, and customer reviews
- **FR06:** Shopping cart (add, remove, quantity update, coupon code validation, subtotal, discount, total, zero shipping fee)
- **FR07:** Secure payment integration (pending order creation, Stripe Checkout session + signed webhook handler; never unlock digital goods from frontend-only success flags)
- **FR08:** Automated digital product delivery (idempotent webhook fulfillment creates `payments` & `purchases` records and sends confirmation email)
- **FR09:** Customer account & My Purchases page (profile, password update, order history, wishlist, Access Template link redirect to Canva template-copy URL, editing instructions, support link)
- **FR10:** Admin Dashboard (revenue/order KPIs, Products CRUD with Canva URL & SEO fields, Categories management, Orders tracking, Customers list, Coupons CRUD, Review moderation, Analytics, Settings)
- **FR11:** Coupon management (code, discount %, expiry, active toggle, validation at cart/checkout)
- **FR12:** Customer reviews (ratings, comments, admin moderation)
- **FR13:** Wishlist (save/remove favorite templates for signed-in users + local fallback)
- **FR14:** Email notifications (order confirmation + template access instructions via Resend adapter / dev outbox)
- **FR15:** Sales analytics (revenue by category, top-selling templates, recent orders)

## Data & Security Requirements (PRD Sections 7 & 9)

- Tables: `users`, `categories`, `products`, `product_images`, `orders`, `order_items`, `payments`, `purchases`, `coupons`, `reviews`, `wishlists`
- Store password hashes only; UTC timestamps everywhere; database transactions for order creation and fulfillment; unique `provider_reference` preventing duplicate fulfillment on repeated webhooks.
- Legal disclosures: Privacy Policy, Terms & Conditions, Refund & Cancellation Policy, Digital Product License, and explicit non-affiliation disclaimer regarding Canva.
