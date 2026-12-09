# Roadmap — CanvaVault MVP

## Milestone v1.0 (PRD Sections 13, 14 & 16)

| Phase | Name | Scope | Status |
|-------|------|-------|--------|
| 1 | UI Design System & Workspace Setup | `design-system/canvavault/`, GSD `.planning/`, `UI-SPEC.md` | Done |
| 2 | Backend Core, Schema & Auth | FastAPI app, 11+ SQL tables, seed catalog (24 templates across 6 categories), JWT auth, RBAC | Done |
| 3 | Payments, Coupons & Digital Delivery | Cart/coupon APIs, Stripe Checkout + signed webhook fulfillment, idempotent purchases, My Purchases access | Done |
| 4 | Admin APIs & Support Endpoints | Admin CRUD (products, categories, orders, customers, coupons, reviews, settings, analytics), contact/newsletter | Done |
| 5 | Storefront Frontend (Home, Shop, Product Details) | React + Vite + Tailwind storefront matching purple/lavender design system | Done |
| 6 | Cart, Checkout, Account & My Purchases UI | Interactive cart, checkout flow, customer dashboard, template access links | Done |
| 7 | About, Support, Legal & Admin Dashboard UI | About Us, Contact & FAQ, Privacy/Terms/Refund/License pages, full Admin Dashboard | Done |
| 8 | Verification, Tests & Launch Readiness | Pytest integration suite, TypeScript + Vite build, live browser & E2E verification | Done |
