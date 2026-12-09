# CanvaVault

**Tagline:** Create Better. Design Faster.
**Brand Promise:** Discover professionally designed Canva templates that help you create beautiful content in minutes.
**Independence Note:** CanvaVault is an independent digital marketplace. Products are third-party templates and CanvaVault is not affiliated with, endorsed by, or operated by Canva.

## What This Is

CanvaVault is an international B2C/B2B digital marketplace where creators, small businesses, students, job seekers, entrepreneurs, influencers, and agencies discover, preview, purchase, and instantly access editable Canva template links in USD (`$`).

## Core Value

Eliminate blank-canvas design bottlenecks with curated, ready-to-edit Canva template packs and an automated, webhook-verified digital delivery pipeline that unlocks template-copy links immediately upon payment confirmation.

## Target Audience

- **Content creators:** Instagram posts, stories, reels covers
- **Small businesses:** Marketing flyers, brochures, ads, branding kits
- **Students:** Notes, presentations, digital planners
- **Job seekers:** Modern CVs, cover letters, portfolios
- **Entrepreneurs:** Business proposals and pitch decks
- **Influencers:** Media kits and content planners
- **Agencies:** Client presentation and marketing kits

## Brand & Visual Identity

- **Palette:** Purple (`#6D28D9`), White (`#FFFFFF`), Light Grey Canvas (`#F8F9FC`), Dark Charcoal (`#1F2937`), Lavender Accent (`#EDE9FE` / `#8B5CF6`)
- **Typography:** `Poppins` (headings) + `Inter` (body)
- **Components:** Rounded corners (`12px`–`16px`), soft shadows, accessible WCAG AA contrast, mobile-first layout

## Technology Stack

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS + Lucide icons
- **Backend:** Python FastAPI + SQLAlchemy + Pydantic + JWT + bcrypt/passlib
- **Database:** PostgreSQL-compatible schema (SQLite by default for local dev; `DATABASE_URL` configurable for PostgreSQL/Supabase)
- **Payments:** Stripe Checkout + signed webhook verification (`/api/webhooks/stripe`), plus a sandboxed test-webhook completion helper when `STRIPE_SECRET_KEY` is not configured
- **Email & Storage:** Resend-ready transactional email service (logged to `email_logs` / console in dev) + static/Cloudinary-compatible asset URLs
