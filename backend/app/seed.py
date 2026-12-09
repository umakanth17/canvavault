from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import (
    Category,
    Coupon,
    Order,
    OrderItem,
    Product,
    ProductImage,
    Review,
    SiteSetting,
    User,
)
from .security import hash_password
from .services.fulfillment import fulfill_paid_order


CATEGORIES_DATA = [
    {
        "name": "Social Media Templates",
        "slug": "social-media",
        "description": "Instagram posts, stories, carousel packs, and Reels covers built for creators and brands.",
        "icon": "Sparkles",
        "display_order": 1,
    },
    {
        "name": "Presentation Templates",
        "slug": "presentations",
        "description": "Investor pitch decks, agency proposals, and clean corporate slide systems.",
        "icon": "Presentation",
        "display_order": 2,
    },
    {
        "name": "Resume Templates",
        "slug": "resumes",
        "description": "ATS-friendly modern CVs, matching cover letters, and personal portfolio layouts.",
        "icon": "FileText",
        "display_order": 3,
    },
    {
        "name": "Digital Planners",
        "slug": "digital-planners",
        "description": "Daily, weekly, and monthly productivity planners ready for GoodNotes or Canva print.",
        "icon": "CalendarDays",
        "display_order": 4,
    },
    {
        "name": "Branding Templates",
        "slug": "branding",
        "description": "Brand identity boards, logo suites, typography guides, and influencer media kits.",
        "icon": "Palette",
        "display_order": 5,
    },
    {
        "name": "Marketing Templates",
        "slug": "marketing",
        "description": "High-converting flyers, product brochures, lead magnets, and campaign ad packs.",
        "icon": "Megaphone",
        "display_order": 6,
    },
]


