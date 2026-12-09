import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd, resolveApiUrl } from "../lib/api";
import type { CouponValidation } from "../types";

export function CartPage() {
  const { cart, updateCartQuantity, removeFromCart, notify } = useStore();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState(localStorage.getItem("canvavault_coupon") || "");
  const [couponResult, setCouponResult] = useState<CouponValidation | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const subtotalCents = cart.reduce((sum, item) => sum + item.product.price_cents * item.quantity, 0);
  const discountCents = couponResult?.valid
    ? Math.round(subtotalCents * (couponResult.discount_percent / 100))
    : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCheckingCoupon(true);
    try {
      const res = await apiFetch<CouponValidation>("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: couponCode, subtotal_cents: subtotalCents }),
      });
      setCouponResult(res);
      if (res.valid) {
        localStorage.setItem("canvavault_coupon", res.code);
        notify(res.message);
      } else {
        localStorage.removeItem("canvavault_coupon");
        notify(res.message, "error");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Coupon check failed", "error");
    } finally {
      setCheckingCoupon(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Your cart is empty</h1>
        <p className="text-[#4B5563] mt-2 mb-6">
          Browse our Canva template library to add social packs, pitch decks, resumes, or planners.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] text-white font-semibold hover:bg-[#5B21B6]"
        >
          Browse Templates <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-heading text-3xl font-bold text-[#1F2937] mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {cart.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xs"
            >
              <img
                src={resolveApiUrl(product.images[0]?.image_url || `/api/previews/${product.slug}/0.svg`)}
                alt={product.title}
                className="w-full sm:w-32 aspect-[16/10] object-cover rounded-xl bg-[#EDE9FE]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#6D28D9]">{product.category_name}</p>
                <Link
                  to={`/products/${product.slug}`}
                  className="font-heading text-base font-semibold text-[#1F2937] hover:text-[#6D28D9]"
                >
                  {product.title}
                </Link>
                <p className="text-xs text-[#6B7280] mt-1">
                  Instant Canva template link · {product.template_quantity} templates
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="inline-flex items-center border border-[#E5E7EB] rounded-xl">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                    className="p-2 text-[#4B5563] hover:text-[#6D28D9] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateCartQuantity(product.id, quantity + 1)}
                    className="p-2 text-[#4B5563] hover:text-[#6D28D9] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="font-heading text-base font-bold text-[#1F2937] w-16 text-right tabular-nums">
                  {formatUsd(product.price_cents * quantity)}
                </span>

                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => removeFromCart(product.id)}
                  className="p-2 rounded-lg text-[#6B7280] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5 sticky top-24">
            <h2 className="font-heading text-xl font-bold text-[#1F2937]">Order Summary</h2>

            <form onSubmit={applyCoupon} className="space-y-2">
              <label htmlFor="cart-coupon" className="block text-xs font-semibold text-[#4B5563] uppercase">
                Promo Code (try WELCOME20)
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-coupon"
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="WELCOME20"
                  className="flex-1 rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                />
                <button
                  type="submit"
                  disabled={checkingCoupon}
                  className="px-4 py-2 rounded-xl bg-[#EDE9FE] text-[#4C1D95] text-sm font-semibold hover:bg-[#DDD6FE] cursor-pointer inline-flex items-center gap-1"
                >
                  <Tag className="w-3.5 h-3.5" /> Apply
                </button>
              </div>
              {couponResult && (
                <p className={`text-xs font-medium ${couponResult.valid ? "text-emerald-700" : "text-red-600"}`}>
                  {couponResult.message}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#F1F5F9] pt-4 tabular-nums">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span>{formatUsd(subtotalCents)}</span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({couponResult?.code})</span>
                  <span>-{formatUsd(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Applicable Taxes & Fees</span>
                <span className="font-medium text-emerald-700">$0.00 USD (No hidden fees)</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Digital Delivery (Shipping)</span>
                <span className="font-medium text-emerald-700">$0.00 USD (Instant)</span>
              </div>
              <div className="flex justify-between font-heading text-lg font-bold text-[#1F2937] pt-2 border-t border-[#E5E7EB]">
                <span>Total (USD)</span>
                <span>{formatUsd(totalCents)}</span>
              </div>
            </div>

            {cart.some((item) => !item.product.whop_price_matches) && (
              <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                One or more items in your cart have a price mismatch with Whop. Checkout is paused until synchronized.
              </p>
            )}

            <button
              type="button"
              disabled={cart.some((item) => !item.product.whop_price_matches)}
              onClick={() => navigate("/checkout")}
              className="w-full py-3.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
