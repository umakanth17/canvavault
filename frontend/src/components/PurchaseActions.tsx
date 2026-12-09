import { AlertTriangle, ExternalLink, ShoppingBag, Zap } from "lucide-react";
import type { Product } from "../types";
import { formatUsd } from "../lib/api";

interface PurchaseActionsProps {
  product: Product;
  onBuyNow: () => void;
  onAddToCart?: () => void;
  compact?: boolean;
}

export function PurchaseActions({
  product,
  onBuyNow,
  onAddToCart,
  compact = false,
}: PurchaseActionsProps) {
  const mismatch = !product.whop_price_matches;
  const hasWhopUrl = Boolean(product.whop_checkout_url);

  return (
    <div className="space-y-2.5">
      {mismatch && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Price Sync Warning:</strong> Website price ({formatUsd(product.price_cents)}) does not match Whop price (
            {product.whop_price_cents != null ? formatUsd(product.whop_price_cents) : "unset"}). Purchases are disabled until corrected in Admin Pricing Management.
          </span>
        </div>
      )}

      <div className={`grid gap-2.5 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
        <button
          type="button"
          disabled={mismatch}
          onClick={onBuyNow}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm shadow-sm cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Zap className="w-4 h-4" />
          BUY NOW
        </button>

        {hasWhopUrl && !mismatch ? (
          <a
            href={product.whop_checkout_url!}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1F2937] hover:bg-gray-900 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            BUY ON WHOP
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <button
            type="button"
            disabled
            title={
              mismatch
                ? "Disabled due to price mismatch between website and Whop"
                : "Whop checkout URL not configured yet in Admin Pricing Management"
            }
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-100 text-gray-500 border border-[#E5E7EB] font-semibold text-sm cursor-not-allowed"
          >
            BUY ON WHOP
            <ExternalLink className="w-4 h-4" />
          </button>
        )}
      </div>

      {!hasWhopUrl && !mismatch && (
        <p className="text-[11px] text-[#6B7280]">
          Whop checkout button activates once the administrator enters the store&apos;s Whop checkout URL.
        </p>
      )}

      {onAddToCart && (
        <button
          type="button"
          disabled={mismatch}
          onClick={onAddToCart}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#4C1D95] font-semibold text-sm cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingBag className="w-4 h-4" />
          Add to Cart
        </button>
      )}
    </div>
  );
}
