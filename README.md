# CanvaVault — Editable Canva Templates Marketplace

An independent digital marketplace built with **React + Vite + Tailwind CSS** (frontend) and **Python FastAPI + SQLAlchemy** (backend), following the GSD planning workflow in `.planning/` and the UI/UX design system in `design-system/canvavault/`.

## Features

- **Storefront & Catalog:** Home page, 6 initial categories, 24 seeded template packs, live search, category/price/bundle/sale filters, sorting, quick preview modal, multi-image product gallery, and customer reviews.
- **Cart, Checkout & Webhook Delivery:** Coupon codes (`WELCOME20`, `CREATOR15`, `BUNDLE10`), $0 digital shipping, pending order creation, Stripe Checkout integration + HMAC-SHA256 signed webhook fulfillment (`/api/webhooks/stripe`), and idempotent digital access generation.
- **Customer Account & My Purchases:** Registration/login, profile & password management, order history, wishlist, and instant **Access Template** links + editing instructions.
- **Admin Dashboard:** Revenue & category analytics, Product CRUD (with Canva template URL & SEO fields), Categories, Orders, Customers, Coupons, Review moderation, Support Tickets, and Site Settings.

## Running Locally

### 1. Backend (FastAPI)

```bash
cd backend
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```bash
cd backend
.venv/bin/pytest -v
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Demo Credentials

- **Customer:** `maya@example.com` / `Customer123!`
- **Admin:** `admin@canvavault.io` / `Admin123!`

## Production Environment Variables (Backend)

- `DATABASE_URL` (PostgreSQL / Supabase connection string; defaults to `sqlite:///./canvavault.db`)
- `JWT_SECRET`
- `STRIPE_SECRET_KEY` (optional in dev; enables live Stripe Checkout when set)
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY` (optional in dev; logs confirmation emails to `email_logs` table when unset)
- `FRONTEND_URL`
