import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  Layers,
  Megaphone,
  Palette,
  Presentation,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { PurchaseActions } from "../components/PurchaseActions";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd, resolveApiUrl } from "../lib/api";
import type { Product } from "../types";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Presentation,
  FileText,
  CalendarDays,
  Palette,
  Megaphone,
};

const TESTIMONIALS = [
  {
    name: "Chloe Bennett",
    role: "Social Media Strategist",
    quote: "We rolled out a full month of client Instagram carousels in under an hour. The Canva layer structure is spotless.",
  },
  {
    name: "Marcus Chen",
    role: "Seed-Stage Founder",
    quote: "Used the Series-A Pitch Deck template for our angel round. Swapped our brand palette in 10 minutes and closed fast.",
  },
  {
    name: "Priya Nair",
    role: "Product Designer & Educator",
    quote: "Instant access right after checkout—clicked Access Template, made a copy in Canva, and customized every page effortlessly.",
  },
];

export function HomePage() {
  const { categories, addToCart, notify } = useStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  useEffect(() => {
    apiFetch<Product[]>("/api/products")
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const mainBundle = products.find((p) => p.slug === "canva-template-complete-bundle");
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);
  const newArrivals = [...products]
    .sort((a, b) => new Date(b.created_at_utc).getTime() - new Date(a.created_at_utc).getTime())
    .slice(0, 4);
  const trending = products.filter((p) => p.is_trending).slice(0, 4);
  const bundles = products.filter((p) => p.is_bundle).slice(0, 3);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const res = await apiFetch<{ message: string }>("/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email: newsletterEmail }),
      });
      notify(res.message);
      setNewsletterEmail("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to subscribe", "error");
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F5F3FF] via-white to-[#EDE9FE] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold border border-[#DDD6FE]">
              <Sparkles className="w-3.5 h-3.5" />
              Instant Canva Template Links · Free & Pro Compatible
            </span>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1F2937] leading-[1.1]">
              Create Better. <span className="text-[#6D28D9]">Design Faster.</span>
            </h1>

            <p className="text-lg text-[#4B5563] max-w-xl leading-relaxed">
              Discover professionally designed Canva templates that help you create beautiful content in minutes.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Explore Templates
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#featured-categories"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#EDE9FE] text-[#1F2937] border border-[#E5E7EB] font-semibold transition-all"
              >
                Browse Categories
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 max-w-md border-t border-[#E5E7EB]">
              <div>
                <p className="font-heading text-xl font-bold text-[#1F2937]">1,200+</p>
                <p className="text-xs text-[#4B5563]">Editable layouts</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-[#1F2937]">4.9 / 5</p>
                <p className="text-xs text-[#4B5563]">Creator rating</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-[#1F2937]">Instant</p>
                <p className="text-xs text-[#4B5563]">Digital delivery</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              {products.slice(0, 4).map((p, idx) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className={`bg-white rounded-2xl border border-[#E5E7EB] p-3 shadow-md hover:shadow-xl transition-all ${
                    idx % 2 === 1 ? "sm:translate-y-4" : ""
                  }`}
                >
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#EDE9FE] mb-2.5">
                    <img
                      src={resolveApiUrl(p.images[0]?.image_url || `/api/previews/${p.slug}/0.svg`)}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#6D28D9]">{p.category_name}</p>
                  <p className="font-heading text-sm font-semibold text-[#1F2937] line-clamp-1">{p.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Flagship $100.00 USD Bundle Showcase */}
      {mainBundle && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="bg-white rounded-3xl border border-[#DDD6FE] shadow-[0_12px_32px_rgba(109,40,217,0.08)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <Link to={`/products/${mainBundle.slug}`} className="block rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EDE9FE]">
                <img
                  src={resolveApiUrl(mainBundle.images[0]?.image_url || `/api/previews/${mainBundle.slug}/0.svg`)}
                  alt={mainBundle.title}
                  className="w-full aspect-[16/10] object-cover"
                />
              </Link>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold uppercase tracking-wide">
                  Flagship All-Access Pack
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    mainBundle.whop_price_matches
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {mainBundle.whop_price_matches ? "Website & Whop Price Synced" : "Price Sync Warning"}
                </span>
              </div>

              <Link to={`/products/${mainBundle.slug}`} className="block">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#1F2937] hover:text-[#6D28D9] transition-colors">
                  {mainBundle.title}
                </h2>
              </Link>

              <p className="font-heading text-3xl sm:text-4xl font-bold text-[#6D28D9] tabular-nums">
                {formatUsd(mainBundle.price_cents)}
              </p>

              <p className="text-base text-[#4B5563]">{mainBundle.short_description}</p>

              <div className="max-w-md pt-1">
                <PurchaseActions
                  product={mainBundle}
                  onBuyNow={() => {
                    addToCart(mainBundle, 1);
                    navigate("/checkout");
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Categories */}
      <section id="featured-categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Curated Library</span>
            <h2 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">Featured Categories</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#6D28D9] hover:text-[#5B21B6] inline-flex items-center gap-1">
            View all templates <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const IconComp = CATEGORY_ICONS[cat.icon] || Layers;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs hover:shadow-lg hover:border-[#C4B5FD] transition-all flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#EDE9FE] text-[#6D28D9] group-hover:bg-[#6D28D9] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <IconComp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-[#1F2937] group-hover:text-[#6D28D9] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-[#4B5563] mt-1 line-clamp-2">{cat.description}</p>
                  <p className="text-xs font-semibold text-[#6D28D9] mt-2">{cat.product_count} template packs</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best-Selling Templates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Customer Favorites</span>
            <h2 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">Best-Selling Templates</h2>
          </div>
          <Link to="/shop?sort=best_selling" className="text-sm font-semibold text-[#6D28D9] inline-flex items-center gap-1">
            Shop best sellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-white border border-[#E5E7EB] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Bundle Offers */}
      <section className="bg-[#EDE9FE]/55 border-y border-[#DDD6FE] py-16 my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#6D28D9] text-white text-xs font-semibold mb-2">
                Save up to 40%
              </span>
              <h2 className="font-heading text-3xl font-bold text-[#1F2937]">Special Bundle Offers</h2>
              <p className="text-sm text-[#4B5563] mt-1">Multi-pack collections designed for creators, launches, and agencies.</p>
            </div>
            <Link to="/shop?bundle=true" className="text-sm font-semibold text-[#4C1D95] inline-flex items-center gap-1">
              Explore all bundles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bundles.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals & Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Fresh Releases</span>
            <h2 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">New Arrivals</h2>
          </div>
          <Link to="/shop?sort=newest" className="text-sm font-semibold text-[#6D28D9] inline-flex items-center gap-1">
            See newest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">In Demand</span>
            <h2 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">Trending Templates</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#6D28D9] inline-flex items-center gap-1">
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 sm:p-12 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-3xl font-bold text-[#1F2937]">Why Choose CanvaVault?</h2>
            <p className="text-[#4B5563] mt-2">
              Built for speed, quality, and effortless editing without steep software learning curves.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#F8F9FC] border border-[#E5E7EB]">
              <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#1F2937]">Instant Template Delivery</h3>
              <p className="text-sm text-[#4B5563] mt-2">
                Verified payment unlocks your editable Canva template-copy link immediately in My Purchases and via email.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#F8F9FC] border border-[#E5E7EB]">
              <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#1F2937]">100% Editable in Canva</h3>
              <p className="text-sm text-[#4B5563] mt-2">
                Change brand colors, fonts, photos, and layouts in a Free or Pro Canva account across desktop and mobile.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#F8F9FC] border border-[#E5E7EB]">
              <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#1F2937]">Studio-Tested Hierarchy</h3>
              <p className="text-sm text-[#4B5563] mt-2">
                Every pack is checked for alignment, readable typography, safe zones, and commercial-ready layout polish.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Customer Reviews</span>
          <h2 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">Loved by Creators & Teams Worldwide</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs">
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-[#374151] leading-relaxed mb-4">"{t.quote}"</p>
              <p className="font-heading text-sm font-semibold text-[#1F2937]">{t.name}</p>
              <p className="text-xs text-[#6B7280]">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-[#6D28D9] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">Get 20% Off Your First Template Pack</h2>
            <p className="text-purple-100 mt-2 text-sm sm:text-base">
              Join our international newsletter for new Canva template drops, design tips, and bundle discounts.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <label htmlFor="home-newsletter" className="sr-only">
              Email address
            </label>
            <input
              id="home-newsletter"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email..."
              className="sm:w-72 rounded-xl bg-white text-[#1F2937] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C4B5FD]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#1F2937] hover:bg-gray-900 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
