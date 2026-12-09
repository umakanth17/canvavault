import { Link } from "react-router-dom";
import { AlertTriangle, ExternalLink, Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { formatUsd, resolveApiUrl } from "../lib/api";
import type { Product } from "../types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist, setQuickPreviewProduct } = useStore();
  const isSaved = wishlistIds.includes(product.id);
  const hasDiscount = product.original_price_cents && product.original_price_cents > product.price_cents;
  const discountPct = hasDiscount
    ? Math.round(((product.original_price_cents! - product.price_cents) / product.original_price_cents!) * 100)
    : 0;

  return (
    <article className="group bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_4px_20px_rgba(17,24,39,0.05)] hover:shadow-[0_12px_28px_rgba(109,40,217,0.12)] transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] bg-[#EDE9FE] overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={resolveApiUrl(product.images[0]?.image_url || `/api/previews/${product.slug}/0.svg`)}
            alt={product.images[0]?.alt_text || product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#6D28D9] text-white text-xs font-semibold shadow-sm">
              Save {discountPct}%
            </span>
          )}
          {product.is_bundle && (
            <span className="px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold border border-[#C4B5FD]">
              Bundle
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => toggleWishlist(product.id)}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border transition-colors cursor-pointer ${
              isSaved
                ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                : "bg-white/95 text-[#374151] border-[#E5E7EB] hover:text-[#6D28D9]"
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            aria-label="Quick preview"
            onClick={() => setQuickPreviewProduct(product)}
            className="w-9 h-9 rounded-full bg-white/95 text-[#374151] border border-[#E5E7EB] hover:text-[#6D28D9] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] mb-1.5">
          <span className="font-medium text-[#6D28D9]">{product.category_name}</span>
          <span>{product.template_quantity} templates</span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="font-heading text-base font-semibold text-[#1F2937] hover:text-[#6D28D9] transition-colors line-clamp-2 mb-1.5"
        >
          {product.title}
        </Link>

        <p className="text-sm text-[#4B5563] line-clamp-2 mb-4 flex-1">
          {product.short_description}
        </p>

        <div className="flex items-center gap-1.5 text-xs text-[#4B5563] mb-4">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="font-semibold text-[#1F2937] tabular-nums">{product.rating_avg.toFixed(1)}</span>
          <span>({product.review_count} reviews)</span>
        </div>

        <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
          {!product.whop_price_matches && (
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Whop price mismatch — purchase paused</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 tabular-nums flex-wrap">
              <span className="font-heading text-base font-bold text-[#1F2937]">
                {formatUsd(product.price_cents)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#9CA3AF] line-through">
                  {formatUsd(product.original_price_cents!)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {product.whop_checkout_url && product.whop_price_matches && (
                <a
                  href={product.whop_checkout_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buy on Whop"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#1F2937] hover:bg-gray-900 text-white text-xs font-semibold transition-colors"
                >
                  Whop <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <button
                type="button"
                disabled={!product.whop_price_matches}
                onClick={() => addToCart(product)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
