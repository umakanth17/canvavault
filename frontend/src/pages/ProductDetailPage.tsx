import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Layers,
  MonitorSmartphone,
  ShieldCheck,
  ShoppingBag,
  Star,
  Zap,
} from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd } from "../lib/api";
import type { ProductDetail, Review } from "../types";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, addToCart, wishlistIds, toggleWishlist, notify } = useStore();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveImg(0);
    apiFetch<ProductDetail>(`/api/products/${slug}`)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-96 rounded-2xl bg-white border border-[#E5E7EB] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Template not found</h1>
        <Link to="/shop" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white font-semibold">
          Back to Shop
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const hasDiscount = product.original_price_cents && product.original_price_cents > product.price_cents;

  const handleBuyNow = () => {
    addToCart(product, 1);
    navigate("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const created = await apiFetch<Review>(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      });
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              reviews: [created, ...prev.reviews],
              review_count: prev.review_count + 1,
            }
          : prev
      );
      setComment("");
      notify("Thank you! Your review has been published.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not submit review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      <div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#6D28D9] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Templates
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-[#E5E7EB] shadow-sm">
              <img
                src={product.images[activeImg]?.image_url || `/api/previews/${product.slug}/0.svg`}
                alt={product.images[activeImg]?.alt_text || product.title}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={`aspect-[16/10] rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      i === activeImg
                        ? "border-[#6D28D9] shadow-md"
                        : "border-[#E5E7EB] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={img.image_url} alt={img.alt_text} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Summary & Purchase Panel */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/shop?category=${product.category_slug}`}
                  className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold"
                >
                  {product.category_name}
                </Link>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="font-semibold text-[#1F2937]">{product.rating_avg.toFixed(1)}</span>
                  <span className="text-[#6B7280]">({product.review_count})</span>
                </div>
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1F2937] leading-snug">
                {product.title}
              </h1>

              <p className="text-[#4B5563] text-sm leading-relaxed">{product.description}</p>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="font-heading text-3xl font-bold text-[#1F2937]">
                  {formatUsd(product.price_cents)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-[#9CA3AF] line-through">
                      {formatUsd(product.original_price_cents!)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      Save {formatUsd(product.original_price_cents! - product.price_cents)}
                    </span>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => addToCart(product, 1)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#4C1D95] font-semibold text-sm cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm shadow-sm cursor-pointer transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] hover:bg-[#F8F9FC] text-sm font-medium text-[#374151] cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isSaved ? "fill-[#6D28D9] text-[#6D28D9]" : ""}`} />
                {isSaved ? "Saved in Wishlist" : "Add to Wishlist"}
              </button>

              <div className="pt-4 border-t border-[#F1F5F9] space-y-2.5 text-sm text-[#374151]">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span><strong>{product.template_quantity}</strong> editable Canva templates included</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MonitorSmartphone className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span>Compatible with: {product.compatible_platform}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span>{product.required_canva_account}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Included Features & Editing Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
          <h2 className="font-heading text-xl font-bold text-[#1F2937] mb-4">What Is Included</h2>
          <ul className="space-y-3">
            {product.included_features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-[#374151]">
                <CheckCircle2 className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
          <h2 className="font-heading text-xl font-bold text-[#1F2937] mb-4">How to Edit Your Canva Template</h2>
          <p className="text-sm text-[#4B5563] whitespace-pre-line leading-relaxed mb-4">
            {product.editing_instructions}
          </p>
          <div className="p-3.5 rounded-xl bg-[#EDE9FE]/60 border border-[#DDD6FE] text-xs text-[#4C1D95]">
            You receive an official Canva template-copy link immediately after payment verification—allowing you to generate your own editable copy without affecting the master file.
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-bold text-[#1F2937]">
            Customer Reviews ({product.reviews.length})
          </h2>
          <span className="text-sm font-semibold text-[#6D28D9]">
            Average {product.rating_avg.toFixed(1)} / 5.0
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.reviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E5E7EB]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm text-[#1F2937]">{rev.author_name}</span>
                <div className="flex gap-0.5">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#4B5563]">{rev.comment}</p>
            </div>
          ))}
        </div>

        {user ? (
          <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-[#E5E7EB] space-y-3 max-w-xl">
            <h3 className="font-heading text-base font-semibold text-[#1F2937]">Leave a Review</h3>
            <div className="flex items-center gap-3">
              <label htmlFor="review-rating" className="text-sm font-medium text-[#374151]">
                Rating
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-xl border border-[#E5E7EB] px-3 py-1.5 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="review-comment" className="block text-sm font-medium text-[#374151] mb-1">
                Your feedback
              </label>
              <textarea
                id="review-comment"
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how you used these Canva templates..."
                className="w-full rounded-xl border border-[#E5E7EB] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer"
            >
              {submittingReview ? "Posting..." : "Post Review"}
            </button>
          </form>
        ) : (
          <p className="text-sm text-[#4B5563]">
            <Link to="/login" className="text-[#6D28D9] font-semibold hover:underline">Sign in</Link> to leave a verified customer review.
          </p>
        )}
      </section>

      {/* Related Products */}
      {product.related_products.length > 0 && (
        <section>
          <h2 className="font-heading text-2xl font-bold text-[#1F2937] mb-6">Related Templates</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