PRODUCTS_DATA = [
    # Social Media (4)
    {
        "title": "Creator Studio Instagram Bundle (120 Templates)",
        "slug": "creator-studio-instagram-bundle",
        "short_description": "120 cohesive posts, carousels, and Story templates for modern creators.",
        "description": "Elevate your feed in minutes with 120 modular Instagram posts, educational carousels, and animated Story frames. Every font, color swatch, and photo frame is 100% editable in a free Canva account.",
        "price_cents": 2400,
        "original_price_cents": 3900,
        "category_slug": "social-media",
        "template_quantity": 120,
        "included_features": ["60 Square & Portrait Feed Posts", "30 Multi-Slide Educational Carousels", "30 Instagram Story & Reel Cover Frames", "Free Google Font Pairings Included"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": True,
        "sales_count": 412,
    },
    {
        "title": "Minimalist Reels Cover & Hook Kit",
        "slug": "minimalist-reels-cover-kit",
        "short_description": "45 crisp Reels & TikTok cover layouts designed to boost profile clicks.",
        "description": "Keep your short-form video grid organized and readable on every screen size with safe-zone-tested cover templates.",
        "price_cents": 1400,
        "original_price_cents": 1900,
        "category_slug": "social-media",
        "template_quantity": 45,
        "included_features": ["45 Reels Cover Layouts (1080x1920)", "Safe-Zone Grid Guides", "6 Color Theme Presets"],
        "is_featured": False,
        "is_best_seller": True,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 218,
    },
    {
        "title": "Product Launch Social Ad Pack",
        "slug": "product-launch-social-ad-pack",
        "short_description": "60 high-converting launch announcements, testimonials, and countdown graphics.",
        "description": "Built for e-commerce and digital product founders running seasonal drops across Instagram, Pinterest, and Meta ads.",
        "price_cents": 1900,
        "original_price_cents": None,
        "category_slug": "social-media",
        "template_quantity": 60,
        "included_features": ["25 Feed Promo Cards", "20 Story Countdown Templates", "15 Review & Social Proof Layouts"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 145,
    },
    {
        "title": "Editorial Carousel Storytelling Deck",
        "slug": "editorial-carousel-storytelling-deck",
        "short_description": "50 swipeable LinkedIn & Instagram carousel slides for thought leaders.",
        "description": "Turn blog posts and frameworks into clean, high-retention visual carousels with pre-built charts, checklists, and quote cards.",
        "price_cents": 1700,
        "original_price_cents": 2400,
        "category_slug": "social-media",
        "template_quantity": 50,
        "included_features": ["50 Seamless 4:5 Carousel Slides", "Data Callout & Timeline Slides", "LinkedIn PDF Export Guide"],
        "is_featured": True,
        "is_best_seller": False,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 164,
    },
    # Presentations (4)
    {
        "title": "Series-A Startup Pitch Deck (65 Slides)",
        "slug": "series-a-startup-pitch-deck",
        "short_description": "65 investor-ready slides covering traction, TAM/SAM/SOM, roadmap, and financials.",
        "description": "Crafted for founders pitching angel investors and VCs. Includes clean metric grids, competitive matrices, team bios, and financial projection tables.",
        "price_cents": 2900,
        "original_price_cents": 4500,
        "category_slug": "presentations",
        "template_quantity": 65,
        "included_features": ["65 Widescreen 16:9 Slides", "Editable Charts & Financial Tables", "Problem/Solution & GTM Frameworks", "Light & Lavender Accent Variants"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 356,
    },
    {
        "title": "Agency Client Strategy & Proposal Deck",
        "slug": "agency-client-strategy-proposal-deck",
        "short_description": "55 polished proposal, onboarding, and quarterly review slides for agencies.",
        "description": "Win retainers faster with structured scope breakdowns, milestone timelines, pricing tiers, and KPI dashboards.",
        "price_cents": 2600,
        "original_price_cents": 3500,
        "category_slug": "presentations",
        "template_quantity": 55,
        "included_features": ["55 Strategy & Scope Slides", "3 Pricing Tier Comparison Layouts", "Case Study & KPI Scorecard Slides"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 289,
    },
    {
        "title": "Academic & Course Lecture Slide System",
        "slug": "academic-course-lecture-slide-system",
        "short_description": "48 clean educational slide templates for students, educators, and cohort courses.",
        "description": "Present research findings, capstone projects, or online workshops with clear typography and distraction-free diagrams.",
        "price_cents": 1500,
        "original_price_cents": None,
        "category_slug": "presentations",
        "template_quantity": 48,
        "included_features": ["48 Educational Slide Layouts", "Diagram & Comparison Infographics", "Quiz & Summary Prompts"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 132,
    },
    {
        "title": "Executive Keynote & Webinar Master Bundle",
        "slug": "executive-keynote-webinar-bundle",
        "short_description": "90 presentation slides plus matching workbook and promo slides.",
        "description": "An all-in-one presentation bundle for founders, coaches, and keynote speakers running live webinars and workshops.",
        "price_cents": 3400,
        "original_price_cents": 5200,
        "category_slug": "presentations",
        "template_quantity": 90,
        "included_features": ["90 Master Presentation Slides", "20-Page Companion Workbook", "Webinar Registration Graphic Set"],
        "is_featured": False,
        "is_best_seller": True,
        "is_trending": False,
        "is_bundle": True,
        "sales_count": 197,
    },
    # Resumes (4)
    {
        "title": "Modern Product & Tech Resume Suite",
        "slug": "modern-product-tech-resume-suite",
        "short_description": "Clean ATS-friendly 1-page & 2-page CV templates with cover letter and portfolio.",
        "description": "Designed with hiring managers in mind—clear hierarchy, generous whitespace, metric callouts, and zero cluttered skill bars.",
        "price_cents": 1200,
        "original_price_cents": 1800,
        "category_slug": "resumes",
        "template_quantity": 8,
        "included_features": ["1-Page & 2-Page US Letter / A4 CVs", "Matching Cover Letter Template", "Reference & Project Case Study Page", "ATS Keyword Formatting Guide"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 485,
    },
    {
        "title": "Executive Leadership CV & Bio Kit",
        "slug": "executive-leadership-cv-kit",
        "short_description": "Refined multi-page executive resume, board bio, and thank-you note templates.",
        "description": "Tailored for directors, VPs, and consultants who need authoritative typography and clean career impact summaries.",
        "price_cents": 1600,
        "original_price_cents": 2200,
        "category_slug": "resumes",
        "template_quantity": 10,
        "included_features": ["2-Page & 3-Page Executive CV", "1-Page Speaker & Board Bio", "Matching Cover Letter"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 141,
    },
    {
        "title": "Creative Portfolio & Case Study Resume Pack",
        "slug": "creative-portfolio-case-study-pack",
        "short_description": "18-page visual portfolio and CV bundle for designers, marketers, and writers.",
        "description": "Showcase project outcomes, client logos, and campaign metrics alongside a crisp single-page resume.",
        "price_cents": 1800,
        "original_price_cents": None,
        "category_slug": "resumes",
        "template_quantity": 18,
        "included_features": ["15 Portfolio Case Study Pages", "1-Page Visual CV", "2 Cover Letter Layouts"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": True,
        "sales_count": 173,
    },
    {
        "title": "Graduate & Internship Starter Resume Set",
        "slug": "graduate-internship-starter-resume",
        "short_description": "Clean academic & entry-level resume templates highlighting projects and coursework.",
        "description": "Built for students and recent graduates applying for internships and first-time industry roles.",
        "price_cents": 900,
        "original_price_cents": 1400,
        "category_slug": "resumes",
        "template_quantity": 6,
        "included_features": ["Academic & Industry CV Layouts", "Internship Cover Letter", "LinkedIn Banner Bonus"],
        "is_featured": False,
        "is_best_seller": True,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 265,
    },
    # Digital Planners (4)
    {
        "title": "2027 Aesthetic Daily & Weekly Planner System",
        "slug": "aesthetic-daily-weekly-planner-system",
        "short_description": "60 hyperlinked-ready daily, weekly, monthly, and goal-tracking planner pages.",
        "description": "Stay focused across work and study with time-blocking schedules, habit trackers, priority matrices, and weekly reflection spreads.",
        "price_cents": 1600,
        "original_price_cents": 2500,
        "category_slug": "digital-planners",
        "template_quantity": 60,
        "included_features": ["Daily Time-Block & Top-3 Pages", "Weekly & Monthly Calendar Spreads", "Habit, Budget & Reading Trackers", "US Letter, A4 & iPad Sizes"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 374,
    },
    {
        "title": "Content Creator Editorial Calendar Pack",
        "slug": "content-creator-editorial-calendar",
        "short_description": "35 content planning sheets for YouTube, Instagram, newsletters, and sponsorships.",
        "description": "Plan monthly campaigns, track brand deals, script short-form hooks, and audit channel analytics in one cohesive Canva workbook.",
        "price_cents": 1500,
        "original_price_cents": None,
        "category_slug": "digital-planners",
        "template_quantity": 35,
        "included_features": ["Monthly Content Matrix", "Sponsorship & Deliverable Tracker", "Video Hook & Shot-List Planner"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 159,
    },
    {
        "title": "Student Semester & Study Planner Bundle",
        "slug": "student-semester-study-planner-bundle",
        "short_description": "42 academic syllabus, exam prep, Cornell notes, and GPA tracker templates.",
        "description": "Designed for college and university students organizing coursework, deadlines, and revision blocks.",
        "price_cents": 1200,
        "original_price_cents": 1800,
        "category_slug": "digital-planners",
        "template_quantity": 42,
        "included_features": ["Semester Overview & Assignment Log", "Pomodoro & Exam Revision Sheets", "Cornell Note-Taking Templates"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": False,
        "is_bundle": True,
        "sales_count": 204,
    },
    {
        "title": "Small Business Finance & Goal Workbook",
        "slug": "small-business-finance-goal-workbook",
        "short_description": "40 printable & digital templates for quarterly OKRs, cashflow, and product launches.",
        "description": "Map quarterly objectives, monthly revenue targets, expense logs, and launch checklists in editable Canva layouts.",
        "price_cents": 1900,
        "original_price_cents": 2600,
        "category_slug": "digital-planners",
        "template_quantity": 40,
        "included_features": ["Quarterly OKR & KPI Sheets", "Monthly Revenue & Expense Logs", "Launch Checklist & SOP Pages"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 118,
    },
    # Branding (4)
    {
        "title": "Complete Brand Identity & Guidelines Kit",
        "slug": "complete-brand-identity-guidelines-kit",
        "short_description": "50-page brand book, logo suite boards, color palettes, and typography specs.",
        "description": "Deliver agency-grade brand guidelines to clients or standardize your own startup visual identity with ready-to-customize spreads.",
        "price_cents": 2800,
        "original_price_cents": 4200,
        "category_slug": "branding",
        "template_quantity": 50,
        "included_features": ["50-Page Brand Book Template", "Primary/Secondary Logo Lockup Boards", "Color & Typography Hierarchy Guides", "Packaging & Social Mockup Slides"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 295,
    },
    {
        "title": "Influencer & Creator Media Kit Pro",
        "slug": "influencer-creator-media-kit-pro",
        "short_description": "14 sleek media kit pages, audience demographic charts, and rate card templates.",
        "description": "Pitch brand sponsors confidently with verified engagement callouts, past collaboration showcases, and transparent package pricing.",
        "price_cents": 1600,
        "original_price_cents": 2200,
        "category_slug": "branding",
        "template_quantity": 14,
        "included_features": ["4 Media Kit Cover Styles", "Audience Analytics & Demographics Pages", "Brand Partnership Rate Card"],
        "is_featured": False,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 241,
    },
    {
        "title": "Modern Minimalist Logo & Moodboard Pack",
        "slug": "modern-minimalist-logo-moodboard-pack",
        "short_description": "36 editable wordmarks, monogram badges, and client moodboard presentations.",
        "description": "Quickly prototype clean logos and curated brand boards for boutiques, SaaS founders, and independent consultants.",
        "price_cents": 1900,
        "original_price_cents": None,
        "category_slug": "branding",
        "template_quantity": 36,
        "included_features": ["24 Editable Logo Marks", "12 Client Moodboard Layouts", "Stationery & Business Card Templates"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 134,
    },
    {
        "title": "Agency Brand Launch Mega Bundle",
        "slug": "agency-brand-launch-mega-bundle",
        "short_description": "Brand book + social kit + pitch deck combined at 40% bundle savings.",
        "description": "Everything an agency or founder needs to launch a cohesive brand from scratch across web, social, and investor decks.",
        "price_cents": 4400,
        "original_price_cents": 7400,
        "category_slug": "branding",
        "template_quantity": 140,
        "included_features": ["50-Page Brand Guidelines Book", "60 Social Launch Templates", "30-Slide Brand Reveal Deck"],
        "is_featured": True,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": True,
        "sales_count": 182,
    },
    # Marketing (4)
    {
        "title": "Small Business Flyer & Brochure Pack (48 Layouts)",
        "slug": "small-business-flyer-brochure-pack",
        "short_description": "48 print-ready flyers, tri-fold brochures, and service menus for local & online brands.",
        "description": "Promote workshops, product lines, real estate listings, and service packages with bleed-ready print and digital PDF layouts.",
        "price_cents": 2100,
        "original_price_cents": 3000,
        "category_slug": "marketing",
        "template_quantity": 48,
        "included_features": ["24 One-Page Promotional Flyers", "12 Tri-Fold Brochure Layouts", "12 Price List & Service Guides"],
        "is_featured": False,
        "is_best_seller": True,
        "is_trending": False,
        "is_bundle": False,
        "sales_count": 227,
    },
    {
        "title": "Lead Magnet Ebook & Opt-In Guide Kit",
        "slug": "lead-magnet-ebook-optin-kit",
        "short_description": "52 structured ebook, checklist, and resource guide templates to grow your email list.",
        "description": "Turn expertise into polished downloadable PDFs with cover options, chapter layouts, worksheets, and call-to-action pages.",
        "price_cents": 2200,
        "original_price_cents": 2900,
        "category_slug": "marketing",
        "template_quantity": 52,
        "included_features": ["8 Cover Designs", "30 Content & Worksheet Pages", "14 Promo Mockups for Landing Pages"],
        "is_featured": True,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 191,
    },
    {
        "title": "Performance Ad Creative Matrix (75 Ads)",
        "slug": "performance-ad-creative-matrix",
        "short_description": "75 static ad templates formatted for Meta, LinkedIn, Pinterest, and display campaigns.",
        "description": "Test multiple headline hooks, before/after comparisons, feature callouts, and social proof badges without waiting on design queues.",
        "price_cents": 2500,
        "original_price_cents": None,
        "category_slug": "marketing",
        "template_quantity": 75,
        "included_features": ["25 Square 1:1 Ad Layouts", "25 Vertical 9:16 Story Ads", "25 Landscape 1.91:1 Display Ads"],
        "is_featured": False,
        "is_best_seller": False,
        "is_trending": True,
        "is_bundle": False,
        "sales_count": 152,
    },
    {
        "title": "All-Access Growth Marketing Bundle (180+ Assets)",
        "slug": "all-access-growth-marketing-bundle",
        "short_description": "Flyers, lead magnets, email headers, and social ad templates in one master pack.",
        "description": "Our largest marketing toolkit designed for lean growth teams and freelance marketers serving multiple client accounts.",
        "price_cents": 4900,
        "original_price_cents": 8200,
        "category_slug": "marketing",
        "template_quantity": 185,
        "included_features": ["Flyers & Brochures", "Lead Magnet Ebook System", "75 Performance Ad Templates", "Email Newsletter Header Pack"],
        "is_featured": True,
        "is_best_seller": True,
        "is_trending": True,
        "is_bundle": True,
        "sales_count": 308,
    },
]


DEFAULT_SETTINGS = {
    "store_name": "CanvaVault",
    "support_email": "support@canvavault.io",
    "currency": "USD",
    "default_currency": "USD",
    "main_bundle_slug": "canva-template-complete-bundle",
    "hero_heading": "Create Better. Design Faster.",
    "hero_subheading": "Discover professionally designed Canva templates that help you create beautiful content in minutes.",
    "announcement_banner": "Canva Template Complete Bundle · $100.00 USD · Synced Website & Whop Pricing",
}


def _ensure_main_bundle(db: Session, cat_map: dict[str, Category], customer: User) -> None:
    slug = "canva-template-complete-bundle"
    whop_url = "https://whop.com/visco-169d/premium-canva-templates-collection/"
    existing = db.scalar(select(Product).where(Product.slug == slug))
    if existing is not None:
        if existing.whop_checkout_url is None:
            existing.whop_checkout_url = whop_url
        return
    cat = cat_map["social-media"]
    now = datetime.now(timezone.utc)
    bundle = Product(
        title="Canva Template Complete Bundle",
        slug=slug,
        short_description="Includes professionally designed editable Canva templates.",
        description=(
            "Our flagship all-in-one Canva Template Complete Bundle featuring 250+ editable templates across "
            "social media posts, pitch decks, resumes, digital planners, branding boards, and marketing kits. "
            "Priced transparently at $100.00 USD across both CanvaVault and our Whop store."
        ),
        price_cents=10000,
        original_price_cents=None,
        whop_checkout_url=whop_url,
        whop_price_cents=10000,
        category_id=cat.id,
        canva_template_url="https://www.canva.com/design/DAG_canvavault_complete_bundle/view?utm_content=canvavault&mode=template",
        template_quantity=250,
        included_features=[
            "250+ Editable Canva Templates (All 6 Categories)",
            "Social Media, Pitch Decks, Resumes, Planners, Brand Kits & Ads",
            "Free & Pro Canva Account Compatible",
            "Lifetime Updates & Commercial End-Product License",
        ],
        compatible_platform="Canva (Web, iOS, Android)",
        required_canva_account="Works with Free & Pro Canva Accounts",
        editing_instructions=(
            "1. Complete verified checkout on CanvaVault or Whop.\n"
            "2. Click 'Access Template' in My Purchases to open the official Canva template-copy link.\n"
            "3. Customize fonts, brand colors, and imagery in your own Canva workspace."
        ),
        seo_title="Canva Template Complete Bundle ($100.00 USD) | CanvaVault",
        seo_description="Includes professionally designed editable Canva templates for $100.00 USD.",
        is_featured=True,
        is_best_seller=True,
        is_trending=True,
        is_bundle=True,
        is_published=True,
        sales_count=540,
        rating_avg=5.0,
        review_count=2,
        created_at_utc=now,
    )
    db.add(bundle)
    db.flush()
    for img_idx in range(3):
        db.add(
            ProductImage(
                product_id=bundle.id,
                image_url=f"/api/previews/{slug}/{img_idx}.svg",
                alt_text=f"Canva Template Complete Bundle preview {img_idx + 1}",
                sort_order=img_idx,
            )
        )
    for author_name, rating, comment in [
        ("Jordan Patel", 5, "The complete $100 bundle replaced five separate template packs for our studio."),
        ("Sofia Alvarez", 5, "Everything is unified, easy to edit in Canva, and unlocked right after checkout."),
    ]:
        db.add(
            Review(
                user_id=customer.id if author_name == "Jordan Patel" else None,
                author_name=author_name,
                product_id=bundle.id,
                rating=rating,
                comment=comment,
                is_approved=True,
            )
        )


def seed_database(db: Session) -> None:
    # Seed settings
    for key, val in DEFAULT_SETTINGS.items():
        if db.get(SiteSetting, key) is None:
            db.add(SiteSetting(key=key, value=val))

    # Seed demo users
    admin = db.scalar(select(User).where(User.email == "admin@canvavault.io"))
    if admin is None:
        admin = User(
            name="Elena Vance (Admin)",
            email="admin@canvavault.io",
            password_hash=hash_password("Admin123!"),
            role="admin",
        )
        db.add(admin)

    customer = db.scalar(select(User).where(User.email == "maya@example.com"))
    if customer is None:
        customer = User(
            name="Maya Lin",
            email="maya@example.com",
            password_hash=hash_password("Customer123!"),
            role="customer",
        )
        db.add(customer)

    db.flush()

    # Seed categories
    cat_map: dict[str, Category] = {}
    for cat_data in CATEGORIES_DATA:
        cat = db.scalar(select(Category).where(Category.slug == cat_data["slug"]))
        if cat is None:
            cat = Category(**cat_data)
            db.add(cat)
            db.flush()
        cat_map[cat.slug] = cat

    # Seed products
    existing_products = db.scalar(select(Product.id).limit(1))
    if existing_products is None:
        now = datetime.now(timezone.utc)
        for idx, pdata in enumerate(PRODUCTS_DATA):
            cat = cat_map[pdata["category_slug"]]
            slug = pdata["slug"]
            product = Product(
                title=pdata["title"],
                slug=slug,
                short_description=pdata["short_description"],
                description=pdata["description"],
                price_cents=pdata["price_cents"],
                original_price_cents=pdata["original_price_cents"],
                whop_checkout_url=None,
                whop_price_cents=pdata["price_cents"],
                category_id=cat.id,
                canva_template_url=f"https://www.canva.com/design/DAG_{slug.replace('-', '_')[:24]}/view?utm_content=canvavault&mode=template",
                template_quantity=pdata["template_quantity"],
                included_features=pdata["included_features"],
                compatible_platform="Canva (Web, iOS, Android)",
                required_canva_account="Works with Free & Pro Canva Accounts",
                editing_instructions=(
                    "1. Click 'Access Template' from My Purchases or your confirmation email.\n"
                    "2. Select 'Use template for new design' inside Canva to save an editable copy to your account.\n"
                    "3. Customize fonts, brand colors, photos, and copy, then export as PNG, PDF, or MP4."
                ),
                seo_title=f"{pdata['title']} | CanvaVault",
                seo_description=pdata["short_description"],
                is_featured=pdata["is_featured"],
                is_best_seller=pdata["is_best_seller"],
                is_trending=pdata["is_trending"],
                is_bundle=pdata["is_bundle"],
                is_published=True,
                sales_count=pdata["sales_count"],
                rating_avg=4.9 if idx % 2 == 0 else 4.8,
                review_count=2,
                created_at_utc=now - timedelta(days=24 - idx),
            )
            db.add(product)
            db.flush()

            for img_idx in range(3):
                db.add(
                    ProductImage(
                        product_id=product.id,
                        image_url=f"/api/previews/{slug}/{img_idx}.svg",
                        alt_text=f"{pdata['title']} preview {img_idx + 1}",
                        sort_order=img_idx,
                    )
                )

            sample_reviews = [
                ("Jordan Patel", 5, "Saved our team hours of layout work. Clean layers and easy to swap brand colors in Canva."),
                ("Sofia Alvarez", 5 if idx % 2 == 0 else 4, "Super crisp typography and instant template-copy access right after checkout."),
            ]
            for author_name, rating, comment in sample_reviews:
                db.add(
                    Review(
                        user_id=customer.id if author_name == "Jordan Patel" else None,
                        author_name=author_name,
                        product_id=product.id,
                        rating=rating,
                        comment=comment,
                        is_approved=True,
                    )
                )

        # Seed coupons
        for code, pct in [("WELCOME20", 20), ("CREATOR15", 15), ("BUNDLE10", 10)]:
            if db.scalar(select(Coupon).where(Coupon.code == code)) is None:
                db.add(
                    Coupon(
                        code=code,
                        discount_percent=pct,
                        expiry_utc=now + timedelta(days=365),
                        is_active=True,
                    )
                )

        db.flush()

        # Seed one completed purchase for demo customer Maya
        first_product = db.scalar(select(Product).where(Product.slug == "creator-studio-instagram-bundle"))
        second_product = db.scalar(select(Product).where(Product.slug == "series-a-startup-pitch-deck"))
        if first_product and second_product:
            demo_order = Order(
                order_number="CV-2026-1001",
                user_id=customer.id,
                customer_email=customer.email,
                customer_name=customer.name,
                billing_country="United States",
                subtotal_cents=first_product.price_cents + second_product.price_cents,
                discount_cents=0,
                total_cents=first_product.price_cents + second_product.price_cents,
                payment_status="pending",
                stripe_session_id="cs_seed_demo_1001",
            )
            db.add(demo_order)
            db.flush()
            db.add(
                OrderItem(
                    order_id=demo_order.id,
                    product_id=first_product.id,
                    product_title=first_product.title,
                    price_cents=first_product.price_cents,
                    quantity=1,
                )
            )
            db.add(
                OrderItem(
                    order_id=demo_order.id,
                    product_id=second_product.id,
                    product_title=second_product.title,
                    price_cents=second_product.price_cents,
                    quantity=1,
                )
            )
            db.flush()
            fulfill_paid_order(
                db,
                order=demo_order,
                provider_reference="pi_seed_demo_1001",
                event_id="evt_seed_demo_1001",
                provider="stripe",
            )

    _ensure_main_bundle(db, cat_map, customer)
    db.commit()
